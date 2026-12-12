// ==========================================
// 1. STATIC DATA (7 POSES, 7 FILTERS, 5 THEMES, 10 STICKERS)
// ==========================================
const POSES = [
    {
        id: 'cheek',
        name: '鯊魚托腮',
        emoji: '🥰',
        tag: '顯瘦必學',
        cue: '頭歪 15° · 雙手托下巴',
        speech: '雙手輕輕托住下巴，個頭向右邊微歪十五度，包你即刻變 V 面！',
        steps: ['① 雙手輕托下巴唔好壓扁塊面', '② 個頭微微向右歪 15 度', '③ 望住鏡頭露出甜笑']
    },
    {
        id: 'peace',
        name: '招牌雙V',
        emoji: '✌️',
        tag: '經典打卡',
        cue: '雙手舉 V · 單眼甜笑',
        speech: '雙手擺喺面頰兩邊舉起 V 字手勢，再加個單眼 Wink，精神又活潑！',
        steps: ['① 雙手放面頰兩旁舉 V 字', '② 單眼 Wink 或露齒大笑', '③ 上身微微前傾更有立體感']
    },
    {
        id: 'heart',
        name: '頭頂大心心',
        emoji: '🫶',
        tag: '甜度爆表',
        cue: '雙手頭頂比大心心',
        speech: '雙手舉高過頭頂拼成一個大心心，甜度即刻爆燈！',
        steps: ['① 雙臂舉高過頭頂成圓弧', '② 指尖喺頭頂相碰成大心形', '③ 手肘向外打開唔遮塊面']
    },
    {
        id: 'king',
        name: '霸氣海王',
        emoji: '😎',
        tag: '氣場全開',
        cue: '戴黑超抱胸 · 微抬下巴',
        speech: '雙手交叉抱胸，下巴微微抬高十度，眼神要有成間 IKEA 都係我嘅霸氣！',
        steps: ['① 雙手自然交叉放胸前', '② 挺直腰背、下巴微抬 10 度', '③ 酷酷自信眼神望住鏡頭']
    },
    {
        id: 'sofa',
        name: '梳化廢青',
        emoji: '🛋️',
        tag: '慵懶日常',
        cue: '慵懶歪頭 · 隨性打卡',
        speech: '好似攤喺 IKEA 梳化咁，單手撐住個頭，擺出最舒服最慵懶嘅表情！',
        steps: ['① 身體微側、肩膀放鬆下沉', '② 單手輕撐太陽穴或面頰', '③ 慵懶隨性微笑望鏡頭']
    },
    {
        id: 'glance',
        name: '回眸一笑',
        emoji: '✨',
        tag: '氛圍感',
        cue: '側身 45° · 回頭望鏡',
        speech: '身體微側向旁邊四十五度，再突然轉頭望返住鏡頭笑，最有抓拍感！',
        steps: ['① 身體向側面轉開約 45 度', '② 順住肩膀轉頭望返鏡頭', '③ 輕撥頭髮或細力揮手']
    },
    {
        id: 'party',
        name: '深海派對',
        emoji: '🎉',
        tag: '活力滿分',
        cue: '雙手舉高 · 開心大笑',
        speech: '雙手高舉過頭歡呼，同 Shaku 一齊開深海派對！',
        steps: ['① 雙手向外高舉張開歡呼', '② 頭微微向側面傾或輕仰', '③ 開懷大笑捕捉最自然一刻']
    }
];

const FILTERS = [
    { id: 'original', name: '原圖' },
    { id: 'nordic', name: '北歐清新' },
    { id: 'vintage', name: '復古菲林' },
    { id: 'pink', name: '粉嫩櫻花' },
    { id: 'bw', name: '經典黑白' },
    { id: 'ocean', name: '深海藍調' },
    { id: 'vivid', name: '鮮豔打卡' }
];

const THEMES = [
    { id: 'ikea_tag', name: '經典藍黃 · IKEA 四格', emoji: '🏷️' },
    { id: 'nordic_white', name: '拍立得手帳 · 膠紙框', emoji: '🤍' },
    { id: 'deep_sea', name: '深海潛艇 · 圓窗泡泡', emoji: '🌊' },
    { id: 'sakura_pink', name: '心心甜美 · 愛心四格', emoji: '💖' },
    { id: 'vintage_black', name: '型格菲林 · 35mm 黑框', emoji: '🎞️' }
];

const STICKER_CATALOG = [
    { id: 'peek_shark', name: '偷望鯊魚', emoji: '🦈' },
    { id: 'cool_shark', name: '黑超海王', emoji: '😎' },
    { id: 'heart_shark', name: '心心鯊', emoji: '🫶' },
    { id: 'bubbles', name: '深海泡泡', emoji: '🫧' },
    { id: 'frakta_bag', name: '藍色購物袋', emoji: '🛍️' },
    { id: 'meatballs', name: '瑞典肉丸', emoji: '🧆' },
    { id: 'shark_stamp', name: '鯊魚認證', emoji: '✅' },
    { id: 'pink_heart', name: '粉紅心心', emoji: '💖' },
    { id: 'price_bolt', name: '價錢閃電', emoji: '⚡' },
    { id: 'cute_crown', name: '可愛皇冠', emoji: '👑' },
    { id: 'washi_tape', name: '北歐膠紙', emoji: '🩹' },
    { id: 'sparkles', name: '閃亮星星', emoji: '✨' }
];

const HEADGEAR_STYLES = [
    { id: 'classic', label: '🦈 Q版肚腩鯊' },
    { id: 'cool', label: '😎 黑超海王' },
    { id: 'bow', label: '🎀 甜心蝴蝶結' },
    { id: 'king', label: '👑 鯊魚國王' },
    { id: 'sakura', label: '🌸 櫻花粉紅鯊' },
    { id: 'chef', label: '👨‍🍳 肉丸廚神鯊' },
    { id: 'sleepy', label: '😴 晚安睡帽鯊' }
];

const REVIEWS = [
    '北歐超模級 Pose · Shaku 睇到都拍爛魚鰭！',
    '呢張相靚到可以直接擺入 IKEA 展覽廳！',
    '全場最可愛認證 · 鯊魚影相館 100 分！',
    '角度同表情都完美無瑕 · 限量版非賣品！',
    'Shaku 表示：你擺得仲好睇過我呀！'
];
