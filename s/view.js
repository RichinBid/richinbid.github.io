// v3.16 입찰 성적표 화면 — 확장 미리보기와 richinbid.github.io 공개 화면이 같이 쓴다 (D = 고객 한 명의 데이터)
var RcScoreView = (() => {
  const CSS = `:root{--navy:#0A1240;--gold:#C9A86A;--goldd:#B8935A;--ink:#1a1a1a;--char:#555a66;--mut:#8a8d96;--line:#e4e5ea;--bar:#d3d5dc;--bad:#b42318}
*{box-sizing:border-box}body{margin:0;background:#f4f5f8;font:17px/1.6 "Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:var(--ink);-webkit-text-size-adjust:100%;word-break:keep-all;overflow-wrap:anywhere}
.wrap{max-width:480px;margin:0 auto;background:#fff;min-height:100vh}
header{background:var(--navy);padding:18px 20px 22px;color:#fff}header img{height:40px;display:block}
header h1{margin:16px 0 2px;font-size:24px;line-height:1.35;font-weight:800}header .sub{color:var(--gold);font-size:16px;font-weight:600}
section{padding:20px 20px 6px}h2{font-size:19px;margin:0 0 12px;font-weight:800;display:flex;align-items:center;gap:8px}
h2::before{content:'';width:5px;height:19px;background:var(--gold);border-radius:2px}
.lead{font-size:17px;margin:0 0 6px}.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tile{border:1px solid var(--line);border-radius:10px;padding:12px 6px 10px;text-align:center}.tile b{display:block;font-size:26px;line-height:1.2;font-weight:800}
.tile span{font-size:14px;color:var(--char)}.tile.hl{border-color:var(--gold);border-width:2px}
.spark{display:flex;align-items:flex-end;gap:8px;height:110px;margin:6px 0 4px;border-bottom:1px solid var(--line)}
.spark div{flex:1;text-align:center;font-size:13px;color:var(--char)}.spark i{display:block;background:var(--bar);border-radius:4px 4px 0 0;margin:4px auto 0;width:70%}
.spark .now i{background:var(--goldd)}.spark .now{color:var(--ink);font-weight:700}
.months{display:flex;gap:8px;font-size:13px;color:var(--mut)}.months span{flex:1;text-align:center}
.item{border-top:1px solid var(--line);padding:12px 0}.item:first-of-type{border-top:0;padding-top:2px}
.item .t{font-weight:700;font-size:16.5px}.item .m{color:var(--char);font-size:15px;margin-top:3px}
.pill{display:inline-block;font-size:13px;font-weight:700;border-radius:6px;padding:1px 7px;margin-right:6px;background:#f6f0e3;color:#7a5a1f}
.win{background:linear-gradient(180deg,#fbf7ee,#fff);border:1px solid #eadcbd;border-left:5px solid var(--gold);border-radius:10px;padding:11px 13px;margin:0 0 8px}.win .t{font-weight:800;font-size:16.5px}.win .m{color:var(--char);font-size:15px;margin-top:3px}.pill.gold{background:var(--gold);color:var(--navy)}
.pill.bad{background:#fdecea;color:var(--bad)}.num{font-variant-numeric:tabular-nums}.diff b,.urgent{color:var(--bad)}
.renew{background:#fbf7ee;border:1px solid #eadcbd;border-radius:10px;padding:12px 14px;font-size:16px;margin:0 0 8px}.renew b{color:#7a5a1f}
.note{font-size:14px;color:var(--mut);margin:8px 0 0}footer{padding:20px;margin-top:14px;border-top:1px solid var(--line);color:var(--char);font-size:15px}footer b{color:var(--ink)}`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const won = (v) => Number(v).toLocaleString('ko-KR') + '원';
  // 오른쪽(일의 자리)부터 맞춰 비교해 다른 숫자만 빨갛게 — 자릿수가 늘어난 실수도 제대로 보임
  const markDiff = (a, b) => { const x = won(a), y = won(b); const k = y.length - x.length; let o = ''; for (let i = 0; i < y.length; i++) o += (x[i - k] !== y[i]) ? `<b>${esc(y[i])}</b>` : esc(y[i]); return o; };
  const ym = (s) => `${s.slice(0, 4)}년 ${+s.slice(5)}월`;
  const md = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`;
  const pct = (v) => (v == null ? '-' : `${v}%`);
  // 협회 발표 정보 갱신일: 종합·전문·기계설비·가스 = 실적 6/1·경영상태 7/1, 전기·통신·소방 = 7/31 (한 달 전부터 안내)
  function renewNotice(lics, today) {
    const y = today.getFullYear(); const out = []; const within = (d) => { const n = (d - today) / 864e5; return n >= 0 && n <= 31; };
    if ((lics || []).some((l) => /종합|전문|기계|가스/.test(l))) {
      const a = new Date(y, 5, 1), b = new Date(y, 6, 1);
      if (within(a)) out.push(`<b>${md(a)}</b>에는 시공실적이,<br><b>${md(b)}</b>에는 경영상태가 새로 반영됩니다.<br>새 서류를 보내 주시면 바로 반영하겠습니다.`);
      else if (within(b)) out.push(`<b>${md(b)}</b>에는 경영상태가 새로 반영됩니다.<br>새 서류를 보내 주시면 바로 반영하겠습니다.`);
    }
    if ((lics || []).some((l) => /전기|통신|소방/.test(l))) { const c = new Date(y, 6, 31); if (within(c)) out.push(`<b>${md(c)}</b>에는 시공실적과 경영상태가<br>함께 새로 반영됩니다.<br>새 서류를 보내 주시면 바로 반영하겠습니다.`); }
    return out;
  }
  function body(D, opt = {}) {
    const today = opt.today ? new Date(opt.today + 'T00:00:00') : new Date(); today.setHours(0, 0, 0, 0);
    const st = D.stats || {}; const trend = (D.trend || []).filter((x) => x[1] != null);
    const max = Math.max(0.01, ...trend.map((x) => x[1]));
    const docs = (D.docs || []).map((d) => ({ ...d, d: Math.round((new Date(d.until + 'T00:00:00') - today) / 864e5) })).filter((d) => d.d >= 0 && d.d <= 60);
    const renew = renewNotice(D.lics, today);
    return `<div class="wrap">
<header><img src="${esc(opt.logo || 'logo.png')}" alt="리치인입찰"><h1>${esc(D.name)} 님<br>${ym(D.month)} 입찰 성적표</h1><div class="sub">리치인입찰이 정리한 한 달 기록입니다</div></header>
<section><p class="lead">이번 달 <b>${st.bids}건</b>에 참여해<br><b>${st.wins}건</b>을 1순위(낙찰)로 마쳤습니다.${st.gapAvg != null ? `<br>1순위와의 차이는 평균 <b>${st.gapAvg}%</b>였습니다.` : ''}</p></section>
<section style="padding-top:8px"><div class="tiles">
<div class="tile"><b class="num">${st.bids}건</b><span>참여</span></div>
<div class="tile hl"><b class="num">${st.wins}건</b><span>1순위·낙찰</span></div>
<div class="tile"><b class="num">${pct(st.gapAvg)}</b><span>1순위와 차이</span></div></div></section>
${(D.winList || []).length ? `<section><h2>🏆 1순위·낙찰 공고</h2>
${D.winList.map((w) => `<div class="win"><div class="t">${esc(w.t)}</div><div class="m"><span class="pill gold">${esc(w.kind)}${w.kind === '차순위 낙찰' && w.rank ? ` (${w.rank}순위)` : ''}</span>${esc(w.date)}${w.n ? ` · ${w.n}개 업체 중` : ''}${w.amt ? `<br>투찰 <b class="num">${won(w.amt)}</b>` : ''}</div></div>`).join('')}</section>` : ''}
${trend.length >= 2 ? `<section><h2>1순위와의 차이 (최근 ${trend.length}개월)</h2>
<div class="spark">${trend.map(([m, v], i) => `<div class="${i === trend.length - 1 ? 'now' : ''}">${v}%<i style="height:${Math.max(3, Math.round(76 * v / max))}px"></i></div>`).join('')}</div>
<div class="months">${trend.map(([m]) => `<span>${esc(m)}</span>`).join('')}</div>
<p class="note">막대가 낮을수록 1순위에 가까웠다는 뜻입니다.</p></section>` : ''}
${(D.close || []).length ? `<section><h2>아깝게 놓친 공고</h2>
${D.close.map((c) => `<div class="item"><div class="t">${esc(c.t)}</div><div class="m"><span class="pill">${c.rank}순위</span>${c.gap === 0 ? '1순위와 <b>같은 금액</b>' : `1순위와 <b class="num">${c.gap < 0.001 ? '0.001% 미만' : c.gap + '%'}</b> 차이`} · ${esc(c.date)}</div></div>`).join('')}</section>` : ''}
${(D.mistakes || []).length ? `<section><h2>입찰 실수 사례</h2>
${D.mistakes.map((m) => `<div class="item"><div class="t">${esc(m.t)}</div><div class="m"><span class="pill bad">${esc(m.kind)}</span>${esc(m.date)} · 투찰률 ${m.rate}%</div>
${m.rec ? `<div class="m diff num">추천 ${won(m.rec)}<br>입찰 ${markDiff(m.rec, m.bid)}</div>` : ''}<div class="m">${esc(m.why)}</div></div>`).join('')}
<p class="note">97~113% 안에서 직접 정하신 금액은 실수로 보지 않았습니다.</p></section>` : ''}
${D.next ? `<section><h2>다음 달 발주 전망</h2><p class="lead">${esc(D.next.label)} 공사가<br>앞으로 6개월 동안 <b>${D.next.n}건(${esc(D.next.amt)})</b> 발주될 예정입니다.${D.next.peakM ? `<br>${esc(D.next.peakM)}에만 ${D.next.peakN}건으로 가장 많이 몰려 있습니다.` : ''}</p></section>` : ''}
${docs.length || renew.length ? `<section><h2>서류 안내</h2>${renew.map((t) => `<p class="renew">${t}</p>`).join('')}
${docs.map((d) => `<div class="item"><div class="t">${esc(d.k)}</div><div class="m">${d.until.replace(/-/g, '.')}까지 · <b class="${d.d < 7 ? 'urgent' : ''}">${d.d === 0 ? '오늘 만료' : d.d + '일 남음'}</b></div></div>`).join('')}
${docs.length ? '<p class="note">만료 전에 새 서류를 보내 주시면<br>바로 반영하겠습니다.</p>' : ''}</section>` : ''}
<footer><b>리치인입찰</b><br>${esc(D.contact || '')}<br><small style="color:var(--mut)">책임자 주재문</small></footer></div>`;
  }
  const page = (D, opt) => `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>리치인입찰 입찰 성적표</title><style>${CSS}</style></head><body>${body(D, opt)}</body></html>`;
  return { CSS, body, page, renewNotice };
})();
if (typeof module !== 'undefined') module.exports = RcScoreView;
