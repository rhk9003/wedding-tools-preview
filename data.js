const PHASES = [
  ['pre', '開場前'], ['one', '第一次進場'], ['meal', '開席'], ['two', '第二次進場'], ['party', '一起玩、敬酒'], ['three', '第三次進場'], ['bye', '送客']
];
const SLOTS = [
  { id: 'rehearse', ph: 'pre', n: '彩排', min: 30, snd: 'none', who: '主持人', what: '新人和主婚人走一次位置，順便試音樂。', on: () => 'yes', items: [['新人', '所有歌和影片的檔案，另外存一份隨身碟']] },
  { id: 'welcome', auto: ['A Thousand Years', 'Beautiful in White', 'Off My Face'], ph: 'pre', n: '迎賓', min: 60, snd: 'loop', who: '招待', what: '賓客簽到、入座。放婚紗照，配一組音樂。', on: () => 'yes',
    items: [['新人', '簽名簿或簽名軸'], ['新人', '禮金簿、計算機'], ['新人', '相片本'], ['飯店', '收禮桌、相片桌']],
    songs: [['A Thousand Years', 'Christina Perri', ''], ['Beautiful in White', 'Shane Filan', ''], ['Love Me Like You Do', 'Ellie Goulding', ''], ['Camera', 'Ed Sheeran', ''], ['Off My Face', 'Justin Bieber', ''], ['Lucky Me (The Proposal)', 'Jake Miller', ''], ['Symphony', 'Clean Bandit', ''], ['Special Delivery', 'Meghan Trainor, MAX', '']],
    tip: '也有一場請朋友現場拉小提琴和大提琴。' },

  { id: 'open', auto: ['Best Friend'], ph: 'one', n: '開場白', min: 3, snd: 'one', who: '主持人', what: '主持人上台，介紹雙方主婚人。', on: () => 'yes',
    songs: [['Best Friend', '', ''], ['Blessings', '', '']], tip: '有一場這一段不放音樂。' },
  { id: 'film1', ph: 'one', n: '開場影片', min: 2, snd: 'video', who: '音控', what: '一到兩分鐘，播完直接接進場。', ask: '有沒有開場影片？', on: () => 'yes', items: [['新人', '開場影片']] },
  { id: 'parents', auto: ['From This Day On'], ph: 'one', n: '主婚人進場', min: 2, snd: 'one', who: '主持人', what: '一方的爸媽先走進來。', on: () => 'yes',
    songs: [['From This Day On', '', ''], ['Beautiful in White', 'Shane Filan', ''], ['婚禮進行曲', '周杰倫', '', '跟{A}進場同一首']] },
  { id: 'groom', auto: ['陪你度過漫長歲月'], ph: 'one', n: '{A}進場', min: 2, snd: 'one', who: '主持人', what: '{A}拿著捧花走進來，在走道中間等。', on: () => 'yes', items: [['新人', '捧花']],
    songs: [['The Reasons of My Smiles', '', ''], ['Marry Your Daughter', '', ''], ['陪你度過漫長歲月', '', ''], ['婚禮進行曲', '周杰倫', '']] },
  { id: 'bride', auto: ['Only For You'], ph: 'one', n: '{B}進場', min: 3, snd: 'one', who: '主持人', what: '門打開，{B}走進來。', on: () => 'yes', img: 'door',
    songs: [['Only For You', '', '', '跟媽媽一起走'], ['Your Smile Is My Safe Place', '', '', '走到一半，念卡片謝謝媽媽'], ['養我一輩子', '', '', '兩個人在走道中間會合'], ['Shine Brighter', '', '', '跟爸爸一起走']] },
  { id: 'hand', auto: ['From This Moment On'], ph: 'one', n: '交手、上台', min: 3, snd: 'one', who: '主持人', what: '家長把{B}的手交給{A}，兩個人一起走上台。', on: () => 'yes', img: 'hands',
    songs: [['From This Moment On', '', '', '交手'], ['Can I Have This Dance', '', '', '走上台'], ['Only For You', '', '', '跟進場同一首，不換歌'], ['Shine Brighter', '', '', '跟進場同一首，不換歌']] },
  { id: 'vow', auto: ['Canon in Love（伴奏）'], ph: 'one', n: '交換誓詞', min: 4, snd: 'one', who: '主持人', what: '兩個人輪流念，音樂小聲墊底。', ask: '要不要念誓詞？', on: s => s.vow, items: [['新人', '誓詞卡兩張']],
    songs: [['Beautiful in White × Canon in D', '', ''], ['Canon in Love（伴奏）', '', '']] },
  { id: 'ring', auto: ['I Do'], ph: 'one', n: '交換戒指', min: 3, snd: 'one', who: '主持人', what: '', ask: '要不要在台上交換戒指？', on: s => s.vow, items: [['新人', '戒指和戒盒']],
    songs: [['Beauty and the Beast（純音樂）', '', ''], ['Falling Slowly for You', '', ''], ['I Do', '周杰倫', '', '', '0:56 副歌']] },
  { id: 'champagne', auto: ['Close to You'], ph: 'one', n: '倒香檳', min: 2, snd: 'one', who: '飯店', what: '倒數，一起把香檳倒進香檳塔。', on: () => 'no', items: [['飯店', '香檳塔']],
    songs: [['Close to You', '', ''], ['Really Like You', 'Gyubin', '']] },
  { id: 'speech', auto: ['To My You'], ph: 'one', n: '貴賓致詞', min: 4, snd: 'one', who: '主持人', what: '音樂小聲墊底。', on: () => 'no', items: [['飯店', '致詞用的麥克風']], songs: [['To My You', '', '']] },
  { id: 'toast', auto: ['Count on Me'], ph: 'one', n: '舉杯', min: 3, snd: 'one', who: '主持人', what: '雙方主婚人上台，跟新人一起敬大家。', on: () => 'yes', items: [['飯店', '台上舉杯用的酒杯，連主婚人一起算']],
    songs: [['Count on Me', '', ''], ['christmas tree', '', ''], ['初戀', '', ''], ['我是如此相信', '周杰倫', '', '', '1:28 副歌']] },
  { id: 'split', auto: ['陪我長大'], ph: 'one', n: '捧花分給兩位媽媽', min: 2, snd: 'one', who: '主持人', what: '把捧花分成兩束，送給雙方媽媽。', on: () => 'no', songs: [['陪我長大', '', '']] },

  { id: 'serve', auto: ['韓系婚禮純音樂 20 首'], ph: 'meal', n: '開席', min: 10, snd: 'loop', who: '飯店', what: '開始上菜。音樂放低，不要蓋過聊天。', on: () => 'yes',
    songs: [['韓系婚禮純音樂 20 首', '', '', '約 73 分鐘，一直循環', '', 1]] },
  { id: 'change1', ph: 'meal', n: '換第二套', min: 30, snd: 'same', who: '新秘', what: '新人去換裝，賓客看婚紗影片。', on: s => s.dress > 1 ? 'yes' : 'no', items: [['新人', '第二套禮服、鞋子和飾品'], ['新人', '婚紗影片或照片輪播']] },

  { id: 'film2', ph: 'two', n: '成長影片', min: 5, snd: 'video', who: '音控', what: '播完，門就打開。', ask: '有沒有成長影片或交往影片？', on: s => s.dress > 1 ? 'maybe' : 'no', items: [['新人', '成長影片']] },
  { id: 'second', ph: 'two', n: '二進', min: 10, snd: 'one', who: '主持人', what: '換好第二套，再進場一次。', ask: '二進想怎麼進場？', on: s => s.dress > 1 ? 'maybe' : 'no', img: 'sing', gj: 1,
    songs: [['嘻哈庄腳情', '', '', '拉酒嘴進場，邊走邊敬'], ['Sugar', '', ''], ['Zoo', 'Shakira', '', '捧大酒杯，讓賓客挖湯圓']], tip: '有兩場是{B}唱歌走進來，{A}事前不知道。' },
  { id: 'friend', ph: 'two', n: '朋友致詞', min: 5, snd: 'one', who: '主持人', what: '', on: () => 'no', items: [['飯店', '致詞用的麥克風']] },

  { id: 'game', ph: 'party', n: '活動', min: 25, snd: 'one', multi: 1, who: '主持人', what: '玩遊戲、抽獎、送花。', ask: '想玩什麼？', on: () => 'maybe', items: [['新人', '遊戲的獎品']], game: 1,
    songs: [['Loving You Tonight', '', '', '手機問答'], ['Dynamite', '', '', '手機問答'], ['Treasure', '', '', '手機問答'], ['Beauty Up My Life', '', '', '手機問答'], ['Sunshine Girl', '', '', '抽籤送花束'], ['Chapter You', '', '', '抽花椰菜'], ['Shake It Off', '', '', '抽獎'], ['金光閃閃', '', '', '喝酒比賽'], ['SaWaDiKa', '', '', '傳飲料']], tip: '這四場都有手機問答，問的是新人的事。' },
  { id: 'rounds', ph: 'party', n: '敬酒', min: 25, snd: 'same', who: '總招待', what: '一桌一桌敬。也可以只敬長輩那幾桌。', ask: '要逐桌敬，還是只敬長輩桌？', on: () => 'yes', items: [['飯店', '敬酒用的酒杯和飲料']] },
  { id: 'change2', ph: 'party', n: '換第三套', min: 25, snd: 'same', who: '新秘', what: '也可以同一套換造型，5 分鐘就好。', on: s => s.dress > 2 ? 'yes' : 'no', items: [['新人', '第三套禮服、鞋子和飾品']] },

  { id: 'third', auto: ['幸福剛剛好'], ph: 'three', n: '三進、謝謝大家', min: 8, snd: 'one', who: '主持人', what: '兩個人上台說謝謝，一起鞠躬。', ask: '要不要再進場一次？', on: s => s.dress > 2 ? 'maybe' : 'no', songs: [['幸福剛剛好', '', ''], ['Happy Moment', '', '', '退場']] },

  { id: 'leave', auto: ['永遠在身邊', 'This Love', 'Flashlight'], ph: 'bye', n: '送客', min: 30, snd: 'loop', who: '招待', what: '在門口跟大家拍照、發喜糖。', on: () => 'yes', img: 'night', items: [['新人', '喜糖'], ['飯店', '送客籃']],
    songs: [['永遠在身邊', '', ''], ['This Love', 'Taylor Swift', ''], ['Flashlight', 'Jessie J', ''], ['24/7, 365', 'Elijah Woods', ''], ['MOONLIGHT SUNRISE', 'TWICE', ''], ['Daydream', 'Jake Luke', ''], ['Hold Me Closer', 'Elton John, Britney Spears', '']] }
];
const SND = { one: '一首', loop: '輪播', video: '影片的聲音', none: '不放音樂', same: '接著放開席那一組' };
const BASE_ITEMS = [['新人', '便服、平底鞋'], ['新人', '胸花'], ['新人', '工作人員的便當，先數有幾位']];
const ROLES = [
  ['總招待', '請主桌長輩入席，跟飯店確認桌數、酒水、素食和開席時間'],
  ['流程招待', '開場前 5 分鐘集合要進場的人，確認禮物和道具到了'],
  ['收禮', '男女雙方各兩位，點收、登記禮金簿'],
  ['發喜餅', '一到兩位']
];
const EXTRA = ['拜別', '證婚人致詞', '朋友表演', '抽獎', '大合照'];
const LINKS = {
  invite: 'https://drafts.dj-ads-preview.pages.dev/wedding-invitation/demo/',
  vendors: 'https://rhk9003.github.io/weddingfourgodsoup-preview/vendors/',
  soup: 'https://rhk9003.github.io/weddingfourgodsoup-preview/',
  gj: 'https://www.goodjohnmusic.com/'
};
