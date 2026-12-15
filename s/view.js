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
.lead.gap{font-size:16px;color:var(--char)}.lead .sub2{font-size:15px;color:var(--char)}.tile b small{font-size:15px;font-weight:700;margin-left:1px}
.near{display:grid;gap:7px;margin:4px 0}.nr{display:grid;grid-template-columns:38px 1fr 58px;align-items:center;gap:8px;font-size:14px;color:var(--char)}.nr .bar{background:#eef0f4;border-radius:6px;height:14px;overflow:hidden}.nr .bar i{display:block;height:100%;background:var(--bar);border-radius:6px}.nr.now{color:var(--ink);font-weight:700}.nr.now .bar i{background:var(--goldd)}.nr .vv{text-align:right}
.win .amt{margin-top:2px}.item.news .t{font-weight:600;font-size:16px}
footer dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:6px 0 0}footer dt{color:var(--mut)}footer dd{margin:0;color:var(--ink);font-weight:600}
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
  const rk = (k) => `${k}순위`;
  const eok = (v) => (v >= 1e8 ? `${(v / 1e8).toFixed(1).replace(/\.0$/, '')}억 원` : `${Math.round(v / 1e4).toLocaleString('ko-KR')}만 원`);
  const manwon = (v) => (v >= 1e8 ? `${(v / 1e8).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')}억 원` : `${Math.round(v / 1e4).toLocaleString('ko-KR')}만 원`);
  function body(D, opt = {}) {
    const today = opt.today ? new Date(opt.today + 'T00:00:00') : new Date(); today.setHours(0, 0, 0, 0);
    const st = D.stats || {}; const trend = (D.trend || []).filter((x) => x[1] != null);
    const docs = (D.docs || []).map((d) => ({ ...d, d: Math.round((new Date(d.until + 'T00:00:00') - today) / 864e5) })).filter((d) => d.d >= 0 && d.d <= 60);
    const renew = renewNotice(D.lics, today);
    // 순위 요약: 1순위가 있으면 1순위만, 없으면 2·3·-1·-2순위 가운데 앞 2개 (예전 성적표 자료는 wins 로)
    const rl = D.rankLine || (st.wins ? [[1, st.wins]] : []);
    const rankTxt = rl.map(([k, n], i) => `<b>${n}건</b>을 ${rk(k)}${i === rl.length - 1 ? '로' : ','}`).join(' ');
    const best = rl[0];
    // 차이를 금액으로 풀어 말하기
    const gapTxt = st.gapAvg == null ? '' : `1순위 금액과는 평균 <b>${st.gapAvg}%</b> 차이였습니다.${st.midBase && st.gapWon ? `<br><span class="sub2">${eok(st.midBase)} 공사라면 약 <b>${manwon(st.gapWon)}</b> 차이입니다.</span>` : ''}`;
    // 추이: 막대가 길수록 1순위에 가까움
    const mx = Math.max(0.5, ...trend.map((x) => x[1])) * 1.15;
    const last = trend[trend.length - 1], prev = trend[trend.length - 2];
    const move = last && prev ? (last[1] < prev[1] ? `지난달보다 <b>${r2(prev[1] - last[1])}%p</b> 더 가까워졌습니다.` : last[1] > prev[1] ? `지난달보다 ${r2(last[1] - prev[1])}%p 멀어졌습니다.` : '지난달과 같았습니다.') : '';
    const nx = D.next; let nextTxt = '';
    if (nx) {
      const ms = nx.months ? Object.keys(nx.months).length : 2;
      nextTxt = ms <= 1 ? `<b>${esc(nx.label)}</b> 공사 <b>${nx.n}건(${esc(nx.amt)})</b>이<br>${esc(nx.peakM || '이번 달')}에 발주될 예정입니다.`
        : `<b>${esc(nx.label)}</b> 공사가 앞으로 6개월 동안<br><b>${nx.n}건(${esc(nx.amt)})</b> 발주될 예정입니다.${nx.peakM ? `<br>그중 <b>${esc(nx.peakM)}</b>이 ${nx.peakN}건으로 가장 많습니다.` : ''}`;
    }
    return `<div class="wrap">
<header><img src="${esc(opt.logo || 'logo.png')}" alt="리치인입찰"><h1>${esc(D.name)} 님<br>${ym(D.month)} 입찰 성적표</h1><div class="sub">리치인입찰이 정리한 한 달 기록입니다</div></header>
<section><p class="lead">이번 달 <b>${st.bids}건</b>에 참여해${rl.length ? `<br>${rankTxt} 마쳤습니다.` : ' 꾸준히 도전하셨습니다.'}</p>
${gapTxt ? `<p class="lead gap">${gapTxt}</p>` : ''}</section>
<section style="padding-top:4px"><div class="tiles">
<div class="tile"><b class="num">${st.bids}<small>건</small></b><span>참여</span></div>
<div class="tile hl"><b class="num">${best ? best[1] : 0}<small>건</small></b><span>${best ? rk(best[0]) : '1순위'}</span></div>
<div class="tile"><b class="num">${st.gapAvg == null ? '-' : st.gapAvg}<small>${st.gapAvg == null ? '' : '%'}</small></b><span>1순위와 차이</span></div></div></section>
${(D.winList || []).length ? `<section><h2>🏆 1순위 공고</h2>
${D.winList.map((w) => `<div class="win"><div class="t">${esc(w.t)}</div><div class="m"><span class="pill gold">${w.from ? `최종 낙찰 (${w.from}순위에서)` : '1순위'}</span>${esc(w.date)}${w.n ? ` · ${w.n}개 업체 중` : ''}</div>${w.amt ? `<div class="m amt">투찰 <b class="num">${won(w.amt)}</b></div>` : ''}</div>`).join('')}</section>` : ''}
${trend.length >= 2 ? `<section><h2>1순위에 얼마나 가까웠나</h2>
<div class="near">${trend.map(([m, v], i) => `<div class="nr${i === trend.length - 1 ? ' now' : ''}"><span class="mm">${esc(m)}</span><span class="bar"><i style="width:${Math.max(4, Math.round(100 * (1 - v / mx)))}%"></i></span><span class="vv num">${v}%</span></div>`).join('')}</div>
<p class="note">막대가 길수록 1순위 금액에 가까웠다는 뜻입니다. 오른쪽 숫자는 1순위와의 평균 차이입니다.${move ? `<br>${move}` : ''}</p></section>` : ''}
${(D.close || []).length ? `<section><h2>아깝게 놓친 공고</h2>
${D.close.map((c) => `<div class="item"><div class="t">${esc(c.t)}</div><div class="m"><span class="pill">${rk(c.rank)}</span>${c.gap === 0 ? '1순위와 <b>같은 금액</b>' : `1순위와 <b class="num">${c.gap < 0.001 ? '0.001% 미만' : c.gap + '%'}</b> 차이`} · ${esc(c.date)}</div></div>`).join('')}</section>` : ''}
${(D.mistakes || []).length ? `<section><h2>입찰 실수 사례</h2>
${D.mistakes.map((m) => `<div class="item"><div class="t">${esc(m.t)}</div><div class="m"><span class="pill bad">${esc(m.kind)}</span>${esc(m.date)} · 투찰률 ${m.rate}%</div>
${m.rec ? `<div class="m diff num">추천 ${won(m.rec)}<br>입찰 ${markDiff(m.rec, m.bid)}</div>` : ''}<div class="m">${esc(m.why)}</div></div>`).join('')}
<p class="note">97~113% 안에서 직접 정하신 금액은 실수로 보지 않았습니다.</p></section>` : ''}
${nextTxt ? `<section><h2>앞으로 6개월 발주 전망</h2><p class="lead">${nextTxt}</p><p class="note">나라장터 발주계획 기준 (100억 이하·수의계약 제외)</p></section>` : ''}
${(D.news || []).length ? `<section><h2>이달의 입찰 소식</h2>${D.news.slice(0, 3).map((n) => `<div class="item news"><div class="t">${esc(n.t)}</div><div class="m">${esc(n.src || '')}${n.date ? ` · ${esc(n.date)}` : ''}</div></div>`).join('')}</section>` : ''}
${docs.length || renew.length ? `<section><h2>서류 안내</h2>${renew.map((t) => `<p class="renew">${t}</p>`).join('')}
${docs.map((d) => `<div class="item"><div class="t">${esc(d.k)}</div><div class="m">${d.until.replace(/-/g, '.')}까지 · <b class="${d.d < 7 ? 'urgent' : ''}">${d.d === 0 ? '오늘 만료' : d.d + '일 남음'}</b></div></div>`).join('')}
${docs.length ? '<p class="note">만료 전에 새 서류를 보내 주시면<br>바로 반영하겠습니다.</p>' : ''}</section>` : ''}
<footer><b>리치인입찰</b><dl>${D.contact ? `<dt>연락처</dt><dd>${esc(D.contact)}</dd>` : ''}<dt>책임자</dt><dd>${esc(D.boss || '대표 주재문')}</dd></dl></footer></div>`;
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  const page = (D, opt) => `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>리치인입찰 입찰 성적표</title><style>${CSS}</style></head><body>${body(D, opt)}</body></html>`;
  return { CSS, body, page, renewNotice };
})();
if (typeof module !== 'undefined') module.exports = RcScoreView;
