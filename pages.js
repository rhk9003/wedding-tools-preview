const PRODUCTS = [
  { id: 'songs', n: '每一段的歌', s: '歌', free: 1, g: 'easy', c: '#e42d3c', bg: '#ef5a7a', use: ['開始挑歌', '#song-bride'] },
  { id: 'flow', n: '當天流程表', s: '流程表', free: 1, g: 'easy', c: '#149696', bg: '#1ba6a0', use: ['開始排', '#start'] },
  { id: 'invite', n: '電子喜帖', s: '喜帖', free: 0, g: 'easy', c: '#2369d7', bg: '#2f6fe0', soon: 1 },
  { id: 'game', n: '全場遊戲', s: '遊戲', free: 0, g: 'fun', c: '#876ecd', bg: '#8a6fd1', soon: 1 },
  { id: 'card', n: '喜帖圖', s: '喜帖圖', free: 1, g: 'fun', c: '#f56e1e', bg: '#ff8a2b', use: ['去做一張', 'https://rhk9003.github.io/weddingfourgodsoup-preview/invite/'] }
];
const GROUPS = { easy: '更簡單', fun: '更有趣' };
const YEL = '#ffc400';
const SOUP = ['貓', '狗', '珍奶', '啤酒', '咖啡', '火鍋', '甜點', '麻將', '打電動', '登山', '露營', '潛水', '打球', '跑步', '出國玩', '騎車', '追劇', '看書', '彈吉他', '唱歌', '加班', '遠距離', '種植物', '睡到飽'];
const TILE = ['#ffbe14', '#149696', '#f57aa5', '#876ecd', '#f56e1e', '#2369d7'];
const SIZE = { 'w-t-all': [1000, 269], 'w-t-how': [900, 323], 'w-songs': [1200, 865], 'w-flow': [1200, 888], 'w-invite': [1067, 1090], 'w-game': [1126, 1109], 'w-card': [1200, 431], 'inv-rsvp': [480, 1039], 'inv-seat': [480, 1039], 'inv-after': [480, 1039], 'night': [1400, 933], 'card-soup': [540, 960] };
const dim = f => SIZE[f] ? ` width="${SIZE[f][0]}" height="${SIZE[f][1]}"` : '';
const hw = (k, alt) => `<img class="hw" src="img/w-${k}.webp"${dim('w-' + k)} alt="${alt}">`;
const STEPS = [['挑歌', '看別人放什麼，喜歡就按「放這首」。'], ['排流程', '答三題就排好一份，再改成你們的。'], ['交給主持人', '交接單自動寫好，音控也看得懂。']];
const how = () => `<ol class="khow">${STEPS.map(([n, d], i) => `<li><i>${i + 1}</i><div><b>${n}</b><span>${d}</span></div></li>`).join('')}</ol>`;
const tape = (src, alt, cls = '', r = -3) => `<div class="tp ${cls}" style="--r:${r}deg"><img src="img/${src}.webp" alt="${alt}"></div>`;
const PAGES = ({ S, T, esc, songRow, songsOf, paper, seg, ans }) => {
  const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const tag = p => `<span class="fee ${p.free ? 'fr' : 'pd'}">${p.free ? '免費' : '付費'}</span>`;
  const ext = u => /^http/.test(u) ? ' target="_blank" rel="noopener"' : '';
  const use = p => p.use ? `<a class="btn dark" href="${p.id === 'flow' && S ? '#plan' : p.use[1]}"${ext(p.use[1])}>${p.id === 'flow' && S ? '看我的流程表' : p.use[0]}</a>` : '';
  const crumb = p => `<p class="kick"><a href="#all">所有工具</a>${tag(p)}${p.soon ? '<small>還在準備</small>' : ''}</p>`;
  const head = (p, say) => `${crumb(p)}<h1>${hw(p.id, p.n)}</h1><p class="say" role="heading" aria-level="2">${say}</p>`;
  const next = list => `<section class="nxt"><div class="wrap"><h2>${hw('t-next', '接著可以用')}</h2><ul>${list.map(([id, why]) => `<li><a href="#${id}"><b>${P[id].n}</b>${tag(P[id])}<span>${T(why)}</span></a></li>`).join('')}</ul></div></section>`;
  const notify = p => `<section class="ntf" id="ntf"><div class="wrap"><div><h2>${hw('t-ntf', '先留婚期')}</h2><p>${p.n}還在做。<br>開放的時候先通知你，不用付錢，也不是下訂。</p></div>
    <form data-act="notify"><label>怎麼稱呼你<input id="nt-n" autocomplete="off"></label><label>婚期，還沒定可以空著<input type="date" id="nt-d" value="${S ? esc(S.date) : ''}"></label><label>大概幾桌<input id="nt-t" inputmode="numeric" autocomplete="off"></label><label>手機<input id="nt-p" inputmode="tel" autocomplete="off"></label><button class="btn dark wide">留下婚期</button><p class="fine">草稿，按了不會送出。</p></form></div></section>`;
  const tiles = (act, open) => Array.from({ length: 40 }, (_, i) => `<button data-act="${act}" style="--c:${TILE[(i * 7 + (i >> 3) * 5 + (i % 5 > 2 ? 2 : 0)) % 6]}" aria-label="翻開第 ${i + 1} 塊"${open.includes(i) ? ' class="ok" disabled' : ''}></button>`).join('');
  const OPEN = [0, 1, 6, 7, 8, 11, 14, 16, 23, 31, 32, 38, 39];

  return {
    home() {
      const kp = (p, body, say, btns = '') => [p.bg, p.id, `<div class="klay"><div><h2${/invite|game/.test(p.id) ? ' class="sq"' : ''}>${hw(p.id, p.n)}</h2><p>${tag(p)}　<span class="hl">${GROUPS[p.g]}</span><br>${say}</p><div class="acts">${use(p)}<a class="btn" href="#${p.id}">看介紹</a>${btns}</div></div>${body}</div>`];
      return [
        [YEL, '', `<div class="k0"><h1>${hw('main', '讓喜事更簡單，也更有趣')}</h1>${S ? '<a class="btn dark resume" href="#plan">接著排：<span id="rs"></span></a>' : '<p>挑好歌、排好流程，<br class="mb">當天交給主持人。</p>'}<img src="img/bride-st.webp" alt="穿紫色禮服、拿著麥克風的新娘"></div>`],
        [YEL, '', `<div class="klay khp"><div><h2 class="hwt">${hw('t-how', '怎麼用')}</h2><p class="kmore">電子喜帖、全場遊戲、喜帖圖，<br>想用再加。</p><div class="acts"><a class="btn dark" href="#${S ? 'plan' : 'song-bride'}">${S ? '接著排' : '從挑歌開始'}</a>${S ? '' : '<a class="btn" href="#start">先排流程</a>'}</div></div>${how()}</div>`],
        kp(P.songs, `<ul class="kls"><li style="--c:#e42d3c">Only For You<small>跟媽媽一起走進來</small></li><li style="--c:#149696">養我一輩子<small>兩個人在走道中間會合</small></li><li style="--c:#f56e1e">嘻哈庄腳情<small>二進，拉酒嘴進場</small></li><li style="--c:#2369d7">我是如此相信<small>舉杯，從 1:28 副歌開始</small></li></ul>`, '門打開的時候，放哪一首？'),
        kp(P.flow, `<ul class="ktb"><li><span>12:30</span><b>開場白</b><em>Best Friend</em></li><li><span>12:37</span><b>${T('{A}')}進場</b><em style="--c:#ffb3cf">陪你度過漫長歲月</em></li><li><span>12:39</span><b>${T('{B}')}進場</b><em style="--c:#a7e3c4">Only For You</em></li><li><span>12:52</span><b>舉杯</b><em>Count on Me</em></li><li><span>13:40</span><b>二進</b><span>還沒決定</span></li><li><span>13:50</span><b>活動</b><span>還沒決定</span></li><li><span>14:40</span><b>送客</b><em style="--c:#cfc0f5">永遠在身邊</em></li></ul>`, '答三題，整場先排好一份。'),
        kp(P.invite, tape('inv-t8', '賓客看到自己在第 8 桌', 'kph', 3), '打綽號，也找得到坐哪一桌。'),
        kp(P.game, `<div class="tp" style="--r:-2deg;width:100%"><img src="img/night.webp" alt="新人在夜裡接吻，賓客圍著他們"><div class="tl" id="htl">${tiles('htile', OPEN)}</div></div>`, `賓客一起玩，拼出你們的照片。<br><span id="hm" aria-live="polite">還差 ${40 - OPEN.length} 塊，按按看</span>`),
        kp(P.card, tape('card-soup', '四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯', 'kcd', 4), '貓、珍奶、登山、麻將，<br>挑四樣煮成一碗你們的湯。'),
        [YEL, '', `<div class="klay"><div><h2>${hw('logo', '喜事簿')}</h2><p>想唱自己的歌，找 <a href="${LINKS.gj}" target="_blank" rel="noopener">好約翰</a>。<br>找主持人、婚攝、新秘，<br>去 <a href="${LINKS.vendors}" target="_blank" rel="noopener">婚禮四神湯</a>。</p><div class="acts"><button class="btn dark" data-act="kgo" data-v="all">看全部</button></div></div><img style="width:78%;margin:auto" src="img/duo-st.webp" alt="一起唱歌的新人"></div>`]
      ];
    },

    all() {
      const it = (p, say, pick) => `<section class="it" id="it-${p.id}"><div class="wrap"><div><h2>${hw(p.id, p.n)}</h2><p class="tg">${tag(p)}<span class="hl">${GROUPS[p.g]}</span>${p.soon ? '<small>還在準備</small>' : ''}</p><p class="sy">${say}</p><div class="acts">${use(p)}<a class="btn" href="#${p.id}">看介紹</a></div></div><div class="pk">${pick}</div></div></section>`;
      const q = (k, n, o) => `<p>${n}</p><div class="ch3">${o.map(([v, t]) => `<button data-act="pre" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
      return `<section class="lst" id="list" aria-label="全部工具"><div class="book"><div class="wire"></div><div class="pap">
        <div class="wrap lh"><h2>${hw('t-all', '全部攤開')}</h2><button class="lk" data-act="kgo" data-v="0">回去用翻的</button></div>
        <section class="lhow"><div class="wrap">${how()}</div></section>
        ${it(P.songs, '點一段，看別人那時候放什麼。', `<div class="chs">${SLOTS.filter(s => (s.songs || []).length).map(s => `<a href="#song-${s.id}">${T(s.n)}</a>`).join('')}</div>`)}
        ${it(P.flow, '答三題，整場先排好一份。', `<div class="qs">${q('meal', '午宴還是晚宴', [['lunch', '午宴'], ['dinner', '晚宴']])}${q('dress', '當天穿幾套', [[1, '一套'], [2, '兩套'], [3, '三套']])}${q('vow', '台上念誓詞、換戒指', [['yes', '要'], ['no', '不要'], ['maybe', '還沒想']])}</div>`)}
        ${it(P.invite, '同一個連結，從婚禮前用到婚禮後。', `<ol class="ph3">${[['inv-rsvp', '婚禮前', '回你會不會來'], ['inv-seat', '當天', '自己找到座位'], ['inv-after', '婚禮後', '換成一句謝謝']].map(([i, w, b]) => `<li><img src="img/${i}.webp"${dim(i)} alt=""><small>${w}</small><b>${b}</b></li>`).join('')}</ol>`)}
        ${it(P.game, '賓客一起玩，拼出你們的照片。', `<div class="gset"><div class="gpic"><img src="img/night.webp"${dim('night')} alt="新人在夜裡接吻，賓客圍著他們"><div class="tl" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i${OPEN.includes(i) ? ' class="ok"' : ` style="--c:${TILE[(i * 7 + (i >> 3) * 5 + (i % 5 > 2 ? 2 : 0)) % 6]}"`}></i>`).join('')}</div></div><ol><li>掃碼，抽一個小遊戲</li><li>過關，拍一張照</li><li>拼完，一人帶走一張</li></ol></div>`)}
        ${it(P.card, '挑四樣，煮成一碗你們的湯。', `<div class="cd"><img src="img/card-soup.webp"${dim('card-soup')} alt="四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯"><p>${SOUP.map(x => `<span>${x}</span>`).join('')}</p></div>`)}
        <section class="wrap lend"><p>想唱自己的歌，找 <a href="${LINKS.gj}" target="_blank" rel="noopener">好約翰</a>。<br>找主持人、婚攝、新秘，<span class="nw">去 <a href="${LINKS.vendors}" target="_blank" rel="noopener">婚禮四神湯</a>。</span></p></section>
      </div></div></section>`;
    },

    songs() {
      const day = [['welcome', '11:30', '迎賓', '', '簽到、入座，一組音樂輪播', ['A Thousand Years', 'Camera', 'Off My Face', 'Symphony']], ['hand', '12:30', '第一次進場', 'stage', '主婚人、{A}、{B}，一人開一次門'], ['serve', '12:55', '開席', '', '開始上菜，新人去換第二套', ['韓系婚禮純音樂', '音量放低，不蓋過聊天']], ['second', '13:40', '二進', 'walk', '換好衣服，再走進來一次'], ['game', '13:50', '活動、敬酒', '', '玩遊戲，再一桌一桌敬', ['Dynamite', 'Treasure', '金光閃閃', 'Shake It Off']], ['leave', '14:40', '送客', 'night', '拍照、發喜糖']];
      return `
      <section class="hero"><div>${head(P.songs, '門打開的時候，放哪一首歌？')}
          <p class="sub">這四場婚禮，${T('{B}')}進場放了這些。</p>
          <ul class="songs">${songsOf('bride').map(s => songRow('bride', s)).join('')}</ul>
          <a class="more" href="#song-bride">我有自己想放的歌</a></div>
        <div class="hpic">${tape('door', '宴會廳的門打開，新娘穿著紫色禮服站在門口', '', 2)}</div>
      </section>
      <section class="day"><div class="wrap"><h2>${hw('t-day', '從迎賓到送客')}</h2><p>點一段，看別人那時候放什麼。</p></div>
        <div class="strip" tabindex="0" aria-label="當天的時段，可以左右滑">${day.map(([id, t, n, im, d, so]) => `<a class="mo${im ? ' pic' : ''}" href="#song-${id}"><span class="tm">${t}</span>${im ? `<img src="img/${im}.webp" alt="">` : ''}${so ? `<span class="so">${so.map(esc).join('<br>')}</span>` : ''}<b>${n}</b><span class="ds">${T(d)}</span></a>`).join('')}</div>
      </section>
      ${next([['flow', '挑好的歌會直接放進流程表，不用再抄一次'], ['invite', '歌排好了，再來收賓客的回覆']])}`;
    },

    flow() {
      return `
      <section class="fh"><div class="wrap">
        <div>${head(P.flow, '婚宴那三四個小時，<br>先幫你排好一份')}<p class="sub">幾點、做什麼、放什麼歌、誰負責。<br>你只要改，不用從空白開始。</p></div>
        <div class="fq">${S ? `<p class="lead">你已經有一份了。</p><a class="btn dark wide" href="#plan">接著排</a><p class="fine"><a href="#start">重新答三題</a></p>` : `
          <h3>午宴還是晚宴</h3>${seg('meal', [['lunch', '午宴'], ['dinner', '晚宴']])}<h3>當天穿幾套</h3>${seg('dress', [[1, '一套'], [2, '兩套'], [3, '三套']])}<h3>要不要在台上念誓詞、換戒指</h3>${seg('vow', [['yes', '要'], ['no', '不要'], ['maybe', '還沒想']])}
          <button class="btn dark wide" data-act="make" ${ans.meal && ans.dress && ans.vow ? '' : 'disabled'}>排給我看</button>`}</div>
      </div></section>
      <section class="hand"><div class="wrap">
        <div class="hp">${paper()}</div>
        <div class="ht"><h2>排完，<br>這張直接交出去</h2><p>主持人和音控照著放就好。</p><ul class="plain"><li>招待那一份：幾點做什麼、誰負責</li><li>要準備的東西，照流程自動列</li><li>還沒決定的，另外列一張</li></ul></div>
      </div></section>
      <section class="talk"><div class="wrap">
        <h2>不想自己排，<br>就用講的</h2>
        <div class="qa"><p class="q">二進想怎麼進場？</p><p class="a">還不知道，想要熱鬧一點</p><p class="q">先記成還沒決定。<br>下一段，敬酒要逐桌嗎？</p><p class="a">長輩桌就好</p></div>
        <p class="tn">複製一段話給你平常用的 AI，讓它一題一題問。問完貼回來，流程表就改好。</p>
        <a class="btn" href="#${S ? 'ai' : 'start'}">讓 AI 問我</a>
      </div></section>
      <section class="sur">${tape('walk', '新人走進宴會廳，賓客拿手機拍', '', -2)}<div class="st2"><h2>要瞞著他的那一段，<br>別人看不到</h2><p>標成驚喜，招待那份只寫「二進」。<br>歌名只有主持人和音控知道。</p></div></section>
      ${next([['invite', '日期、場地、入席時間，喜帖直接拿去用'], ['songs', '還沒想到放什麼，先看別人放過的'], ['game', '「活動」那一段，可以換成全場一起玩']])}`;
    },

    game() {
      return `
      <section class="gh"><div class="wrap">
        <div>${head(P.game, '全場一起，<br>拼出你們的照片')}<p class="sub">有人已經過關了，換你。<br>按一塊，當作你也過了一關。</p></div>
        <div class="tp mos" style="--r:-2deg;width:100%"><img src="img/night.webp" alt="新人在夜裡接吻，賓客圍著他們"><div class="tl">${tiles('tile', OPEN)}</div></div>
        <p class="mc" id="mc" aria-live="polite">拼好 ${OPEN.length} 塊，還差 ${40 - OPEN.length} 塊</p>
      </div></section>
      <section class="st3"><div class="wrap"><h2>那天會這樣玩</h2><ol>
        <li><b>掃碼，抽一個小遊戲</b><p>一局 30 秒，不用下載 App。<br>時間到也算過關，長輩不會卡住。</p></li>
        <li><b>過關，拍一張照</b><p>照片變成大螢幕上的一塊。<br>近看是賓客，遠看是你們。</p></li>
        <li><b>拼完，一人帶走一張</b><p>圖上寫著他玩過的遊戲。</p></li></ol></div></section>
      <section class="own2"><div class="wrap"><h2>遊戲從你們的故事來</h2><p>以前是遠距離，就請全場接力把那段路走完。<br>哪件事只有對方懂？哪些賓客參與過？告訴我們，做成遊戲。</p><p class="fine">現場要有大螢幕。主持人可以自己控制快慢，網路斷了也能往下走。</p></div></section>
      ${notify(P.game)}
      ${next([['flow', '「活動」那一段，先把時間留好'], ['invite', '賓客名單接得過去，不用再收一次']])}`;
    },

    invite() {
      const who = [['inv-t2', '林國棟', '打全名'], ['inv-t8', '小黑', '只打綽號'], ['inv-t12', '鄭羽軒', '打錯一個字']];
      const st = [['inv-rsvp', '回覆出席的畫面', '婚禮前', '回你會不會來', '幾位、吃不吃素、要不要兒童椅，一次填完。<br>誰還沒回，你們看得到。'], ['inv-seat', '找到第 8 桌的畫面', '當天', '自己找到座位', '打名字就看到坐哪一桌、怎麼走。<br>接待桌掃一下就報到。'], ['inv-after', '婚禮後換成謝謝你來', '婚禮後', '換成一句謝謝', '封面換成「謝謝你來」。<br>原本的喜帖留在下面。']];
      return `
      <section class="ih"><div class="wrap">
        <div>${head(P.invite, '誰會來、坐哪一桌，<br>一個連結就知道')}<p class="sub">婚禮前，它是喜帖，賓客按一下就能回覆。<br>婚禮當天，打開同一個連結就找到座位。</p>
          <div class="acts"><a class="btn dark" href="${LINKS.invite}" target="_blank" rel="noopener">看賓客的畫面</a><a class="btn" href="#invite" data-to="ntf">留下婚期</a></div>
          <p class="wl">按一個名字，看他坐哪一桌</p><div class="who3">${who.map(([i, n, h], k) => `<button data-act="who3" data-v="${i}" aria-pressed="${k === 0}"><b>${n}</b><small>${h}</small></button>`).join('')}</div></div>
        <div class="tp one" style="--r:3deg"><img id="who3" src="img/inv-t2.webp" alt="賓客看到自己的桌號和走法"></div>
      </div></section>
      <section class="same"><div class="wrap"><h2>${hw('t-same', '同一個連結')}</h2><ol>${st.map(([i, a, w, b, d], k) => `<li>${tape(i, a, '', [-3, 2, -2][k])}<div><small>${w}</small><b>${b}</b><p>${d}</p></div></li>`).join('')}</ol></div></section>
      <section class="seat"><div class="wrap"><div><h2>座位先幫你們<br>排一版</h2><p>賓客回覆時會選他是你們的誰。<br>按一下，認識的坐一起，一家人不拆開。</p><p>有人不想坐同一桌，先標起來，排的時候會避開。這個標記只有你們看得到。</p></div>${tape('inv-board', '排座位的畫面：每一桌坐了誰、還有幾個位子', '', 2)}</div></section>
      ${notify(P.invite)}
      <section class="faq"><div class="wrap narrow"><h2>${hw('t-faq', '常被問的')}</h2>${[['費用怎麼算？', '還沒定，開放的時候一起公布。'], ['賓客要下載 App 嗎？', '不用。點開連結就是喜帖。'], ['一定要用 LINE 嗎？', '不用。連結用什麼傳都可以。'], ['賓客名單，別人看得到嗎？', '整份名單只有你們和接待桌的人看得到。賓客一次只查得到一筆。'], ['紅包和喜餅也能記嗎？', '可以，接待桌收到時順手記。要不要記金額、分不分男方女方，你們自己選。']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
      ${next([['flow', '先免費排好當天，日期和場地之後直接帶過來'], ['card', '還不急著收回覆，先做一張圖傳給朋友']])}`;
    },

    card() {
      return `
      <section class="ch"><div class="wrap">
        <div>${head(P.card, '挑四樣，<br>煮一碗你們的湯')}<p class="sub">貓、珍奶、登山、麻將，挑四樣代表兩個人的料丟進碗裡。寫上名字和日期，存成一張圖，傳 LINE、發限動都可以。</p><div class="acts">${use(P.card)}</div><p class="fine">在婚禮四神湯的網站做，做完會存在你手機裡。</p></div>
        ${tape('card-soup', '四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯', 'one', 4)}
      </div></section>
      ${next([['invite', '圖不能回覆。要知道誰會來，再用電子喜帖'], ['flow', '日期定了，順便把當天排一排']])}`;
    }
  };
};
