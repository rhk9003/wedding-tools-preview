(() => {
'use strict';
const KEY = 'wedding_plan_v1';
const $ = (q, r = document) => r.querySelector(q);
const main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEF = Object.fromEntries(SLOTS.map(s => [s.id, s]));
let ans = { meal: '', dress: 0, vow: '' };
let S = null, undo = null, openId = null, sheetTab = 'av', memo = {}, flash = null;
const nobody = { A: '新郎', B: '新娘' };
const T = s => String(s ?? '').replace(/\{([AB])\}/g, (_, k) => (S && S.call && S.call[k]) || nobody[k]);

function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.slots)) return v; } catch (e) {} return null; }
function fill(x) {
  const d = DEF[x.id] || {}; if (x.songs.length || x.quiet) return x;
  if (d.auto) { x.songs = d.auto.map(t => { const l = d.songs.find(q => q[0] === t); return { t, by: l[1], from: l[4] || '' }; }); x.auto = true; }
  else if (snd(x) === 'one' && !(d.songs || []).length) x.quiet = true;
  return x;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} nav(); }
function nav() { $('#navn').textContent = S ? S.slots.filter(x => x.on !== 'no' && x.songs.length && !x.auto).length || '' : ''; }
const snap = () => { undo = JSON.stringify(S); };

function build(a, pick) {
  const ctx = { dress: a.dress, vow: a.vow };
  const slots = SLOTS.map(d => ({ id: d.id, ph: d.ph, on: d.on(ctx), min: d.id === 'serve' && a.dress === 1 ? 40 : d.id === 'rounds' && a.dress === 1 ? 40 : d.min, songs: [], who: d.who, note: '', secret: '' }));
  const s = { v: 1, meal: a.meal, dress: a.dress, vow: a.vow, seat: a.meal === 'dinner' ? '17:30' : '11:30', date: '', place: '', call: { ...nobody }, slots, checks: {}, items: [], roles: {} };
  if (pick) { const x = slots.find(z => z.id === pick.id); if (x) { x.on = 'yes'; x.songs = [pick.song]; } }
  slots.forEach(x => { if (x.on === 'yes') fill(x); });
  return s;
}
const name = x => T(x.name || (DEF[x.id] || {}).n || '');
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
function times() {
  const seat = toMin(S.seat) ?? 690, out = {};
  const live = S.slots.filter(x => x.on !== 'no'), before = live.filter(x => x.id === 'rehearse');
  let t = seat; [...before].reverse().forEach(x => { t -= x.min; out[x.id] = t; });
  t = seat; live.filter(x => x.id !== 'rehearse').forEach(x => { out[x.id] = t; t += x.min; });
  out._end = t; return out;
}
const live = () => S.slots.filter(x => x.on !== 'no');
const snd = x => (DEF[x.id] || {}).snd || x.snd || 'one';
const undecided = () => live().filter(x => x.on === 'maybe');
const nosong = () => live().filter(x => x.on === 'yes' && !x.songs.length && (snd(x) === 'one' || snd(x) === 'loop') && !x.quiet);
const autos = () => live().filter(x => x.auto);
function checks() {
  const t = times(), out = [], g = id => S.slots.find(x => x.id === id && x.on !== 'no');
  if (g('serve') && g('leave')) { const n = t.leave - t.serve; if (n < 100) out.push(`開席到送客只有 ${n} 分鐘。上菜大約要 100～120 分鐘，菜可能還沒上完。`); }
  if (g('open') && g('serve')) { const n = t.serve - t.open; if (n > 35) out.push(`開場到開席排了 ${n} 分鐘，賓客這段還沒吃到東西。這幾場婚禮大約是 15～25 分鐘。`); }
  if (g('game') && g('game').on === 'yes') out.push('手機問答要用筆電放聲音，先跟音控說一聲。');
  if (live().some(x => x.secret)) out.push('有一段是驚喜。給招待看的那一份不會寫出來。');
  return out;
}
const songLine = s => s.t + (s.from ? `（從 ${s.from}${/\d$/.test(s.from) ? ' ' : ''}開始）` : '');

const listen = (t, by) => `<a class="listen" href="https://www.youtube.com/results?search_query=${encodeURIComponent(t.replace(/（.*?）/g, '') + ' ' + (by || ''))}" target="_blank" rel="noopener" aria-label="到 YouTube 聽 ${esc(t)}">聽</a>`;
function toast(msg, canUndo, link) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ''}${canUndo ? '<button data-act="undo">復原</button>' : ''}`;
  el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 6000);
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let y = false; try { y = document.execCommand('copy'); } catch (_) {} a.remove(); toast(y ? ok : '這個瀏覽器不讓複製，請長按選取文字'); }
}
function songRow(id, s) {
  const [t, by, w, how, from, bg] = s, x = S && S.slots.find(z => z.id === id), on = x && x.songs.some(q => q.t === t), au = on && x.auto;
  return `<li class="song${au ? ' au' : on ? ' on' : ''}"><div class="st"><b>${esc(t)}</b><span>${[by, from && '從 ' + from + '開始'].filter(Boolean).map(esc).join('，')}</span><small>${how ? esc(T(how)) : ''}</small></div>${bg ? '' : listen(t, by)}<button class="put" data-act="pick" data-id="${id}" data-t="${esc(t)}" aria-pressed="${!!on}">${au ? '先放著' : on ? '放進去了' : '放這首'}</button></li>`;
}
const songsOf = id => (DEF[id].songs || []);
const slotHead = d => S && /\{[AB]\}/.test(d.n) && (S.call.A !== nobody.A || S.call.B !== nobody.B) ? `<span class="txth">${esc(T(d.n))}</span>` : hw('s-' + d.id, T(d.n));

const paper = n => { const L = [['12:30', '第一次進場'], ['02', '{A}進場', '陪你度過漫長歲月'], ['03', '{B}進場', 'Your Smile Is My Safe Place', '走到一半停下來念卡片'], ['04', '交手、上台', 'From This Moment On'], ['05', '交換戒指', 'I Do', '從 0:56 副歌開始'], ['06', '舉杯', '我是如此相信', '從 1:28 副歌開始'], ['12:55', '開席'], ['B', '用餐', '韓系婚禮純音樂，一直循環', '音量放低']]; return `<ol class="paper" aria-label="交接單的樣子">${L.slice(0, n || 9).map(l => `<li${l[2] ? '' : ' class="ph"'}><span>${l[0]}</span><b>${T(l[1])}</b>${l[2] ? `<i>${l[2]}</i>` : ''}${l[3] ? `<em>${l[3]}</em>` : ''}</li>`).join('')}</ol>`; };
const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v, n]) => `<button data-act="ans" data-k="${k}" data-v="${v}" aria-pressed="${String(ans[k]) === String(v)}">${n}</button>`).join('')}</div>`;
const intro = v => PAGES({ S, T, esc, songRow, songsOf, paper, seg, ans })[v]();
const INTRO = PRODUCTS.map(p => p.id);

let unflip = null, opened = false;
function flipbook(list) {
  const pg = intro('home'), N = pg.length, tabs = pg.map((p, i) => [i, PRODUCTS.find(q => q.id === p[1])]).filter(z => z[1]), small = innerWidth < 861;
  const leaf = (h, z, c = '') => `<div class="kpg${c}" style="z-index:${z}"><div class="kf">${h}</div><div class="kb"></div></div>`;
  const intr = !list && !opened && scrollY < 9 && !matchMedia('(prefers-reduced-motion:reduce)').matches; opened = true;
  main.innerHTML = `<div class="kstage"><div class="kpad"><div class="ktabs">${tabs.map(([i, p]) => `<button data-act="kgo" data-v="${i}" style="--c:${p.c}" aria-label="${p.n}">${small ? p.s : p.n}</button>`).join('')}</div>${pg.map((p, i) => leaf(p[2], N - i + 1)).join('')}${intr ? [['a', 0], ['b', 1], ['c', 2]].map(([k, i]) => leaf(`<div class="kcard" aria-hidden="true"><img src="img/w-${k}.webp" alt=""></div>`, 50 - i, ' in')).join('') : ''}<div class="kwire"></div></div></div><div class="kbar"><button class="knx" data-act="kgo" data-v="next">看怎麼用</button><button class="kall" data-act="kgo" data-v="all">看全部</button></div>${pg.map(() => '<div class="snap"></div>').join('')}${intro('all')}`;
  const turn = (d, k) => { const a = k * 176; d.style.transform = k ? `rotateX(${a}deg)` : ''; d.children[0].style.visibility = a > 90 ? 'hidden' : 'inherit'; d.children[1].style.visibility = a > 90 ? 'inherit' : 'hidden'; };
  const L = [...main.querySelectorAll('.kpg:not(.in)')], B = [...main.querySelectorAll('.ktabs button')], nx = $('.knx'), root = document.documentElement, sn = $('.snap'), stage = $('.kstage'), bar = $('.kbar'); let cur = -1, raf = 0, free = false;
  const H = flipbook.H = () => sn.offsetHeight;
  const setFree = f => { if (f === free) return; free = f; root.classList.toggle('free', f); stage.inert = f; try { history.replaceState(null, '', f ? '#all' : '#home'); } catch (e) {} };
  const up = () => { raf = 0; const t = scrollY / H(); setFree(t >= N - .02 || (free && t > N - .65)); bar.hidden = t > N - .6; stage.style.opacity = t >= N ? 0 : '';
    const c = Math.min(N - 1, Math.max(0, Math.round(t)));
    L.forEach((d, i) => { const k = i < N - 1 ? Math.min(1, Math.max(0, t - i)) : 0; turn(d, k); d.style.visibility = k >= .995 || i > c + 1 ? 'hidden' : 'visible'; });
    if (c !== cur) { cur = c; flipbook.cur = c; flipbook.n = N; document.body.style.setProperty('--bg', pg[c][0]); L.forEach((d, i) => { d.inert = i !== c; }); B.forEach(b => b.setAttribute('aria-current', +b.dataset.v === c)); nx.textContent = c === N - 1 ? '回第一頁' : c ? '翻下一頁' : '看怎麼用'; } };
  const on = () => { raf = raf || requestAnimationFrame(up); }, go = () => { const t0 = performance.now(), I = [...main.querySelectorAll('.kpg.in')]; (function f(now) { if (!alive) return; let left = 0; I.forEach((d, i) => { const x = Math.min(1, Math.max(0, (now - t0 - 750 - i * 720) / 640)); if (x < 1) { left++; turn(d, x * x * (3 - 2 * x)); } else d.remove(); }); if (left) requestAnimationFrame(f); })(t0); };
  const rest = () => { up(); const t = scrollY / H(); if (free && t < N - .02 && t > N - 1) scrollTo({ top: (t < N - .12 ? N - 1 : N) * H(), behavior: 'smooth' }); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); addEventListener('scrollend', rest); up();
  let alive = true;
  if (intr) { Promise.race([Promise.all(['a', 'b', 'c', 'main'].map(k => { const i = new Image(); i.src = `img/w-${k}.webp`; return i.decode().catch(() => {}); })), new Promise(z => setTimeout(z, 4000))]).then(go); }
  root.classList.add('flip');
  if (list) { root.classList.add('free'); scrollTo({ top: N * H() + (memo.ay || 0), behavior: 'instant' }); up(); }
  unflip = () => { memo.ay = free ? Math.max(0, scrollY - N * H()) : 0; scrollTo({ top: scrollY, behavior: 'instant' }); removeEventListener('scroll', on); removeEventListener('resize', on); removeEventListener('scrollend', rest); root.classList.remove('flip', 'free'); alive = false; unflip = null; };
}

const stepbar = (n, say, nx) => `<nav class="stp np" aria-label="三步做完"><ol>${STEPS.map(([t], i) => { const k = i + 1, h = k === 1 ? '#song-bride' : S ? ['#plan', '#sheet'][i - 1] : k === 2 ? '#start' : '', a = k === n ? ' aria-current="step"' : ''; return `<li class="${k === n ? 'now' : ''}">${h ? `<a href="${h}"${a}><i>${k}</i>${t}</a>` : `<span${a}><i>${k}</i>${t}</span>`}</li>`; }).join('')}</ol>${say ? `<div><p>${say}</p>${nx ? `<a class="btn small" href="${nx[0]}">${nx[1]}</a>` : ''}</div>` : ''}</nav>`;

function vSong(id) {
  const d = DEF[id] || DEF.bride; id = d.id;
  const seq = SLOTS.filter(s => (s.songs || []).length), i = seq.indexOf(d), x = S && S.slots.find(z => z.id === id);
  const own = x ? x.songs.filter(q => !songsOf(id).some(s => s[0] === q.t)) : [];
  const list = songsOf(id);
  return `${stepbar(1, S ? '喜歡就按「放這首」，直接放進流程表。' : '喜歡就按「放這首」。答完三題，就排進你的流程表。', S ? ['#plan', '看流程表'] : ['#start', '先不挑，排流程'])}
  <div class="sp">
    ${d.img ? `<div class="spic">${tape(d.img, '', '', -2)}</div>` : ''}
    <div class="wrap narrow">
      <p class="crumb">${PHASES.find(p => p[0] === d.ph)[1]}</p>
      <h1>${slotHead(d)}</h1>
      <p class="lead">${T(d.what)}</p>
      ${d.tip ? `<p class="tip">${T(d.tip)}</p>` : ''}
      ${list.length ? `<h3>${d.snd === 'loop' ? '這時候輪播的歌，可以放好幾首' : '這幾場婚禮放的歌'}</h3><ul class="songs">${list.map(s => songRow(id, s)).join('')}${own.map(q => `<li class="song on"><div class="st"><b>${esc(q.t)}</b><small>你自己加的</small></div>${listen(q.t)}<button class="put" data-act="pick" data-id="${id}" data-t="${esc(q.t)}" aria-pressed="true">放進去了</button></li>`).join('')}</ul>` : '<p class="none">這一段還沒有別人的歌可以參考。</p>'}
      ${d.snd === 'video' ? '' : `<form class="own" data-act="own" data-id="${id}"><label for="ownt">放自己想的</label><div><input id="ownt" name="t" placeholder="歌名，或歌名＋歌手" autocomplete="off"><button class="btn small">放這首</button></div></form>`}
      <nav class="pn">${i > 0 ? `<a href="#song-${seq[i - 1].id}"><small>上一段</small>${T(seq[i - 1].n)}</a>` : '<span></span>'}${i > -1 && i < seq.length - 1 ? `<a class="nx" href="#song-${seq[i + 1].id}"><small>下一段</small>${T(seq[i + 1].n)}</a>` : `<a class="nx" href="#${S ? 'plan' : 'start'}"><small>都看完了</small>${S ? '看我的流程表' : '開始排'}</a>`}</nav>
      <details class="all"><summary>跳到別段</summary><div>${PHASES.map(p => { const g = seq.filter(s => s.ph === p[0]); return g.length ? `<p>${g.map(s => `<a href="#song-${s.id}"${s.id === id ? ' aria-current="page"' : ''}>${T(s.n)}</a>`).join('')}</p>` : ''; }).join('')}</div></details>
    </div>
  </div>`;
}

function vStart() {
  const p = memo.pick;
  const ok = ans.meal && ans.dress && ans.vow;
  return `${stepbar(2)}<div class="wrap narrow start">
    ${p ? `<p class="got"><b>${esc(p.song.t)}</b><span>先記著了。答完三題，就放進「${name({ id: p.id })}」。</span></p>` : ''}
    <h1>${hw('t-start', '答三題')}</h1><p>先排一份給你</p>
    <div class="q3"><h3>午宴還是晚宴</h3>${seg('meal', [['lunch', '午宴'], ['dinner', '晚宴']])}</div>
    <div class="q3"><h3>當天穿幾套</h3>${seg('dress', [[1, '一套'], [2, '兩套'], [3, '三套']])}</div>
    <div class="q3"><h3>要不要在台上念誓詞、換戒指</h3>${seg('vow', [['yes', '要'], ['no', '不要'], ['maybe', '還沒想']])}</div>
    <button class="btn dark wide" data-act="make" ${ok ? '' : 'disabled'}>排給我看</button>
    <p class="fine">排好之後，每一段都可以改、可以拿掉。</p>
    ${S ? '<p class="fine warn">你已經有一份了，重新排會蓋掉。<a href="#plan">回到原本那份</a></p>' : ''}
  </div>`;
}

function vPlan() {
  if (!S) { location.replace('#start'); return ''; }
  const t = times(), u = undecided(), n = nosong(), au = autos(), off = S.slots.filter(x => x.on === 'no'), ck = checks();
  const fr = memo.fresh && S.slots.find(x => x.id === memo.fresh.id);
  return `${stepbar(2, `${fr ? `〈${esc(memo.fresh.t)}〉放在 ${hhmm(t[fr.id])} 的${esc(name(fr))}了。<br>` : ''}點任何一段，就能換歌、改時間。`, ['#sheet', '改好了，交給主持人'])}<div class="plan">
    <div class="ptop"><div class="wrap">
      <h1>${hw('t-plan', '我們的流程表')}</h1>
      <p class="when">${S.date ? esc(dateText(S.date)) + '，' : ''}${S.meal === 'dinner' ? '晚宴' : '午宴'}</p><p>${hhmm(toMin(S.seat))} 入席，大約 ${hhmm(t._end)} 結束${S.place ? '，' + esc(S.place) : ''}</p>
      <details class="base"${memo.base ? ' open' : ''}><summary>日期、場地、怎麼稱呼</summary><div class="bf">
        <label>日期<input type="date" data-f="date" id="f-date" value="${esc(S.date)}"></label>
        <label>入席時間<input type="time" data-f="seat" id="f-seat" value="${esc(S.seat)}"></label>
        <label class="w2">場地<input data-f="place" id="f-place" value="${esc(S.place)}" placeholder="飯店和廳名"></label>
        <label>其中一位怎麼稱呼<input data-f="A" id="f-A" value="${esc(S.call.A)}"></label>
        <label>另一位怎麼稱呼<input data-f="B" id="f-B" value="${esc(S.call.B)}"></label>
        <p class="fine w2">入席時間就是喜帖上寫的時間。改了，後面會跟著移。</p>
        <p class="w2"><a href="#start" class="lk">重新答三題</a></p>
      </div></details>
    </div></div>
    <div class="wrap pg">
      <div class="stat">
        <p class="big">${u.length ? `<b>${u.length}</b> 段還沒決定` : '每一段都決定了'}</p>
        <p class="big">${au.length ? `<b>${au.length}</b> 段的歌是先幫你放的` : n.length ? `<b>${n.length}</b> 段還沒挑歌` : '歌都挑好了'}</p>
        <a class="btn" href="#ai">讓 AI 問我</a>
        <a class="btn dark" href="#sheet">拿交接單</a>
        <p class="fine sth">不想一段一段改，就讓 AI 一題一題問。<br>交接單是給主持人和音控的那張。</p>
        ${ck.length ? `<div class="ck"><h3>幫你看過</h3><ul>${ck.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <div class="rows">
        ${PHASES.map(([k, pn]) => { const g = S.slots.filter(x => x.ph === k && x.on !== 'no'); return g.length ? `<section class="grp"><h2>${pn}</h2>${g.map(x => row(x, t)).join('')}</section>` : ''; }).join('')}
        <section class="grp off"><h2>沒放進來的</h2>
          <div class="addl">${off.map(x => `<button data-act="add" data-id="${x.id}">${esc(name(x))}</button>`).join('')}${EXTRA.filter(e => !S.slots.some(x => x.name === e)).map(e => `<button data-act="new" data-n="${e}">${e}</button>`).join('')}</div>
          <form class="own" data-act="newown"><label for="newn">都沒有，自己寫一段</label><div><input id="newn" name="t" autocomplete="off" placeholder="例如：外婆上台唱歌"><button class="btn small">加進來</button></div></form>
        </section>
      </div>
    </div></div>`;
}
const dateText = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); if (!m) return d; return `${+m[2]} 月 ${+m[3]} 日`; };
function songText(x) {
  if (x.secret) return '<span class="sec">驚喜，點開才看得到</span>';
  if (x.songs.length) { const s = esc(x.songs[0].t) + (x.songs.length > 1 ? `，共 ${x.songs.length} 首` : ''); return x.auto ? `<span class="mut">先放 ${s}</span>` : s; }
  if (x.quiet) return '<span class="mut">不放音樂</span>';
  const s = snd(x); return s === 'video' ? '<span class="mut">影片自己有聲音</span>' : s === 'same' ? '<span class="mut">接著放開席那一組</span>' : s === 'none' ? '' : '<span class="mut">還沒挑歌</span>';
}
function row(x, t) {
  const o = openId === x.id;
  return `<article class="row ${x.on}${o ? ' open' : ''}${flash === x.id ? ' flash' : ''}" id="r-${x.id}">
    <button class="rh" data-act="open" data-id="${x.id}" aria-expanded="${o}"><span class="tm">${hhmm(t[x.id])}</span><span class="nm">${esc(name(x))}</span><span class="sg">${songText(x)}</span>${x.on === 'maybe' ? '<span class="tag">還沒決定</span>' : o ? '' : '<span class="chg" aria-hidden="true">改</span>'}</button>
    ${o ? editor(x) : ''}</article>`;
}
function editor(x) {
  const d = DEF[x.id] || {}, s = snd(x), list = d.songs || [], own = x.songs.filter(q => !list.some(l => l[0] === q.t));
  const g = S.slots.filter(z => z.ph === x.ph && z.on !== 'no'), i = g.indexOf(x);
  return `<div class="ed">
    <div class="seg three" role="group" aria-label="這一段要不要">${[['yes', '要'], ['no', '不要'], ['maybe', '還沒決定']].map(([v, n]) => `<button data-act="on" data-id="${x.id}" data-v="${v}" aria-pressed="${x.on === v}">${n}</button>`).join('')}</div>
    ${d.what ? `<p class="lead">${T(d.what)}</p>` : ''}${d.tip ? `<p class="tip">${T(d.tip)}</p>` : ''}
    ${s === 'video' ? '' : s === 'none' && !x.name ? '' : `<h3>${s === 'same' ? '接著放開席那一組，也可以換' : x.auto ? '先幫你放了一首，不喜歡就換' : '放什麼歌'}</h3>
      ${list.length || own.length ? `<ul class="songs">${list.map(l => songRow(x.id, l)).join('')}${own.map(q => `<li class="song on"><div class="st"><b>${esc(q.t)}</b><small>你自己加的</small></div>${listen(q.t)}<button class="put" data-act="pick" data-id="${x.id}" data-t="${esc(q.t)}" aria-pressed="true">放進去了</button></li>`).join('')}</ul>` : ''}
      <form class="own" data-act="own" data-id="${x.id}"><label for="o-${x.id}">放自己想的</label><div><input id="o-${x.id}" name="t" autocomplete="off" placeholder="歌名，或歌名＋歌手"><button class="btn small">放這首</button></div></form>
      ${x.songs.length ? x.songs.map((q, k) => `<label class="ln">〈${esc(q.t)}〉從哪裡開始<input data-act="from" data-id="${x.id}" data-k="${k}" id="fr-${x.id}-${k}" value="${esc(q.from || '')}" placeholder="從頭。例如 0:56 副歌"></label>`).join('') : s === 'same' ? '' : `<label class="ckb"><input type="checkbox" data-act="quiet" data-id="${x.id}"${x.quiet ? ' checked' : ''}><span>這一段不放音樂</span></label>`}`}
    <div class="two">
      <div class="ln">大概幾分鐘<div class="step"><button data-act="min" data-id="${x.id}" data-v="-1" aria-label="少一點">−</button><output>${x.min}</output><button data-act="min" data-id="${x.id}" data-v="1" aria-label="多一點">＋</button></div></div>
      <label class="ln">誰負責<input data-act="who" data-id="${x.id}" id="w-${x.id}" value="${esc(x.who)}"></label>
    </div>
    <label class="ln">要跟主持人說的<textarea rows="2" data-act="note" data-id="${x.id}" id="n-${x.id}" placeholder="例如：走到一半停下來念卡片">${esc(x.note)}</textarea></label>
    ${x.ph !== 'pre' ? `<div class="ln">這一段是驚喜嗎<div class="seg three">${[['', '不是'], ['A', '瞞著' + T('{A}')], ['B', '瞞著' + T('{B}')]].map(([v, n]) => `<button data-act="secret" data-id="${x.id}" data-v="${v}" aria-pressed="${(x.secret || '') === v}">${esc(n)}</button>`).join('')}</div></div>` : ''}
    ${d.gj ? `<p class="go">想唱給${T('{A}')}或${T('{B}')}聽，可以找 <a href="${LINKS.gj}" target="_blank" rel="noopener">好約翰</a> 寫一首你們的歌。</p>` : ''}
    ${d.game ? `<div class="go gm"><img src="img/game.webp" alt="大螢幕上，賓客過關拼出新人的照片" width="960" height="540"><p>也可以全場一起玩：賓客用手機各玩一個小遊戲，過關就在大螢幕拼上一塊你們的照片。<br><small>付費加購，還在準備</small></p></div>` : ''}
    ${/主持人|新秘/.test(x.who) && !d.gj && !d.game ? `<p class="go">還沒找到${esc(/新秘/.test(x.who) ? '新秘' : '主持人')}，去 <a href="${LINKS.vendors}" target="_blank" rel="noopener">婚禮四神湯</a> 看推薦。</p>` : ''}
    <div class="mv">${i > 0 ? `<button data-act="mv" data-id="${x.id}" data-v="-1">往前移</button>` : ''}${i < g.length - 1 ? `<button data-act="mv" data-id="${x.id}" data-v="1">往後移</button>` : ''}<button class="cl" data-act="open" data-id="${x.id}">收起來</button></div>
  </div>`;
}

function prompt() {
  const t = times();
  const st = { yes: '要', no: '不要', maybe: '還沒決定' };
  return `你要幫一對新人把婚宴當天的流程問清楚。一次只問一題，用口語問，像朋友聊天。

【怎麼問】
- 先問「還沒決定」的。歌寫著「先放的」，是幫他們先放一首，問一句要不要換就好。新人講過的不要再問。
- 新人說不知道，就記成「還沒決定」，問下一題，不要一直追。
- 新人說「先這樣」「直接整理」，就停下來整理。
- 不要替新人決定，不要說「一定要」「習俗規定」。要不要照習俗，看他們。
- 新人問有什麼做法，可以舉兩三種給他們選。
- 歌名照新人說的寫，不要自己編歌。
- 寫著「好了，不用問」的就不要問，也不要提。新人自己說要改才改。
- 用台灣的說法、繁體中文，不要用表情符號。

【現在排到這樣】
${S.meal === 'dinner' ? '晚宴' : '午宴'}，入席 ${S.seat}${S.date ? '，日期 ' + S.date : ''}${S.place ? '，場地 ' + S.place : ''}
${S.slots.map(x => {
  if (x.on === 'no') return `${name(x)}：不要`;
  const head = `${name(x)}：${x.secret ? '要' : st[x.on]}，${hhmm(t[x.id])}，${x.min} 分鐘`; if (x.secret) return head + '，好了，不用問';
  const need = x.on === 'yes' && (snd(x) === 'one' || snd(x) === 'loop') && !x.quiet && !x.songs.length;
  return head + (x.songs.length ? (x.auto ? '，先放的歌：' : '，歌：') + x.songs.map(q => q.t).join('、') : need ? '，還沒挑歌' : x.quiet && snd(x) === 'one' ? '，不放音樂' : '') + (x.note ? '，備註：' + x.note : '') + (x.on === 'yes' && !x.auto && !need ? '，好了，不用問' : '');
}).join('\n')}

【問完這樣整理】
全部放在一個程式碼區塊裡，前面只寫一句「把下面整段複製，貼回流程表」，後面不要再寫別的。
- 只寫有改到的段落，一段一行。沒有的格子空著，「｜」要留著。
- 改原本就有的段落，開頭寫「段」，依序是：段落名稱（跟上面一模一樣）、要不要（要、不要、還沒決定）、歌名（好幾首用、隔開）、幾分鐘（只寫數字）、要跟主持人說的。
- 這一段不要音樂，歌名那格寫「不放音樂」。
- 上面沒有的新段落，開頭寫「新增」，依序是：段落名稱、放在哪一段後面、歌名、幾分鐘、要跟主持人說的。
- 有講到日期、場地、入席時間才寫。

格式像這樣（內容是假的，不要照抄）：
\`\`\`
段｜舉杯｜要｜小幸運｜5｜請爸媽一起上台
段｜開場影片｜還沒決定｜｜｜
新增｜表妹跳舞｜敬酒｜不放音樂｜4｜
日期｜2030-01-01
場地｜某某飯店 2 樓
入席｜12:00
結束｜
\`\`\``;
}
const SAMPLE = () => ['段｜二進｜還沒決定｜｜｜想要熱鬧一點，問主持人有什麼玩法', '段｜敬酒｜要｜｜15｜只敬長輩桌', '段｜活動｜要｜Dynamite、Treasure｜20｜手機問答 10 題，前三名有獎品', `段｜${T('{B}')}進場｜要｜Only For You｜4｜跟媽媽一起走，走到一半停下來抱一下`, '段｜開場白｜要｜｜2｜', '新增｜外婆說幾句話｜舉杯｜｜3｜麥克風拿到主桌', '結束｜'].join('\n');
const flat = z => String(z).toLowerCase().replace(/[\s〈〉《》「」]/g, '');
function known(id, t) {
  const l = ((DEF[id] || {}).songs || []).find(q => flat(q[0]) === flat(t) || (q[1] && flat(t).includes(flat(q[1])) && flat(t).includes(flat(q[0]))) || flat(q[0]) === flat(t.replace(/[（(].*?[）)]/g, '')));
  return l ? { t: l[0], by: l[1], from: l[4] || '' } : { t, by: '', from: '' };
}
function parse(txt) {
  const out = [], bad = [], ns = Object.fromEntries(S.slots.map(x => [name(x).replace(/\s/g, ''), x]));
  const stt = { 要: 'yes', 不要: 'no', 還沒決定: 'maybe' };
  txt.replace(/\|/g, '｜').split('\n').map(l => l.trim()).forEach(l => {
    if (!l.includes('｜')) return;
    let p = l.split('｜').map(z => z.trim());
    const nm = z => ns[(z || '').replace(/\s/g, '')], isOn = z => stt[(z || '').replace(/\s/g, '')];
    if (/^(哪一段|段落名稱)/.test(p[1] || '') || /^新的段落/.test(p[1] || '')) return;
    if (p[0] !== '段' && nm(p[0])) p = nm(p[1]) && isOn(p[2]) ? ['段', ...p.slice(1)] : isOn(p[1]) ? ['段', ...p] : p;
    const k = p[0];
    if (/^結束/.test(k)) return;
    if (k === '日期') { if (/^\d{4}-\d\d-\d\d$/.test(p[1])) out.push({ k: 'date', v: p[1] }); return; }
    if (k === '場地') { if (p[1]) out.push({ k: 'place', v: p[1].slice(0, 60) }); return; }
    if (k === '入席') { if (toMin(p[1]) !== null) out.push({ k: 'seat', v: p[1].padStart(5, '0') }); return; }
    const noMusic = /^(不放音樂|不放歌|不放|免音樂|無音樂|無)$/, quiet = noMusic.test((p[3] || '').replace(/\s/g, '')) || (!p[3] && noMusic.test((p[5] || '').replace(/\s/g, ''))), songs = quiet ? [] : (p[3] || '').split('、').map(z => z.replace(/^[〈《]|[〉》]$/g, '').trim()).filter(Boolean).slice(0, 30), min = parseInt(p[4], 10), note = noMusic.test(p[5] || '') ? '' : (p[5] || '').slice(0, 300);
    if (k === '段') {
      const x = ns[(p[1] || '').replace(/\s/g, '')]; if (!x) { bad.push(l); return; }
      if (x.secret) return;
      out.push({ k: 'slot', id: x.id, on: stt[(p[2] || '').replace(/\s/g, '')], quiet, songs: songs.map(t => known(x.id, t).t), min: min > 0 && min < 300 ? min : 0, note });
    } else if (k === '新增') { if (!p[1]) { bad.push(l); return; } const a = ns[(p[2] || '').replace(/\s/g, '')]; out.push({ k: 'new', name: p[1].slice(0, 30), after: a ? a.id : 'toast', songs, min: min > 0 && min < 300 ? min : 5, note }); }
    else bad.push(l);
  });
  return { out, bad };
}
const stName = { yes: '要', no: '不要', maybe: '還沒決定' };
function diff(c) {
  if (c.k === 'date') return ['日期', dateText(c.v)]; if (c.k === 'place') return ['場地', c.v]; if (c.k === 'seat') return ['入席時間', c.v];
  if (c.k === 'new') return ['加一段：' + c.name, [`放在${name(S.slots.find(x => x.id === c.after))}後面`, c.min + ' 分鐘', c.note].filter(Boolean).join('，')];
  const x = S.slots.find(z => z.id === c.id), a = [];
  if (c.on && c.on !== x.on) a.push(`${stName[x.on]}改成${stName[c.on]}`);
  if (c.songs.length && (x.auto || c.songs.join() !== x.songs.map(q => q.t).join())) a.push('放' + c.songs.map(q => `〈${q}〉`).join(''));
  if (c.quiet && !x.quiet) a.push('不放音樂');
  if (c.min && c.min !== x.min) a.push(`${x.min} 分鐘改成 ${c.min} 分鐘`);
  if (c.note && c.note !== x.note) a.push(c.note);
  return a.length ? [name(x), a.join('，')] : null;
}
function apply(list) {
  snap();
  list.forEach(c => {
    if (c.k === 'date' || c.k === 'place' || c.k === 'seat') { S[c.k] = c.v; return; }
    if (c.k === 'new') { addSlot(c.name, c.after, c); return; }
    const x = S.slots.find(z => z.id === c.id);
    if (c.on) x.on = c.on; if (c.min) x.min = c.min; if (c.note) x.note = c.note;
    if (c.songs.length) { x.songs = c.songs.map(t => known(x.id, t)); x.auto = false; x.quiet = false; if (!c.on && x.on === 'no') x.on = 'yes'; }
    if (c.quiet) { x.songs = []; x.auto = false; x.quiet = true; }
    if (x.on === 'yes') fill(x);
  });
  save();
}
function addSlot(n, afterId, c = {}) {
  const i = S.slots.findIndex(x => x.id === afterId), a = S.slots[i], x = { id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: n, ph: a.ph, snd: 'one', on: 'yes', min: c.min || 5, songs: (c.songs || []).map(t => ({ t, by: '', from: '' })), who: '主持人', note: c.note || '', secret: '', quiet: !(c.songs || []).length };
  S.slots.splice(i + 1, 0, x); return x;
}
function vAI() {
  if (!S) { location.replace('#start'); return ''; }
  const r = memo.parsed, d = r ? r.out.map(diff).filter(Boolean) : [];
  return `${stepbar(2)}<div class="wrap narrow ai">
    <h1>${hw('t-ai', 'AI 問，你回答')}</h1>
    <p class="lead">它會一題一題問還沒決定的、還沒挑歌的。不知道就說不知道，下次再接著問。</p>
    <ol class="steps">
      <li><b>複製這段話，貼給你平常用的 AI</b><p>你排到哪裡，已經寫在裡面了。${live().some(x => x.secret) ? '驚喜的那一段沒有寫進去。' : ''}</p><button class="btn dark" data-act="copyp">複製</button><details><summary>看看裡面寫什麼</summary><pre>${esc(prompt())}</pre></details></li>
      <li><b>回答它的問題</b><p>打字或用說的都可以。想停就說「先這樣」。</p></li>
      <li><b>把它整理好的那段貼回來</b><textarea id="paste" rows="7" placeholder="段｜二進｜要｜…">${esc(memo.paste || '')}</textarea>
        <div class="acts"><button class="btn dark" data-act="parse">看看會改什麼</button><button class="lk" data-act="sample">草稿用：放一段示範回答</button></div>
        ${r ? `<div class="df">${d.length ? `<h3>會改這 ${d.length} 個地方</h3><ul>${d.map(z => `<li><b>${esc(z[0])}</b><span>${esc(z[1])}</span></li>`).join('')}</ul><button class="btn wide" data-act="apply">就照這樣改</button>` : '<p>這段沒有要改的東西。確認有把整段貼上來，包含「段｜」開頭的那幾行。</p>'}${r.bad.length ? `<p class="fine">有 ${r.bad.length} 行看不懂，沒有放進來：${esc(r.bad.join('　'))}</p>` : ''}</div>` : ''}
      </li>
    </ol></div>`;
}

function cues() {
  let n = 0, l = 0, din = ''; const t = times();
  return live().map(x => {
    const s = snd(x), sec = x.secret; let no = '', what = '';
    if (x.songs.length) { no = s === 'loop' || s === 'same' ? String.fromCharCode(65 + l++) : String(++n).padStart(2, '0'); if (x.id === 'serve') din = no; what = x.songs.map(songLine).join('、') + (s === 'loop' || s === 'same' ? '，循環播' : ''); }
    else if (s === 'same') { no = din; what = '接著放開席那一組'; }
    else what = x.quiet || s === 'none' ? '不放音樂' : s === 'video' ? '影片自己有聲音' : '還沒挑歌';
    return { x, t: hhmm(t[x.id]), no, what, s, sec };
  });
}
function itemList() {
  const m = new Map(), put = (w, n, f) => { const k = w + '|' + n; if (!m.has(k)) m.set(k, { w, n, k, f: [] }); if (f && !m.get(k).f.includes(f)) m.get(k).f.push(f); };
  live().forEach(x => ((DEF[x.id] || {}).items || []).forEach(([w, n]) => put(w, n, x.secret ? '' : name(x))));
  BASE_ITEMS.forEach(([w, n]) => put(w, n, '')); S.items.forEach(i => put('新人', i, ''));
  return [...m.values()];
}
function sheetText() {
  const L = [`${S.date ? dateText(S.date) + ' ' : ''}${S.meal === 'dinner' ? '晚宴' : '午宴'}${S.place ? '　' + S.place : ''}`, `入席 ${S.seat}`, ''];
  cues().forEach(c => { L.push(`${c.t}　${name(c.x)}${c.x.on === 'maybe' ? '（還沒決定）' : ''}${c.sec ? `（驚喜，不要跟${T('{' + c.sec + '}')}說）` : ''}`); L.push(`　音樂：${c.no ? c.no + ' ' : ''}${c.what}`); if (c.x.note) L.push('　' + c.x.note); });
  return L.join('\n');
}
function vSheet() {
  if (!S) { location.replace('#start'); return ''; }
  const tabs = [['av', '主持人、音控'], ['crew', '招待'], ['prep', '要準備的'], ['todo', '還沒決定']], canPrint = window.self === window.top;
  const head = k => `<div class="sh"><h1>${k === 'av' ? hw('t-av', '交接單') : hw('t-crew', '招待')}</h1><p>${S.date ? esc(dateText(S.date)) + '　' : ''}${S.meal === 'dinner' ? '晚宴' : '午宴'}<br>${S.place ? esc(S.place) + '　' : ''}入席 ${esc(S.seat)}</p></div>`;
  let b = '';
  if (sheetTab === 'av') b = `<div class="sheet">${head('av')}<table><thead><tr><th>時間</th><th>哪一段</th><th>放什麼</th><th>誰</th></tr></thead><tbody>${cues().map(c => `<tr class="${c.x.on}"><td class="tm">${c.t}</td><td><b>${esc(name(c.x))}</b>${c.x.on === 'maybe' ? '<em>還沒決定</em>' : ''}${c.sec ? `<em class="s">驚喜，不要跟${esc(T('{' + c.sec + '}'))}說</em>` : ''}${c.x.note ? `<span>${esc(c.x.note)}</span>` : ''}</td><td>${c.no ? `<i>${c.no}</i>` : ''}<span class="${c.what === '還沒挑歌' ? 'miss' : ''}">${esc(c.what)}</span></td><td>${esc(c.x.who)}</td></tr>`).join('')}</tbody></table><p class="fine">01、02 是一首一首切的，A、B 是整組循環播的。實際切歌聽主持人的。</p></div>
    ${autos().length ? `<p class="note np">有 ${autos().length} 段的歌是先幫你放的，交出去之前看一下。<button class="lk" data-act="tab" data-v="todo">一段一段看</button></p>` : ''}
    <div class="acts np"><button class="btn dark" data-act="copys">複製成文字</button>${canPrint ? '<button class="btn" data-act="print">列印</button>' : ''}</div>`;
  if (sheetTab === 'crew') b = `<div class="sheet">${head('crew')}<table><tbody>${cues().map(c => `<tr><td class="tm">${c.t}</td><td><b>${esc(name(c.x))}</b></td><td>${/招待|總召/.test(c.x.who) ? esc(c.x.who) : ''}</td></tr>`).join('')}</tbody></table>
    <h2>誰做什麼</h2><div class="roles">${ROLES.map(([r, w]) => `<div><b>${r}</b><p>${w}</p><label>請誰<input data-act="role" data-k="${r}" id="ro-${r}" value="${esc(S.roles[r] || '')}" placeholder="名字"></label></div>`).join('')}</div></div>
    ${live().some(x => x.secret) ? '<p class="fine np">驚喜的那一段，這裡只寫段落名稱。</p>' : ''}<div class="acts np">${canPrint ? '<button class="btn dark" data-act="print">列印</button>' : ''}</div>`;
  if (sheetTab === 'prep') { const it = itemList(), done = it.filter(i => S.checks[i.k]).length; b = `<div class="sheet"><div class="sh"><h1>${hw('t-prep', '要準備的')}</h1><p>${it.length} 樣，備好 ${done} 樣</p></div>${['新人', '飯店'].map(w => `<h2>${w === '新人' ? '你們自己帶' : '請飯店準備'}</h2><ul class="cks">${it.filter(i => i.w === w).map(i => `<li><label class="ckb"><input type="checkbox" data-act="chk" data-k="${esc(i.k)}"${S.checks[i.k] ? ' checked' : ''}><span>${esc(i.n)}${i.f.length ? `<small>${esc(i.f.join('、'))}</small>` : ''}</span></label></li>`).join('')}</ul>`).join('')}
    <form class="own np" data-act="item"><label for="itn">再加一樣</label><div><input id="itn" name="t" autocomplete="off"><button class="btn small">加進來</button></div></form><p class="fine">流程表拿掉哪一段，那一段的東西也會跟著拿掉。</p></div>`; }
  if (sheetTab === 'todo') { const u = undecided(), n = nosong(), au = autos(); b = `<div class="sheet"><div class="sh"><h1>${u.length + n.length + au.length ? hw('t-todo', '還差這些') : hw('t-done', '都決定了')}</h1><p>${u.length + n.length + au.length ? '一次決定一兩個就好。' : '可以把第一張交給主持人了。'}</p></div>
    ${u.length ? `<h2>要不要、怎麼做</h2><ul class="todo">${u.map(x => `<li><div><b>${esc(name(x))}</b><span>${esc(T((DEF[x.id] || {}).ask || '要不要放這一段？'))}</span>${x.note ? `<small>${esc(x.note)}</small>` : ''}</div><div class="seg"><button data-act="on" data-id="${x.id}" data-v="yes" aria-pressed="false">要</button><button data-act="on" data-id="${x.id}" data-v="no" aria-pressed="false">不要</button></div></li>`).join('')}</ul>` : ''}
    ${au.length ? `<h2>歌是先幫你放的</h2><ul class="todo">${au.map(x => `<li><div><b>${esc(name(x))}</b><span>${esc(x.songs[0].t)}${x.songs.length > 1 ? `，共 ${x.songs.length} 首` : ''}</span></div><div class="seg"><button data-act="keep" data-id="${x.id}">留著</button><a href="#song-${x.id}">去換</a></div></li>`).join('')}</ul>` : ''}
    ${n.length ? `<h2>還沒挑歌</h2><ul class="todo">${n.map(x => `<li><div><b>${esc(name(x))}</b><span>${snd(x) === 'loop' ? '一組輪播的歌' : '一首'}</span></div><a class="btn small" href="#${DEF[x.id] && (DEF[x.id].songs || []).length ? 'song-' + x.id : 'plan'}" ${DEF[x.id] && (DEF[x.id].songs || []).length ? '' : `data-open="${x.id}"`}>去挑</a></li>`).join('')}</ul>` : ''}</div>`; }
  const say = { av: '給主持人和音控。複製成文字，或印出來。', crew: '給招待。誰做什麼，把名字填上去。', prep: '要帶的東西照流程列好了，備好就打勾。', todo: '還差這些，按一下就決定。' }[sheetTab];
  return `${stepbar(3, say, ['#plan', '回去改流程表'])}<div class="wrap narrow out"><div class="tabs np" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-act="tab" data-v="${k}" aria-selected="${sheetTab === k}">${n}</button>`).join('')}</div>${b}
    <aside class="next np">${tape('inv-seat', '', '', -4)}<div><h2>當天排好了，<br>再來是誰會來</h2><p>電子喜帖會直接用你填過的日期、場地和入席時間。</p><a class="btn" href="${LINKS.invite}" target="_blank" rel="noopener">看電子喜帖</a></div></aside>
    <p class="np back"><a class="lk" href="#plan">回到流程表</a></p></div>`;
}

const route = () => { const h = location.hash.slice(1) || 'home'; return h.startsWith('song-') ? ['song', h.slice(5)] : [['home', 'all', ...INTRO, 'start', 'plan', 'ai', 'sheet'].includes(h) ? h : 'home']; };
function after(v) {
  $('#menu').open = false; if ($('#rs')) $('#rs').textContent = [undecided().length && `${undecided().length} 段還沒決定`, autos().length && `${autos().length} 段的歌還沒看過`].filter(Boolean).join('，') || '都排好了';
  const tool = { song: 'songs', start: 'flow', plan: 'flow', ai: 'flow', sheet: 'flow' }[v] || v; document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === tool));
  if (v !== 'home' && v !== 'all') document.body.style.setProperty('--bg', (PRODUCTS.find(p => p.id === tool) || { bg: YEL }).bg);
}
function render(keep) {
  const [v, id] = route(), y = scrollY, f = document.activeElement && document.activeElement.id, sx = $('.tabs') ? $('.tabs').scrollLeft : 0;
  const from = !!unflip; if (unflip) unflip();
  if (v === 'home' || v === 'all') { main.className = 'v-home'; scrollTo(0, keep ? y : 0); flipbook(v === 'all' && !keep); nav(); after(v); if (keep) scrollTo(0, y); flash = null; return; }
  const html = INTRO.includes(v) ? intro(v) : v === 'song' ? vSong(id) : v === 'start' ? vStart() : v === 'plan' ? vPlan() : v === 'ai' ? vAI() : vSheet();
  if (!html) return;
  if (v !== 'plan') memo.fresh = null;
  main.innerHTML = `<div class="book"><div class="wire"></div><div class="pap">${html}</div></div>`; main.className = 'v-' + v; nav(); after(v);
  if (keep) { scrollTo(0, y); if ($('.tabs')) $('.tabs').scrollLeft = sx; if (f && document.getElementById(f)) document.getElementById(f).focus({ preventScroll: true }); }
  else {
    scrollTo(0, 0); const at = memo.at && document.getElementById(memo.at); memo.at = null; if (at) scrollTo(0, at.getBoundingClientRect().top + scrollY - 70);
    const go = v === 'plan' && (flash || memo.jump); if (go) { const r = document.getElementById('r-' + go); if (r) { const top = r.getBoundingClientRect().top + scrollY - 140; if (top > innerHeight * .5) scrollTo(0, top); } memo.jump = null; }
    if (from) { const y1 = scrollY; requestAnimationFrame(() => requestAnimationFrame(() => { if (scrollY !== y1 && Math.abs(scrollY - y1) < 60) scrollTo(0, y1); })); }
  }
  flash = null;
}
addEventListener('hashchange', () => { if (route()[0] !== 'ai') memo.parsed = null; render(); });

function zoom(b) {
  const L = [...document.querySelectorAll('#main [data-act=zoom]')]; let d = $('#zm');
  if (!d) { d = document.createElement('dialog'); d.id = 'zm'; document.body.append(d); d.addEventListener('click', e => { const g = e.target.closest('[data-z]'); if (e.target === d || g && g.dataset.z === 'x') d.close(); else if (g) show(+g.dataset.z, g.nextElementSibling ? 0 : 1); }); d.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) show(d.i + s); }); }
  function show(i, f = 1) {
    const q = d.L; d.i = i = (i + q.length) % q.length; const li = q[i].closest('li'); d.setAttribute('aria-label', li.querySelector('b').textContent);
    d.innerHTML = `<div><img src="img/${q[i].dataset.v}.webp" width="600" height="750" alt="${li.querySelector('img').alt}"><b>${li.querySelector('b').innerHTML}</b><p>${li.querySelector('p').innerHTML}</p><nav><button data-z="${i - 1}">上一個</button><span>${i + 1}／${q.length}</span><button data-z="${i + 1}">下一個</button></nav><button class="zx" data-z="x">關閉</button></div>`;
    if (d.open) d.querySelectorAll('nav button')[f].focus();
  }
  d.L = L; show(L.indexOf(b)); d.showModal();
}
let sgAt = 0;
function stopGame() {
  const n = $('#sg'), t = $('#sgt');
  if (sgAt) { const s = (performance.now() - sgAt) / 1000, off = Math.abs(s - 5.2); sgAt = 0; n.textContent = s.toFixed(2); t.textContent = off < .05 ? '剛剛好！' : `差 ${off.toFixed(2)} 秒${off < .5 ? '，過關' : '，再一次'}`; return; }
  sgAt = performance.now(); t.textContent = '停在 5.20'; const me = sgAt;
  (function run() { if (sgAt !== me) return; if (!n.isConnected || performance.now() - me > 15000) { sgAt = 0; if (n.isConnected) { n.textContent = '0.00'; t.textContent = '按一下開始'; } return; } n.textContent = ((performance.now() - me) / 1000).toFixed(2); requestAnimationFrame(run); })();
}

const find = id => S && S.slots.find(x => x.id === id);
function pick(id, t, by, from) {
  const l = songsOf_(id).find(s => s[0] === t), song = { t, by: l ? l[1] : by || '', from: l ? l[4] || '' : from || '' };
  if (!S) { memo.pick = { id, song }; location.hash = 'start'; return; }
  const x = find(id); let had = x.songs.findIndex(q => q.t === t); snap();
  if (had > -1 && x.auto) had = -1; // 點先放的那首＝就用這首
  else if (had > -1) x.songs.splice(had, 1);
  else { if (snd(x) === 'loop' || snd(x) === 'same' || (DEF[id] || {}).multi) x.songs.push(song); else x.songs = [song]; }
  x.auto = false; if (had < 0) { x.quiet = false; if (x.on !== 'yes') x.on = 'yes'; }
  save(); render(true);
  toast(had > -1 ? `〈${t}〉拿掉了` : `〈${t}〉放進${name(x)}`, true, ['song', 'songs'].includes(route()[0]) ? ['#plan', '看流程表'] : null);
  if (had < 0) memo.jump = id;
}
const songsOf_ = id => (DEF[id] && DEF[id].songs) || [];
document.addEventListener('click', e => {
  const to = e.target.closest('[data-to]'); if (to) { e.preventDefault(); document.getElementById(to.dataset.to).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); return; }
  const at = e.target.closest('[data-at]'); if (at) memo.at = at.dataset.at;
  if (!e.target.closest('#menu')) $('#menu').open = false;
  const o = e.target.closest('[data-open]'); if (o) { openId = o.dataset.open; memo.jump = openId; return; }
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const { act, id, v, k, t } = b.dataset, x = find(id);
  if (act === 'pick') pick(id, t);
  else if (act === 'ans') { ans[k] = k === 'dress' ? +v : v; render(true); }
  else if (act === 'make') { if (S) snap(); S = build(ans, memo.pick); const p = memo.pick; memo.pick = null; memo.fresh = p ? { id: p.id, t: p.song.t } : null; openId = null; save(); location.hash = 'plan'; }
  else if (act === 'open') { const c = openId === id; openId = c ? null : id; render(true); if (!c) { const r = document.getElementById('r-' + id), top = r.getBoundingClientRect().top; if (top < 60 || top > innerHeight * .6) scrollTo({ top: scrollY + top - 70 }); } }
  else if (act === 'keep') { snap(); x.auto = false; save(); render(true); }
  else if (act === 'on') { snap(); x.on = v; if (v === 'yes') fill(x); if (v === 'no' && openId === id) openId = null; save(); render(true); if (v === 'no') toast(`${name(x)}拿掉了`, true); }
  else if (act === 'min') { snap(); const st = x.min >= 10 ? 5 : 1; x.min = Math.max(1, Math.min(240, v > 0 ? x.min + st : x.min - (x.min > 10 ? 5 : 1))); save(); render(true); }
  else if (act === 'secret') { x.secret = v; save(); render(true); }
  else if (act === 'mv') { snap(); const g = S.slots.filter(z => z.ph === x.ph && z.on !== 'no'), o2 = g[g.indexOf(x) + +v], a = S.slots.indexOf(x), c = S.slots.indexOf(o2); S.slots.splice(a, 1); S.slots.splice(c, 0, x); save(); render(true); }
  else if (act === 'add') { snap(); x.on = 'yes'; fill(x); openId = id; flash = id; save(); render(true); document.getElementById('r-' + id).scrollIntoView({ block: 'center' }); }
  else if (act === 'new') { snap(); const z = addSlot(b.dataset.n, find('toast').on !== 'no' ? 'toast' : 'open'); openId = z.id; flash = z.id; save(); render(true); document.getElementById('r-' + z.id).scrollIntoView({ block: 'center' }); }
  else if (act === 'undo') { if (undo) { S = JSON.parse(undo); undo = null; save(); $('#toast').hidden = true; render(true); } }
  else if (act === 'copyp') copy(prompt(), '複製好了，貼給你的 AI');
  else if (act === 'sample') { memo.paste = SAMPLE(); memo.parsed = null; render(true); }
  else if (act === 'parse') { memo.paste = $('#paste').value; memo.parsed = parse(memo.paste); render(true); const d = $('.df'); if (d) d.scrollIntoView({ block: 'nearest' }); }
  else if (act === 'apply') { const n = memo.parsed.out.map(diff).filter(Boolean).length; apply(memo.parsed.out); memo.parsed = null; memo.paste = ''; location.hash = 'plan'; toast(`改好了 ${n} 個地方`, true); }
  else if (act === 'tab') { sheetTab = v; render(true); }
  else if (act === 'copys') copy(sheetText(), '複製好了，可以貼到 LINE');
  else if (act === 'print') window.print();
  else if (act === 'who3') { $('#who3').src = `img/${v}.webp`; document.querySelectorAll('[data-act=who3]').forEach(z => z.setAttribute('aria-pressed', z === b)); }
  else if (act === 'zoom') zoom(b);
  else if (act === 'stop') stopGame();
  else if (act === 'htile') { b.classList.add('ok'); b.disabled = true; const n = document.querySelectorAll('#htl button:not(.ok)').length; $('#hm').textContent = n ? `還差 ${n} 塊，按按看` : '拼完了！'; }
  else if (act === 'kgo') { const N = flipbook.n, i = v === 'next' ? (flipbook.cur + 1) % N : v === 'all' ? N : +v, now = scrollY / flipbook.H(); // 跳到清單、從清單跳回來：隔一頁以上就直接到，不要把中間每一頁都翻過去
    scrollTo({ top: i * flipbook.H(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches || (Math.max(i, now) > N - .5 && Math.abs(i - now) > 1.2) ? 'instant' : 'smooth' }); }
  else if (act === 'pre') { ans[k] = k === 'dress' ? +v : v; location.hash = 'start'; }
  else if (act === 'tile') { b.classList.add('ok'); b.disabled = true; const all = document.querySelectorAll('.tl button'), n = document.querySelectorAll('.tl .ok').length; $('#mc').textContent = n === all.length ? '拼完了' : `拼好 ${n} 塊，還差 ${all.length - n} 塊`; }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-act]'); if (!f) return; e.preventDefault();
  if (f.dataset.act === 'notify') { toast('這是草稿，沒有送出'); return; }
  const i = f.querySelector('input'), t = i.value.trim().slice(0, 80); if (!t) { i.focus(); return; }
  if (f.dataset.act === 'own') pick(f.dataset.id, t);
  else if (f.dataset.act === 'newown') { snap(); const z = addSlot(t.slice(0, 30), find('toast').on !== 'no' ? 'toast' : 'open'); openId = z.id; flash = z.id; save(); render(true); document.getElementById('r-' + z.id).scrollIntoView({ block: 'center' }); }
  else if (f.dataset.act === 'item') { if (!S.items.includes(t)) S.items.push(t); save(); render(true); }
});
document.addEventListener('input', e => {
  const { act, id, k } = e.target.dataset, x = find(id), v = e.target.value;
  if (act === 'who') x.who = v.slice(0, 40); else if (act === 'note') x.note = v.slice(0, 300); else if (act === 'from') x.songs[k].from = v.slice(0, 40); else if (act === 'role') S.roles[k] = v.slice(0, 40); else if (e.target.id === 'paste') { memo.paste = v; return; } else return;
  save();
});
document.addEventListener('change', e => {
  const { act, id, k, f } = e.target.dataset;
  if (act === 'chk') { if (e.target.checked) S.checks[k] = 1; else delete S.checks[k]; save(); render(true); }
  else if (act === 'quiet') { find(id).quiet = e.target.checked; save(); render(true); }
  else if (f) { const v = e.target.value.trim(); memo.base = true; if (f === 'A' || f === 'B') S.call[f] = v.slice(0, 12) || nobody[f]; else if (f === 'seat') { if (toMin(v) !== null) S.seat = v; } else S[f] = v.slice(0, 60); save(); render(true); }
});
S = load(); render();
})();
