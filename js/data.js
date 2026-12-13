// ==========================================
// 1. STATIC DATA (7 POSES, 8 FILTERS, 8 THEMES, 24 STICKERS, 7 HEADGEARS)
// Bilingual UI (zh / en) + Trilingual Voice Coach (yue / cmn / en)
// ==========================================
const POSES = [
    {
        id: 'cheek',
        name: '鯊魚托腮',
        nameEn: 'Shark Cheek',
        emoji: '🥰',
        tag: '顯瘦必學',
        tagEn: 'V-Face',
        cue: '頭歪 15° · 雙手托下巴',
        cueEn: 'Tilt 15° · Rest chin on hands',
        speech: {
            yue: '雙手輕輕托住下巴，個頭向右邊微歪十五度，包你即刻變 V 面！',
            cmn: '双手轻轻托住下巴，头向右微微歪十五度，立刻变精致小V脸！',
            en: 'Rest your chin gently on both hands, tilt your head fifteen degrees, and give a sweet smile!'
        },
        steps: ['① 雙手輕托下巴唔好壓扁塊面', '② 個頭微微向右歪 15 度', '③ 望住鏡頭露出甜笑'],
        stepsEn: ['① Rest chin lightly on hands', '② Tilt head gently 15 degrees', '③ Look at the lens with a sweet smile']
    },
    {
        id: 'peace',
        name: '招牌雙V',
        nameEn: 'Double Peace',
        emoji: '✌️',
        tag: '經典打卡',
        tagEn: 'Classic',
        cue: '雙手舉 V · 單眼甜笑',
        cueEn: 'Peace signs · Cute wink',
        speech: {
            yue: '雙手擺喺面頰兩邊舉起 V 字手勢，再加個單眼 Wink，精神又活潑！',
            cmn: '双手放在脸颊两边比出剪刀手，再加一个俏皮眨眼，元气满满！',
            en: 'Hold up peace signs by both cheeks and throw in a playful wink!'
        },
        steps: ['① 雙手放面頰兩旁舉 V 字', '② 單眼 Wink 或露齒大笑', '③ 上身微微前傾更有立體感'],
        stepsEn: ['① Put peace signs beside your cheeks', '② Add a cute wink or big smile', '③ Lean in slightly for depth']
    },
    {
        id: 'heart',
        name: '頭頂大心心',
        nameEn: 'Big Heart',
        emoji: '🫶',
        tag: '甜度爆表',
        tagEn: 'Sweet',
        cue: '雙手頭頂比大心心',
        cueEn: 'Make a big heart overhead',
        speech: {
            yue: '雙手舉高過頭頂拼成一個大心心，甜度即刻爆燈！',
            cmn: '双手举过头顶拼成一个大爱心，甜度直接拉满！',
            en: 'Raise both arms above your head to form a big heart — maximum cuteness!'
        },
        steps: ['① 雙臂舉高過頭頂成圓弧', '② 指尖喺頭頂相碰成大心形', '③ 手肘向外打開唔遮塊面'],
        stepsEn: ['① Raise both arms in an arch overhead', '② Touch fingertips to form a heart', '③ Keep elbows wide so your face shines']
    },
    {
        id: 'king',
        name: '霸氣海王',
        nameEn: 'Shark Boss',
        emoji: '😎',
        tag: '氣場全開',
        tagEn: 'Boss Vibe',
        cue: '戴黑超抱胸 · 微抬下巴',
        cueEn: 'Cross arms · Chin slightly up',
        speech: {
            yue: '雙手交叉抱胸，下巴微微抬高十度，眼神要有成間 IKEA 都係我嘅霸氣！',
            cmn: '双手交叉抱胸，下巴微微抬高十度，拿出整间宜家都是我的霸气眼神！',
            en: 'Cross your arms, lift your chin slightly, and look at the camera like you own the whole IKEA store!'
        },
        steps: ['① 雙手自然交叉放胸前', '② 挺直腰背、下巴微抬 10 度', '③ 酷酷自信眼神望住鏡頭'],
        stepsEn: ['① Cross your arms confidently', '② Stand tall with chin slightly up', '③ Give your coolest confident gaze']
    },
    {
        id: 'sofa',
        name: '梳化廢青',
        nameEn: 'Cozy Chill',
        emoji: '🛋️',
        tag: '慵懶日常',
        tagEn: 'Chill',
        cue: '慵懶歪頭 · 隨性打卡',
        cueEn: 'Relaxed lean · Casual smile',
        speech: {
            yue: '好似攤喺 IKEA 梳化咁，單手撐住個頭，擺出最舒服最慵懶嘅表情！',
            cmn: '就像瘫在宜家沙发上一样，单手托着脑袋，摆出最舒服慵懒的表情！',
            en: 'Chill like you are on an IKEA sofa, lean your cheek on one hand, and give a cozy smile!'
        },
        steps: ['① 身體微側、肩膀放鬆下沉', '② 單手輕撐太陽穴或面頰', '③ 慵懶隨性微笑望鏡頭'],
        stepsEn: ['① Relax your shoulders and lean slightly', '② Rest your cheek lightly on one hand', '③ Give an effortless cozy smile']
    },
    {
        id: 'glance',
        name: '回眸一笑',
        nameEn: 'Look Back',
        emoji: '✨',
        tag: '氛圍感',
        tagEn: 'Candid',
        cue: '側身 45° · 回頭望鏡',
        cueEn: 'Turn 45° · Glance back & smile',
        speech: {
            yue: '身體微側向旁邊四十五度，再突然轉頭望返住鏡頭笑，最有抓拍感！',
            cmn: '身体微微向旁边侧四十五度，再转头回眸看镜头微笑，超有氛围感！',
            en: 'Turn your shoulders forty-five degrees, then look back over your shoulder with a natural candid smile!'
        },
        steps: ['① 身體向側面轉開約 45 度', '② 順住肩膀轉頭望返鏡頭', '③ 輕撥頭髮或細力揮手'],
        stepsEn: ['① Angle your body 45 degrees sideways', '② Turn back toward the camera', '③ Lightly touch your hair or wave']
    },
    {
        id: 'party',
        name: '深海派對',
        nameEn: 'Ocean Party',
        emoji: '🎉',
        tag: '活力滿分',
        tagEn: 'High Energy',
        cue: '雙手舉高 · 開心大笑',
        cueEn: 'Hands up high · Big laugh',
        speech: {
            yue: '雙手高舉過頭歡呼，同 Shaku 一齊開深海派對！',
            cmn: '双手高举过头欢呼，和鲨鱼一起开深海派对吧！',
            en: 'Throw both hands in the air and laugh out loud — it is a deep sea party with Shaku!'
        },
        steps: ['① 雙手向外高舉張開歡呼', '② 頭微微向側面傾或輕仰', '③ 開懷大笑捕捉最自然一刻'],
        stepsEn: ['① Throw both hands up in celebration', '② Tilt your head playfully', '③ Laugh out loud for a candid shot']
    }
];

const FILTERS = [
    { id: 'original', name: '原圖', nameEn: 'Original' },
    { id: 'soft_light', name: 'IG 柔光', nameEn: 'Soft Light' },
    { id: 'nordic', name: '北歐清新', nameEn: 'Nordic' },
    { id: 'vintage', name: '復古菲林', nameEn: 'Vintage' },
    { id: 'pink', name: '粉嫩櫻花', nameEn: 'Sakura' },
    { id: 'bw', name: '經典黑白', nameEn: 'B&W' },
    { id: 'ocean', name: '深海藍調', nameEn: 'Ocean' },
    { id: 'vivid', name: '鮮豔打卡', nameEn: 'Vivid' }
];

const THEMES = [
    { id: 'ikea_tag', name: '經典藍黃 · IKEA 打卡', nameEn: 'Classic IKEA Blue', shortZh: '經典藍黃', shortEn: 'IKEA Blue', emoji: '🏷️' },
    { id: 'nordic_white', name: '格紋手帳 · 膠紙拍立得', nameEn: 'Grid Scrapbook', shortZh: '格紋手帳', shortEn: 'Grid Note', emoji: '📓' },
    { id: 'sakura_pink', name: '櫻花水彩 · 心心花藝', nameEn: 'Sakura Blossom', shortZh: '櫻花水彩', shortEn: 'Sakura', emoji: '🌸' },
    { id: 'deep_sea', name: '深海潛艇 · 夢幻雲海', nameEn: 'Ocean Clouds', shortZh: '雲海潛艇', shortEn: 'Ocean Cloud', emoji: '☁️' },
    { id: 'vintage_black', name: '黑金雜誌 · 閃耀編輯', nameEn: 'Black Editorial', shortZh: '黑金雜誌', shortEn: 'Editorial', emoji: '✨' },
    { id: 'christmas_xmas', name: '聖誕派對 · 閃閃雪花', nameEn: 'Nordic Christmas', shortZh: '聖誕派對', shortEn: 'Christmas', emoji: '🎄' },
    { id: 'mustard_pop', name: '元氣芥黃 · START 貼紙', nameEn: 'Mustard Y2K Pop', shortZh: '元氣芥黃', shortEn: 'Y2K Pop', emoji: '🕹️' },
    { id: 'kraft_botanical', name: '牛皮碎紙 · 藍花復古', nameEn: 'Kraft Botanical', shortZh: '牛皮花藝', shortEn: 'Kraft Floral', emoji: '🪻' }
];

const STICKER_CATALOG = [
    { id: 'peek_shark', name: '偷望鯊魚', nameEn: 'Peek Shaku', emoji: '🦈', cat: 'shark' },
    { id: 'cool_shark', name: '黑超海王', nameEn: 'Cool Shaku', emoji: '😎', cat: 'shark' },
    { id: 'heart_shark', name: '心心鯊', nameEn: 'Heart Shaku', emoji: '🫶', cat: 'shark' },
    { id: 'shaku_peace', name: '雙V眨眼鯊', nameEn: 'Peace Wink', emoji: '✌️', animated: true, cat: 'shark' },
    { id: 'shaku_camera', name: '影相師鯊', nameEn: 'Cam Shaku', emoji: '📸', animated: true, cat: 'shark' },
    { id: 'shaku_shy', name: '害羞托腮鯊', nameEn: 'Shy Cheek', emoji: '🥰', animated: true, cat: 'shark' },
    { id: 'shaku_starry', name: '星星眼鯊', nameEn: 'Starry Eyes', emoji: '🤩', animated: true, cat: 'shark' },
    { id: 'shaku_kiss', name: '飛吻鯊魚', nameEn: 'Blow Kiss', emoji: '😘', animated: true, cat: 'shark' },
    { id: 'shaku_love', name: '心心眼鯊', nameEn: 'Heart Eyes', emoji: '😍', animated: true, cat: 'shark' },
    { id: 'shaku_party', name: '派對慶祝鯊', nameEn: 'Party Shaku', emoji: '🥳', animated: true, cat: 'shark' },
    { id: 'shaku_coffee', name: '嘆啡Chill鯊', nameEn: 'Café Chill', emoji: '🧋', animated: true, cat: 'shark' },
    { id: 'shaku_sleepy', name: '愛睏Zzz鯊', nameEn: 'Sleepy Zzz', emoji: '😴', animated: true, cat: 'shark' },
    { id: 'shaku_shock', name: 'O嘴驚訝鯊', nameEn: 'OMG Shaku', emoji: '😱', animated: true, cat: 'shark' },
    { id: 'santa_shark', name: '聖誕老人鯊', nameEn: 'Santa Shaku', emoji: '🎅', animated: true, cat: 'xmas' },
    { id: 'reindeer_shark', name: '麋鹿紅鼻鯊', nameEn: 'Reindeer Shaku', emoji: '🦌', animated: true, cat: 'xmas' },
    { id: 'xmas_tree', name: '閃閃聖誕樹', nameEn: 'Twinkle Tree', emoji: '🎄', animated: true, cat: 'xmas' },
    { id: 'snow_sparkle', name: '閃耀雪花', nameEn: 'Glitter Snow', emoji: '❄️', animated: true, cat: 'xmas' },
    { id: 'snowman_shark', name: '雪人鯊魚', nameEn: 'Snowman Shaku', emoji: '⛄', animated: true, cat: 'xmas' },
    { id: 'gingerbread_shark', name: '薑餅鯊魚', nameEn: 'Ginger Shaku', emoji: '🍪', animated: false, cat: 'xmas' },
    { id: 'stocking_shark', name: '聖誕襪鯊', nameEn: 'Stocking Shaku', emoji: '🧦', animated: false, cat: 'xmas' },
    { id: 'wreath_shark', name: '花環鯊魚', nameEn: 'Wreath Shaku', emoji: '🌿', animated: true, cat: 'xmas' },
    { id: 'snowglobe_shark', name: '水晶球鯊', nameEn: 'Snowglobe Shaku', emoji: '🔮', animated: true, cat: 'xmas' },
    { id: 'bauble_shark', name: '吊飾球鯊', nameEn: 'Bauble Shaku', emoji: '🪩', animated: true, cat: 'xmas' },
    { id: 'xmas_ho_shark', name: 'HOHO 鯊', nameEn: 'HO! HO! Shaku', emoji: '🎀', animated: true, cat: 'xmas' },
    { id: 'cocoa_shark', name: '熱可可鯊', nameEn: 'Cocoa Shaku', emoji: '☕', animated: false, cat: 'xmas' },
    { id: 'bubbles', name: '深海泡泡', nameEn: 'Bubbles', emoji: '🫧', cat: 'shark' },
    { id: 'frakta_bag', name: '藍色購物袋', nameEn: 'FRAKTA Tote', emoji: '🛍️', animated: true, cat: 'shark' },
    { id: 'meatballs', name: '瑞典肉丸', nameEn: 'Meatballs', emoji: '🧆', animated: true, cat: 'shark' },
    { id: 'shark_stamp', name: '鯊魚認證', nameEn: 'Shaku Seal', emoji: '✅', animated: true, cat: 'shark' },
    { id: 'pink_heart', name: '天使心心', nameEn: 'Y2K Heart', emoji: '💖', animated: true, cat: 'y2k' },
    { id: 'price_bolt', name: 'Y2K 閃電', nameEn: 'Cyber Bolt', emoji: '⚡', animated: true, cat: 'y2k' },
    { id: 'cute_crown', name: '公主皇冠', nameEn: 'Y2K Tiara', emoji: '👑', animated: true, cat: 'y2k' },
    { id: 'washi_tape', name: '手寫膠紙', nameEn: 'Hand Tape', emoji: '🩹', animated: true, cat: 'y2k' },
    { id: 'sparkles', name: '閃亮星芒', nameEn: 'Y2K Stars', emoji: '✨', animated: true, cat: 'y2k' }
];

const HEADGEAR_STYLES = [
    { id: 'classic', label: '🦈 Q版肚腩鯊', labelEn: '🦈 Classic Shaku' },
    { id: 'cool', label: '😎 黑超海王', labelEn: '😎 Cool Shades' },
    { id: 'bow', label: '🎀 甜心蝴蝶結', labelEn: '🎀 Cute Bow' },
    { id: 'king', label: '👑 鯊魚國王', labelEn: '👑 Shark King' },
    { id: 'sakura', label: '🌸 櫻花粉紅鯊', labelEn: '🌸 Sakura Shark' },
    { id: 'chef', label: '👨‍🍳 肉丸廚神鯊', labelEn: '👨‍🍳 Chef Shark' },
    { id: 'sleepy', label: '😴 晚安睡帽鯊', labelEn: '😴 Sleepy Shark' }
];

const REVIEWS = [
    '北歐超模級 Pose · Shaku 睇到都拍爛魚鰭！',
    '呢張相靚到可以直接擺入 IKEA 展覽廳！',
    '全場最可愛認證 · 鯊魚影相館 100 分！',
    '角度同表情都完美無瑕 · 限量版非賣品！',
    'Shaku 表示：你擺得仲好睇過我呀！'
];

const REVIEWS_EN = [
    'Nordic supermodel pose — Shaku is clapping its fins!',
    'So good it belongs in the IKEA showroom!',
    'Certified cutest shot in the whole studio — 100/100!',
    'Flawless angle and smile — Limited Edition!',
    'Shaku says: You nailed that pose even better than me!'
];
