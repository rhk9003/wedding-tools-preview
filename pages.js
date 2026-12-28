const PRODUCTS = [
  { id: 'songs', n: '婚禮歌單', s: '歌單', free: 1, g: 'easy', use: ['開始挑歌', '#song-bride'] },
  { id: 'flow', n: '婚禮流程表', s: '流程表', free: 1, g: 'easy', use: ['開始排', '#start'] },
  { id: 'invite', n: '電子喜帖', s: '喜帖', free: 0, g: 'easy', soon: 1 },
  { id: 'game', n: '婚禮互動遊戲', s: '遊戲', free: 0, g: 'fun', soon: 1 },
  { id: 'card', n: '喜帖圖產生器', s: '喜帖圖', free: 1, g: 'fun', use: ['去做一張', 'https://rhk9003.github.io/weddingfourgodsoup-preview/invite/'] }
];
const GROUPS = { easy: '更簡單', fun: '更有趣' };
const SOUP = ['貓', '狗', '珍奶', '啤酒', '咖啡', '火鍋', '甜點', '麻將', '打電動', '登山', '露營', '潛水', '打球', '跑步', '出國玩', '騎車', '追劇', '看書', '彈吉他', '唱歌', '加班', '遠距離', '種植物', '睡到飽'];
const TILE = ['#b0232a', '#e9c5bd', '#c0352c', '#f4e4df', '#8c1820', '#d98a7f'];
const SIZE = { 'soup-24': [792, 528], 'card-2': [540, 960], 'card-3': [540, 960], 'inv-rsvp': [480, 1039], 'inv-seat': [480, 1039], 'inv-after': [480, 1039], 'night': [1400, 933], 'card-soup': [540, 960] };
const dim = f => SIZE[f] ? ` width="${SIZE[f][0]}" height="${SIZE[f][1]}"` : '';
const hw = t => `<span class="tx">${t.replace(/喜/g, '<em class="xi">喜</em>')}</span>`;
const XI = '<svg class="mk" aria-hidden="true"><use href="#xi"/></svg>';
const STEPS = [['挑歌', '看別人放什麼，喜歡就按「放這首」。'], ['排流程', '答三題就排好一份，再改成你們的。'], ['交給主持人', '交接單自動寫好，音控也看得懂。']];
const how = () => `<ol class="khow">${STEPS.map(([n, d], i) => `<li><i>${i + 1}</i><div><b>${n}</b><span>${d}</span></div></li>`).join('')}</ol>`;
const DEMO = LINKS.invite.replace('demo/', '');
const INVITE = [
  ['before', '寄出前', '不用從空白開始填。', null, [
    ['iv-ai', '跟 AI 聊著填', '它問你們怎麼認識，再寫成喜帖上那幾行。'], ['iv-list', '名單直接貼進來', 'Excel、LINE 記事本、手寫的都可以，缺的標黃色。'], ['iv-map', '桌位圖拍照就好', '飯店給的那張，換成手機上看得清楚的。'], ['iv-rel', '關係自己訂', '親戚、同學、桌球隊，賓客回覆時選一個。']]],
  ['open', '賓客打開', '不用下載 App，長輩也看得清楚。', ['看賓客的畫面', DEMO + 'demo/'], [
    ['iv-cover', '你們的照片和話', '照片、文字都能換，用不到的段落拿掉。'], ['iv-rsvp', '回覆會不會來', '幾位、吃不吃素、要不要兒童椅，一次填完。'], ['iv-info', '行事曆、導航', '時間和地址不用再抄一次。'], ['iv-more', '流程、交通', '幾點敬酒、車停哪裡、穿什麼，先說清楚。'], ['iv-big', '字可以放大', '長輩按一下，整頁的字都變大。'], ['iv-line', 'LINE 也能用', '用你們自己的帳號，打名字就回坐哪一桌。']]],
  ['seats', '排座位', '回覆自己進名單，座位先幫你們排一版。', ['看新人的後台', DEMO + 'fill/'], [
    ['iv-home', '進度一眼看完', '還有幾天、會到幾位、幾組還沒排。'], ['iv-late', '誰還沒回', '同學貼群組問，長輩打電話，問到按一下。'], ['iv-board', '一鍵先排好', '認識的坐一起，一家人不拆開。'], ['iv-pick', '換桌有建議', '他的同學坐哪幾桌、還剩幾位，直接列出來。'], ['iv-tag', '貼隱藏標籤', '誰別跟誰同桌，只有你們看得到。'], ['iv-hotel', '桌次表給飯店', '每桌幾位、幾份素食、幾張兒童椅，自動算好。']]],
  ['day', '婚禮當天', '接待桌一支手機就夠。', ['試報到一次', DEMO + 'checkin/'], [
    ['iv-seat', '打名字找座位', '坐哪一桌、怎麼走，一起告訴他。'], ['iv-desk', '掃一下就報到', '沒帶手機，打名字也可以。'], ['iv-wait', '誰還沒到', '一桌一桌看，晚到的再補。'], ['iv-gift', '記紅包、喜餅', '紅包自動編號，金額忙的時候先空著。']]],
  ['after', '婚禮後', '還是同一個連結。', null, [
    ['iv-thanks', '換成謝謝你來', '原本的喜帖留在下面。'], ['iv-book', '禮金簿整理好了', '誰包多少、喜餅給了沒，下載成一份。']]]
];
const INVN = INVITE.reduce((a, x) => a + x[4].length, 0);
const feat = list => `<ol class="ft n${list.length}">${list.map(([i, b, d]) => `<li><button data-act="zoom" data-v="${i}" aria-label="放大看：${b}"><img src="img/${i}.webp" width="600" height="750" alt="${b}的畫面"></button><b>${b}</b><p>${d}</p></li>`).join('')}</ol>`;
const PLAY = [['記順序', '燈一盞一盞亮，照順序按回去。'], ['接捧花', '花從上面掉下來，移動籃子接住。'], ['找人', '一群人裡面，誰舉手就點誰。'], ['木頭人', '按住往前走，他一回頭就放手。'], ['排字', '先記住一句話，再照順序排出來。']];
const INK = 'stroke="#1f1a1a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"', head6 = (x, y, c) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/><path d="M${x - 15} ${y + 30}q0-17 15-17t15 17" fill="${c}"/>`;
const fl = (x, y, c) => `<g><circle cx="${x - 7}" cy="${y}" r="7" fill="${c}"/><circle cx="${x + 7}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y - 7}" r="7" fill="${c}"/><circle cx="${x}" cy="${y + 7}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="4" fill="#fff"/></g>`;
const ART = [
  `${[['#efc6be', 38, 34], ['#fff', 88, 28], ['#efc6be', 138, 36], ['#fff', 62, 80], ['#efc6be', 114, 82]].map(([c, x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/>${c === '#fff' ? '' : `<text x="${x}" y="${y + 8}">${[1, 0, 2, 0, 3][i]}</text>`}`).join('')}`,
  `${fl(48, 22, '#efc6be')}${fl(92, 44, '#c0352c')}${fl(134, 20, '#efc6be')}<path d="M56 74h76l-11 34H67z" fill="#fff"/><path d="M60 84h68M64 96h60" fill="none"/><path d="M62 74q32-30 64 0" fill="none"/>`,
  `${head6(34, 34, '#fff')}${head6(78, 30, '#fff')}${head6(146, 32, '#fff')}${head6(54, 78, '#fff')}${head6(138, 78, '#fff')}${head6(98, 66, '#c0352c')}<path d="M112 90l9-38" fill="none"/>`,
  `<path d="M14 104h150" fill="none"/><path d="M36 88h52" stroke-dasharray="2 12" fill="none"/><circle cx="30" cy="48" r="11" fill="#c0352c"/><path d="M30 60v22l-12 20M30 82l14 20M30 68l18 6" fill="none"/><rect x="48" y="66" width="22" height="16" fill="#efc6be"/><circle cx="136" cy="36" r="15" fill="#efc6be"/><path d="M116 104q0-46 20-46t20 46z" fill="#fff"/><path d="M128 35h.1M139 35h.1" stroke-width="6"/><path d="M108 18l-8-7M104 32H93" fill="none"/>`,
  `${[['願', 22, 22, -6, '#fff'], ['我', 74, 14, 4, '#efc6be'], ['意', 126, 26, -3, '#fff']].map(([t, x, y, a, c]) => `<g transform="rotate(${a} ${x + 18} ${y + 18})"><rect x="${x - 2}" y="${y}" width="40" height="40" rx="5" fill="${c}"/><text x="${x + 18}" y="${y + 29}" style="font-size:26px">${t}</text></g>`).join('')}<path d="M30 92h36M76 92h36M122 92h36" fill="none"/>`
];
const tape = (src, alt, cls = '') => `<div class="tp ${cls}"><img src="img/${src}.webp" alt="${alt}"></div>`;
const PAGES = ({ S, T, esc, songRow, songsOf, paper, seg, ans }) => {
  const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const tag = p => `<span class="fee ${p.free ? 'fr' : 'pd'}">${p.free ? '免費' : '付費'}</span>`;
  const ext = u => /^http/.test(u) ? ' target="_blank" rel="noopener"' : '';
  const use = p => p.use ? `<a class="btn dark" href="${p.id === 'flow' && S ? '#plan' : p.use[1]}"${ext(p.use[1])}>${p.id === 'flow' && S ? '看我的流程表' : p.use[0]}</a>` : '';
  const crumb = p => `<p class="kick">${XI}<a href="#all">所有工具</a>${tag(p)}${p.soon ? '<small>還在準備</small>' : ''}</p>`;
  const head = (p, say) => `${crumb(p)}<h1>${hw(p.n)}</h1><p class="say" role="heading" aria-level="2">${say}</p>`;
  const next = list => `<section class="nxt"><div class="wrap"><h2>${hw('接著可以用')}</h2><ul>${list.map(([id, why]) => `<li><a href="#${id}"><b>${P[id].n}</b>${tag(P[id])}<span>${T(why)}</span></a></li>`).join('')}</ul></div></section>`;
  const notify = p => `<section class="ntf" id="ntf"><div class="wrap"><div><h2>${hw('先留婚期')}</h2><p>${p.n}還在做。<br>開放的時候先通知你，不用付錢，也不是下訂。</p></div>
    <form data-act="notify"><label>怎麼稱呼你<input id="nt-n" autocomplete="off"></label><label>婚期，還沒定可以空著<input type="date" id="nt-d" value="${S ? esc(S.date) : ''}"></label><label>大概幾桌<input id="nt-t" inputmode="numeric" autocomplete="off"></label><label>手機<input id="nt-p" inputmode="tel" autocomplete="off"></label><button class="btn dark wide">留下婚期</button><p class="fine">草稿，按了不會送出。</p></form></div></section>`;
  const tiles = (act, open) => Array.from({ length: 40 }, (_, i) => `<button data-act="${act}" style="--c:${TILE[(i * 7 + (i >> 3) * 5 + (i % 5 > 2 ? 2 : 0)) % 6]}" aria-label="翻開第 ${i + 1} 塊"${open.includes(i) ? ' class="ok" disabled' : ''}></button>`).join('');
  const OPEN = [0, 1, 6, 7, 8, 11, 14, 16, 23, 31, 32, 38, 39];

  return {
    home() {
      const full = (f, pos = '50% 50%') => `<div class="kfull"><img src="img/${f}.webp" alt="" style="object-position:${pos}"></div>`, pic = (f, alt, pos, c = '') => `<div class="kpic${c}"><img src="img/${f}.webp" alt="${alt}" style="object-position:${pos}"></div>`;
      const btn = h => h.replace(/>([^<>]+)<\/a>/g, '><span>$1</span></a>'), acts = h => `<div class="acts">${btn(h)}</div>`, kk = h => `<p class="kk">${XI}${h}</p>`;
      const kp = (p, body, say, top = '') => `<div class="kin">${top}${kk(`${tag(p)}<span class="hl">${GROUPS[p.g]}</span>${p.soon ? '<small>還在準備</small>' : ''}`)}<h2>${hw(p.n)}</h2><p class="kld">${say}</p>${body}${acts(`${use(p)}<a class="btn" href="#${p.id}">看介紹</a>`)}</div>`;
      const TOC = { songs: '門打開的時候，放哪一首？', flow: '答三題，整場先排好一份。', invite: '賓客線上回覆，座位也一起排好。', game: '賓客一起玩，拼出你們的照片。', card: '做一張圖傳 LINE，不能回覆。' };
      return [
        ['', `<button class="copen" data-act="kgo" data-v="next" aria-label="翻開"></button><div class="cvt">${XI}<span>喜事簿</span></div><div class="k0"><h1>讓${'<em class="xi">喜</em>'}事更簡單，<br>也更有趣</h1>${S ? '<a class="resume" href="#plan">接著排：<span id="rs"></span></a>' : '<p>挑好歌、排好流程，當天交給主持人。</p>'}</div>`, `<div class="kend" aria-hidden="true">${XI.repeat(35)}</div>`],
        ['', `<div class="kin">${pic('hands', '新人牽著手', '50% 19%')}${kk('喜事簿')}<h2>${hw('怎麼用')}</h2>${how()}<p class="ksm">電子喜帖、互動遊戲、喜帖圖，想用再加。</p>${acts(`<a class="btn dark" href="#${S ? 'plan' : 'song-bride'}">${S ? '接著排' : '從挑歌開始'}</a>${S ? '' : '<a class="btn" href="#start">先排流程</a>'}`)}</div>`, full('sing', '44% 50%')],
        ['', `<div class="kin">${kk('五樣，想用哪樣就用哪樣')}<nav class="toc" aria-label="目錄">${PRODUCTS.map((p, i) => `<button data-act="kgo" data-v="${i + 3}"><b>${p.n.replace('喜', '<em class="xi">喜</em>')}</b><span>${TOC[p.id]}</span><i>${tag(p)}</i></button>`).join('')}</nav></div>`, full('door', '52% 50%')],
        ['songs', kp(P.songs, `<ul class="kls"><li>Only For You<small>跟媽媽一起走進來</small></li><li>養我一輩子<small>兩個人在走道中間會合</small></li><li>嘻哈庄腳情<small>二進，拉酒嘴進場</small></li><li>我是如此相信<small>舉杯，從 1:28 副歌開始</small></li></ul>`, '門打開的時候，放哪一首？', pic('door', '宴會廳的門打開，新娘站在門口', '52% 31%', ' mbo')), full('walk', '46% 50%')],
        ['flow', kp(P.flow, `<ul class="ktb"><li><span>12:30</span><b>開場白</b><em>Best Friend</em></li><li><span>12:37</span><b>${T('{A}')}進場</b><em>陪你度過漫長歲月</em></li><li><span>12:39</span><b>${T('{B}')}進場</b><em>Only For You</em></li><li><span>12:52</span><b>舉杯</b><em>Count on Me</em></li><li><span>13:40</span><b>二進</b><span>還沒決定</span></li><li><span>13:50</span><b>活動</b><span>還沒決定</span></li><li><span>14:40</span><b>送客</b><em>永遠在身邊</em></li></ul>`, '答三題，整場先排好一份。'), `<div class="ktint"><img src="img/iv-board.webp" width="600" height="750" alt=""><img src="img/iv-desk.webp" width="600" height="750" alt=""></div>`],
        ['invite', kp(P.invite, `<div class="shots">${['iv-seat', 'iv-rsvp'].map((f, i) => `<img src="img/${f}.webp" width="600" height="750" alt="${['賓客找到第 8 桌', '賓客回覆會不會來'][i]}">`).join('')}</div><p class="ksm">從寄出前到婚禮後，${INVN} 件事都在裡面。</p>`, `賓客線上回覆，<br>座位也一起排好。`), full('stage', '60% 50%')],
        ['game', kp(P.game, `<div class="kmos"><img src="img/night.webp"${dim('night')} alt="新人在夜裡接吻，賓客圍著他們"><div class="tl" id="htl">${tiles('htile', OPEN)}</div></div><p class="ksm" id="hm" aria-live="polite">還差 ${40 - OPEN.length} 塊，按按看</p>`, '賓客一起玩，<br>拼出你們的照片。'), `<div class="ktint cd"><img src="img/card-2.webp"${dim('card-2')} alt=""><img src="img/card-3.webp"${dim('card-3')} alt=""></div>`],
        ['card', kp(P.card, `<div class="kcd"><img src="img/card-soup.webp"${dim('card-soup')} alt="四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯"><ul class="k4"><li>貓</li><li>珍奶</li><li>登山</li><li>麻將</li></ul></div>`, '做一張圖傳 LINE，不能回覆。<br>挑四樣，煮成一碗你們的湯。'), full('night', '42% 50%')],
        ['', `<div class="kin">${pic('sing', '新人在花拱門下對唱', '44% 40%')}${kk('喜事簿')}<h2>想要更多</h2><p class="kld">想唱自己的歌，找 <a href="${LINKS.gj}" target="_blank" rel="noopener">好約翰</a>。<br>找主持人、婚攝、新秘，<br>去 <a href="${LINKS.vendors}" target="_blank" rel="noopener">婚禮四神湯</a>。</p><div class="acts"><button class="btn dark" data-act="kgo" data-v="all"><span>看全部</span></button></div></div>`, '']
      ];
    },

    all() {
      const it = (p, say, pick) => `<section class="it" id="it-${p.id}"><div class="wrap"><div><h2>${hw(p.n)}</h2><p class="tg">${tag(p)}<span class="hl">${GROUPS[p.g]}</span>${p.soon ? '<small>還在準備</small>' : ''}</p><p class="sy">${say}</p><div class="acts">${use(p)}<a class="btn" href="#${p.id}">看介紹</a></div></div><div class="pk">${pick}</div></div></section>`;
      const q = (k, n, o) => `<p>${n}</p><div class="ch3">${o.map(([v, t]) => `<button data-act="pre" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
      return `<section class="lst" id="list" aria-label="全部工具"><div class="book"><div class="pap">
        <div class="wrap lh"><h2>${hw('全部攤開')}</h2><button class="lk" data-act="kgo" data-v="0">回去用翻的</button></div>
        <section class="lhow"><div class="wrap">${how()}</div></section>
        ${it(P.songs, '點一段，看別人那時候放什麼。', `<div class="chs">${SLOTS.filter(s => (s.songs || []).length).map(s => `<a href="#song-${s.id}">${T(s.n)}</a>`).join('')}</div>`)}
        ${it(P.flow, '答三題，整場先排好一份。', `<div class="qs">${q('meal', '午宴還是晚宴', [['lunch', '午宴'], ['dinner', '晚宴']])}${q('dress', '當天穿幾套', [[1, '一套'], [2, '兩套'], [3, '三套']])}${q('vow', '台上念誓詞、換戒指', [['yes', '要'], ['no', '不要'], ['maybe', '還沒想']])}</div>`)}
        ${it(P.invite, `賓客線上回覆，座位也一起排好。<br><span class="nw">${INVN} 件事都在同一個連結裡。</span>`, `<ol class="ph3">${[['inv-rsvp', '婚禮前', '回你會不會來'], ['inv-seat', '當天', '自己找到座位'], ['inv-after', '婚禮後', '換成一句謝謝']].map(([i, w, b]) => `<li><img src="img/${i}.webp"${dim(i)} alt=""><small>${w}</small><b>${b}</b></li>`).join('')}</ol><ul class="ivr">${INVITE.map(([id, n, , , l]) => `<li><a href="#invite" data-at="iv-${id}"><b>${n}</b><span>${l.map(x => `<i>${x[1]}</i>`).join('')}</span></a></li>`).join('')}</ul>`)}
        ${it(P.game, '賓客一起玩，拼出你們的照片。', `<div class="gset"><div class="gpic"><img src="img/night.webp"${dim('night')} alt="新人在夜裡接吻，賓客圍著他們"><div class="tl" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i${OPEN.includes(i) ? ' class="ok"' : ` style="--c:${TILE[(i * 7 + (i >> 3) * 5 + (i % 5 > 2 ? 2 : 0)) % 6]}"`}></i>`).join('')}</div></div><ol><li>掃碼，抽一個小遊戲</li><li>過關，拍一張照</li><li>拼完，一人帶走一張</li></ol></div><p class="g6"><b>六種玩法</b>${[...PLAY.map(x => x[0]), '停準'].map(x => `<span>${x}</span>`).join('')}</p>`)}
        ${it(P.card, '做一張圖傳 LINE，不能回覆。<br>挑四樣，煮成一碗你們的湯。', `<div class="cd"><img src="img/card-soup.webp"${dim('card-soup')} alt="四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯"><div><img class="s24" src="img/soup-24.webp"${dim('soup-24')} alt="24 種料：${SOUP.join('、')}"><p>24 種料，挑四樣。</p></div></div>`)}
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
        <div class="hpic">${tape('door', '宴會廳的門打開，新娘穿著紫色禮服站在門口')}</div>
      </section>
      <section class="day"><div class="wrap"><h2>${hw('從迎賓到送客')}</h2><p>點一段，看別人那時候放什麼。</p></div>
        <div class="strip" tabindex="0" aria-label="當天的時段，可以左右滑">${day.map(([id, t, n, im, d, so]) => `<a class="mo${im ? ' pic' : ''}" href="#song-${id}"><span class="tm">${t}</span>${im ? `<img src="img/${im}.webp" alt="">` : ''}${so ? `<span class="so">${so.map(esc).join('<br>')}</span>` : ''}<b>${n}</b><span class="ds">${T(d)}</span></a>`).join('')}</div>
      </section>
      <section class="hand sg"><div class="wrap">${tape('fl-song', '舉杯那一段，別人放過的歌')}
        <div class="ht"><h2>別人放過什麼，<br>照抄也可以</h2><ul class="plain"><li>點「聽」，先聽一下對不對味</li><li>從第幾秒開始放，也寫給你看</li><li>按「放這首」，就進你的流程表</li><li>自己想放的，打歌名就好</li></ul><a class="btn" href="#song-toast">看舉杯放什麼</a></div></div></section>
      <section class="all17"><div class="wrap"><h2>每一段都有得查</h2><div class="chs">${SLOTS.filter(s => (s.songs || []).length).map(s => `<a href="#song-${s.id}">${T(s.n)}</a>`).join('')}</div></div></section>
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
      <section class="hand sg"><div class="wrap">${tape('fl-edit', '點開二進那一段，可以改要不要、放什麼歌')}
        <div class="ht"><h2>每一段，<br>點開就能改</h2><ul class="plain"><li>這一段要不要，還沒想好就先空著</li><li>放哪一首、從第幾秒開始</li><li>改了幾分鐘，後面的時間自己跟著跑</li><li>往前移、往後移，或自己加一段</li><li>改錯了，按一下就回到上一步</li></ul></div></div></section>
      <section class="hand"><div class="wrap">
        <div class="hp">${paper()}</div>
        <div class="ht"><h2>排完，<br>這張直接交出去</h2><p>主持人和音控照著放就好。<br>複製成文字傳 LINE，或印出來。</p></div>
      </div></section>
      <section class="ivs"><div class="wrap"><h2>${hw('四張單子')}</h2><p class="lead">流程表排好，四張一起好。</p>${feat([['fl-av', '主持人、音控', '幾點、哪一段、放什麼、從哪裡開始。'], ['fl-crew', '招待', '幾點做什麼，誰負責。驚喜的那段不會寫出來。'], ['fl-prep', '要準備的', '照你們的流程列，備好就打勾。'], ['fl-todo', '還沒決定的', '剩哪幾件，按一下就決定。']])}</div></section>
      <section class="talk"><div class="wrap">
        <h2>不想自己排，<br>就用講的</h2>
        <div class="qa"><p class="q">二進想怎麼進場？</p><p class="a">還不知道，想要熱鬧一點</p><p class="q">先記成還沒決定。<br>下一段，敬酒要逐桌嗎？</p><p class="a">長輩桌就好</p></div>
        <p class="tn">複製一段話給你平常用的 AI，讓它一題一題問。問完貼回來，流程表就改好。</p>
        <a class="btn" href="#${S ? 'ai' : 'start'}">讓 AI 問我</a>
      </div></section>
      <section class="sur">${tape('walk', '新人走進宴會廳，賓客拿手機拍')}<div class="st2"><h2>要瞞著他的那一段，<br>別人看不到</h2><p>標成驚喜，招待那份只寫「二進」。<br>歌名只有主持人和音控知道。</p></div></section>
      ${next([['invite', '日期、場地、入席時間，喜帖直接拿去用'], ['songs', '還沒想到放什麼，先看別人放過的'], ['game', '「活動」那一段，可以換成全場一起玩']])}`;
    },

    game() {
      return `
      <section class="gh"><div class="wrap">
        <div>${head(P.game, '全場一起，<br>拼出你們的照片')}<p class="sub">有人已經過關了，換你。<br>按一塊，當作你也過了一關。</p></div>
        <div class="tp mos" style="width:100%"><img src="img/night.webp" alt="新人在夜裡接吻，賓客圍著他們"><div class="tl">${tiles('tile', OPEN)}</div></div>
        <p class="mc" id="mc" aria-live="polite">拼好 ${OPEN.length} 塊，還差 ${40 - OPEN.length} 塊</p>
      </div></section>
      <section class="st3"><div class="wrap"><h2>那天會這樣玩</h2><ol>
        <li><b>掃碼，抽一個小遊戲</b><p>一局 30 秒，不用下載 App。<br>時間到也算過關，長輩不會卡住。</p></li>
        <li><b>過關，拍一張照</b><p>照片變成大螢幕上的一塊。<br>近看是賓客，遠看是你們。</p></li>
        <li><b>拼完，一人帶走一張</b><p>圖上寫著他玩過的遊戲。</p></li></ol></div></section>
      <section class="six"><div class="wrap"><h2>${hw('六種玩法')}</h2><p class="lead">一局 30 秒，每個人抽到的不一樣。</p><ol>
        <li class="go6"><button data-act="stop"><span id="sg">0.00</span><small id="sgt">按一下開始</small></button><b>停準</b><p>數字一直跑，停在 5.20。這個現在就能玩。</p></li>
        ${PLAY.map(([n, d], i) => `<li><svg viewBox="0 0 176 116" ${INK} fill="none" aria-hidden="true">${ART[i]}</svg><b>${n}</b><p>${d}</p></li>`).join('')}</ol></div></section>
      <section class="take"><div class="wrap"><div><h2>每個人，<br>帶走一張自己的圖</h2><p>照片拼完才開放。<br>圖上有他拍的照片、他玩過的遊戲，<br>存起來發限動剛好。</p></div>
        <div class="tk2"><figure class="tkA"><img src="img/sing.webp" alt=""><figcaption>這張照片，<br>有一塊是我拼的<small>琴姨，接捧花</small></figcaption></figure><figure class="tkB"><b>一起拼出這張照片的人</b><ul>${[['記順序', '小黑'], ['接捧花', '琴姨'], ['找人', '阿瑋'], ['木頭人', 'Amy'], ['排字', '郭老師'], ['停準', '林國棟']].map(([a, z]) => `<li><span>${a}</span>${z}</li>`).join('')}</ul></figure></div></div></section>
      <section class="own2"><div class="wrap"><h2>遊戲從你們的故事來</h2><p>以前是遠距離，就請全場接力把那段路走完。<br>哪件事只有對方懂？哪些賓客參與過？告訴我們，做成遊戲。</p><p class="fine">現場要有大螢幕。主持人可以自己控制快慢，網路斷了也能往下走。</p></div></section>
      ${notify(P.game)}
      ${next([['flow', '「活動」那一段，先把時間留好'], ['invite', '賓客名單接得過去，不用再收一次']])}`;
    },

    invite() {
      const who = [['inv-t2', '林國棟', '打全名'], ['inv-t8', '小黑', '只打綽號'], ['inv-t12', '鄭羽軒', '打錯一個字']];
      return `
      <section class="ih"><div class="wrap">
        <div>${head(P.invite, '賓客線上回覆，<br>座位也一起排好')}<p class="sub">婚禮前，它是喜帖，賓客按一下就能回覆。<br>婚禮當天，打開同一個連結就找到座位。</p>
          <div class="acts"><a class="btn dark" href="${LINKS.invite}" target="_blank" rel="noopener">看賓客的畫面</a><a class="btn" href="#invite" data-to="ntf">留下婚期</a></div>
          <p class="wl">按一個名字，看他坐哪一桌</p><div class="who3">${who.map(([i, n, h], k) => `<button data-act="who3" data-v="${i}" aria-pressed="${k === 0}"><b>${n}</b><small>${h}</small></button>`).join('')}</div></div>
        <div class="tp one"><img id="who3" src="img/inv-t2.webp" alt="賓客看到自己的桌號和走法"></div>
      </div></section>
      <section class="ivt"><div class="wrap"><h2>${hw('同一個連結')}</h2><p class="lead">從寄出前到婚禮後，${INVN} 件事都在裡面。</p><ol>${INVITE.map(([id, n, , , l]) => `<li><a href="#invite" data-to="iv-${id}"><b>${n}</b><small>${l.length} 樣</small></a></li>`).join('')}</ol><p class="fine">下面都是示範裡真的畫面，點圖可以放大。</p></div></section>
      ${INVITE.map(([id, n, say, go, l]) => `<section class="ivs" id="iv-${id}"><div class="wrap"><h2>${hw(n)}</h2><p class="lead">${say}</p>${feat(l)}${go ? `<a class="btn" href="${go[1]}" target="_blank" rel="noopener">${go[0]}</a>` : ''}</div></section>`).join('')}
      ${notify(P.invite)}
      <section class="faq"><div class="wrap narrow"><h2>${hw('常被問的')}</h2>${[['費用怎麼算？', '還沒定，開放的時候一起公布。'], ['賓客要下載 App 嗎？', '不用。點開連結就是喜帖。'], ['一定要用 LINE 嗎？', '不用。連結用什麼傳都可以。'], ['LINE 要另外付錢嗎？', '不用，包在裡面。帳號是你們自己的，我們幫忙申請和設定。提醒發得多、超過 LINE 的免費則數時，多的部分由你們直接付給 LINE。'], ['賓客名單，別人看得到嗎？', '整份名單只有你們和接待桌的人看得到。賓客一次只查得到一筆。'], ['一定要照習俗來嗎？', '不用。喜餅給誰、紅包分不分男方女方、要不要記金額，都是你們自己選。不收禮金也可以整個關掉。'], ['當天臨時換桌怎麼辦？', '在後台把名字拖到別桌就好。已經查過的人重新打開，會看到「座位有更動」。'], ['現場沒訊號怎麼辦？', '可以先印一份報到表放在接待桌，照名字找得到，用筆勾也能報到。'], ['不想收回覆，可以關掉嗎？', '可以。回覆、流程、交通、穿什麼，每一段都能自己決定要不要放。']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
      ${next([['flow', '先免費排好當天，日期和場地之後直接帶過來'], ['card', '還不急著收回覆，先做一張圖傳給朋友']])}`;
    },

    card() {
      return `
      <section class="ch"><div class="wrap">
        <div>${head(P.card, '挑四樣，<br>煮一碗你們的湯')}<p class="sub">貓、珍奶、登山、麻將，挑四樣代表兩個人的料丟進碗裡。寫上名字和日期，存成一張圖，傳 LINE、發限動都可以，不能回覆。</p><div class="acts">${use(P.card)}</div><p class="fine">在婚禮四神湯的網站做，做完會存在你手機裡。</p></div>
        ${tape('card-soup', '四神湯款喜帖圖：請你來喝小蓮和阿茯的四神湯', 'one')}
      </div></section>
      <section class="s24s"><div class="wrap"><div><h2>${hw('挑四樣')}</h2><p class="lead">養貓的、愛露營的、遠距離的，都有一樣。</p><p>24 種料。想不到放什麼，按「隨便抽四樣」。</p></div><img src="img/soup-24.webp"${dim('soup-24')} alt="${SOUP.join('、')}"></div></section>
      <section class="st3"><div class="wrap"><h2>三步就做好</h2><ol><li><b>挑四樣</b><p>點哪樣，哪樣就掉進碗裡。</p></li><li><b>寫上你們的</b><p>兩個人的名字、日期、場地。</p></li><li><b>存成一張圖</b><p>限動的大小，傳 LINE 也清楚。</p></li></ol></div></section>
      <section class="bowls"><div class="wrap"><h2>料不一樣，湯就不一樣</h2><div>${[['card-2', '露營、狗、火鍋、追劇'], ['card-soup', '貓、珍奶、登山、麻將'], ['card-3', '出國玩、啤酒、潛水、唱歌']].map(([f, t]) => `<figure>${tape(f, '喜帖圖：' + t)}<figcaption>${t.split('、').map(x => `<span>${x}</span>`).join(' ')}</figcaption></figure>`).join('')}</div></div></section>
      ${next([['invite', '圖不能回覆。要知道誰會來，再用電子喜帖'], ['flow', '日期定了，順便把當天排一排']])}`;
    }
  };
};
