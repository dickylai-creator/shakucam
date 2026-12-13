// ==========================================
// 1. STATIC DATA (7 POSES, 8 FILTERS, 8 THEMES, 34 STICKERS, 7 AR HEADGEARS)
// Rosie Rabbit cam — Oat-Beige Plush Bunny with Pink Nose & Star Tail!
// ==========================================
const POSES = [
    {
        id: 'cheek',
        name: '兔仔托腮',
        nameEn: 'Rosie Cheek',
        emoji: '🥰',
        tag: '顯瘦必學',
        tagEn: 'V-Face',
        cue: '頭歪 15° · 雙手托下巴',
        cueEn: 'Tilt 15° · Rest chin on hands',
        speech: {
            yue: '雙手輕輕托住下巴，好似 Rosie 兔仔咁歪歪頭，即刻顯瘦又可愛！',
            cmn: '双手轻轻托住下巴，像 Rosie 兔兔一样微微歪头，立刻精致又可爱！',
            en: 'Rest your chin gently on both hands and tilt your head like Rosie Rabbit!'
        },
        steps: ['① 雙手輕托下巴唔好壓扁塊面', '② 個頭微微向右歪 15 度', '③ 望住鏡頭露出甜笑'],
        stepsEn: ['① Rest chin lightly on hands', '② Tilt head gently 15 degrees', '③ Look at the lens with a sweet smile']
    },
    {
        id: 'peace',
        name: '兔耳雙V',
        nameEn: 'Bunny Peace',
        emoji: '✌️',
        tag: '經典打卡',
        tagEn: 'Classic',
        cue: '雙手舉 V · 單眼甜笑',
        cueEn: 'Bunny peace · Cute wink',
        speech: {
            yue: '雙手放頭頂或者面頰兩邊比兔仔耳 V 字手勢，再加個單眼 Wink，超活潑！',
            cmn: '双手放头顶或脸颊两边比兔耳剪刀手，再加一个俏皮眨眼，元气满满！',
            en: 'Hold up bunny peace signs by your cheeks or head and give a cute wink!'
        },
        steps: ['① 雙手放面頰兩旁舉兔耳 V 字', '② 單眼 Wink 或露齒甜笑', '③ 上身微微前傾更有立體感'],
        stepsEn: ['① Put bunny peace signs by your cheeks', '② Add a cute wink or big smile', '③ Lean in slightly for depth']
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
            yue: '雙手舉高過頭頂拼成一個大心心，甜度爆燈，Rosie 星星尾都搖埋一份！',
            cmn: '双手举过头顶拼成一个大爱心，甜度直接拉满！',
            en: 'Raise both arms above your head to form a big heart — maximum Rosie sweetness!'
        },
        steps: ['① 雙臂舉高過頭頂成圓弧', '② 指尖喺頭頂相碰成大心形', '③ 手肘向外打開唔遮塊面'],
        stepsEn: ['① Raise both arms in an arch overhead', '② Touch fingertips to form a heart', '③ Keep elbows wide so your face shines']
    },
    {
        id: 'king',
        name: '型格黑超兔',
        nameEn: 'Cool Rosie',
        emoji: '😎',
        tag: '氣場全開',
        tagEn: 'Cool Vibe',
        cue: '微抬下巴 · 雙手抱胸',
        cueEn: 'Cross arms · Chin slightly up',
        speech: {
            yue: '雙手交叉抱胸，下巴微微抬高十度，做全場最型又最萌嘅 Rosie 兔！',
            cmn: '双手交叉抱胸，下巴微微抬高十度，做全场最酷最萌的 Rosie 兔！',
            en: 'Cross your arms, lift your chin slightly, and strike your coolest Rosie Rabbit pose!'
        },
        steps: ['① 雙手自然交叉放胸前', '② 挺直腰背、下巴微抬 10 度', '③ 酷酷自信眼神望住鏡頭'],
        stepsEn: ['① Cross your arms confidently', '② Stand tall with chin slightly up', '③ Give your coolest confident gaze']
    },
    {
        id: 'sofa',
        name: '軟萌愛睏兔',
        nameEn: 'Cozy Bunny',
        emoji: '☁️',
        tag: '慵懶日常',
        tagEn: 'Cozy',
        cue: '單手撐臉 · 軟萌微笑',
        cueEn: 'Relaxed lean · Soft smile',
        speech: {
            yue: '肩膀放鬆，單手輕輕撐住面珠仔，擺出最舒服軟綿綿嘅慵懶表情！',
            cmn: '肩膀放松，单手轻轻撑住脸颊，摆出最软绵绵慵懒的表情！',
            en: 'Relax your shoulders, rest your cheek on one hand, and give a soft cozy smile!'
        },
        steps: ['① 身體微側、肩膀放鬆下沉', '② 單手輕撐太陽穴或面頰', '③ 慵懶隨性微笑望鏡頭'],
        stepsEn: ['① Relax your shoulders and lean slightly', '② Rest your cheek lightly on one hand', '③ Give an effortless cozy smile']
    },
    {
        id: 'glance',
        name: '回眸星星笑',
        nameEn: 'Starry Glance',
        emoji: '⭐',
        tag: '氛圍感',
        tagEn: 'Candid',
        cue: '側身 45° · 回頭望鏡',
        cueEn: 'Turn 45° · Glance back & smile',
        speech: {
            yue: '身體微微側向旁邊四十五度，再轉頭望返住鏡頭甜笑，好似 Rosie 轉身晒星星尾咁靚！',
            cmn: '身体微微向旁边侧四十五度，再转头回眸看镜头微笑，超有氛围感！',
            en: 'Turn your shoulders forty-five degrees, then look back with a starry candid smile!'
        },
        steps: ['① 身體向側面轉開約 45 度', '② 順住肩膀轉頭望返鏡頭', '③ 輕撥頭髮或細力揮手'],
        stepsEn: ['① Angle your body 45 degrees sideways', '② Turn back toward the camera', '③ Lightly touch your hair or wave']
    },
    {
        id: 'party',
        name: '兔兔派對',
        nameEn: 'Bunny Party',
        emoji: '🎉',
        tag: '活力滿分',
        tagEn: 'High Energy',
        cue: '雙手舉高 · 開心大笑',
        cueEn: 'Hands up high · Big laugh',
        speech: {
            yue: '雙手高舉過頭歡呼，同 Rosie Rabbit 一齊開最開心嘅星星派對！',
            cmn: '双手高举过头欢呼，和 Rosie 兔兔一起开星星派对吧！',
            en: 'Throw both hands in the air and laugh out loud — it is a starry party with Rosie!'
        },
        steps: ['① 雙手向外高舉張開歡呼', '② 頭微微向側面傾或輕仰', '③ 開懷大笑捕捉最自然一刻'],
        stepsEn: ['① Throw both hands up in celebration', '② Tilt your head playfully', '③ Laugh out loud for a candid shot']
    }
];

const FILTERS = [
    { id: 'original', name: '原圖', nameEn: 'Original' },
    { id: 'soft_light', name: 'IG 柔光', nameEn: 'Soft Light' },
    { id: 'nordic', name: '奶油清新', nameEn: 'Creamy' },
    { id: 'vintage', name: '復古菲林', nameEn: 'Vintage' },
    { id: 'pink', name: '粉嫩草莓', nameEn: 'Rosie Pink' },
    { id: 'bw', name: '經典黑白', nameEn: 'B&W' },
    { id: 'ocean', name: '星夜夢藍', nameEn: 'Starry Blue' },
    { id: 'vivid', name: '鮮豔打卡', nameEn: 'Vivid' }
];

const THEMES = [
    { id: 'rosie_classic', name: '經典奶茶 · Rosie 兔仔館', nameEn: 'Classic Rosie Oat', shortZh: '經典奶茶', shortEn: 'Rosie Oat', emoji: '🐰' },
    { id: 'nordic_white', name: '格紋手帳 · 奶油兔日記', nameEn: 'Bunny Grid Note', shortZh: '格紋手帳', shortEn: 'Grid Note', emoji: '📓' },
    { id: 'sakura_pink', name: '櫻花水彩 · 心心蕾絲', nameEn: 'Coquette Sakura', shortZh: '櫻花水彩', shortEn: 'Sakura', emoji: '🌸' },
    { id: 'deep_sea', name: '雲海夢境 · 星星泡泡', nameEn: 'Starry Clouds', shortZh: '雲海星夢', shortEn: 'Star Cloud', emoji: '☁️' },
    { id: 'vintage_black', name: '黑金雜誌 · 35MM 編輯', nameEn: 'Black Editorial', shortZh: '黑金雜誌', shortEn: 'Editorial', emoji: '✨' },
    { id: 'christmas_xmas', name: '聖誕派對 · 閃閃雪花', nameEn: 'Rosie Christmas', shortZh: '聖誕派對', shortEn: 'Christmas', emoji: '🎄' },
    { id: 'mustard_pop', name: '元氣奶油 · Y2K 數碼機', nameEn: 'Butter Y2K Pop', shortZh: '元氣奶油', shortEn: 'Y2K Pop', emoji: '🕹️' },
    { id: 'kraft_botanical', name: '牛皮花藝 · 復古郵箋', nameEn: 'Kraft Botanical', shortZh: '牛皮花藝', shortEn: 'Kraft Floral', emoji: '🪻' }
];

const STICKER_CATALOG = [
    { id: 'peek_rosie', name: '偷望 Rosie', nameEn: 'Peek Rosie', emoji: '🐰', cat: 'rosie' },
    { id: 'cool_rosie', name: '黑超酷兔', nameEn: 'Cool Rosie', emoji: '😎', cat: 'rosie' },
    { id: 'heart_rosie', name: '抱心 Rosie', nameEn: 'Heart Rosie', emoji: '🫶', cat: 'rosie' },
    { id: 'rosie_peace', name: '雙V眨眼兔', nameEn: 'Peace Wink', emoji: '✌️', animated: true, cat: 'rosie' },
    { id: 'rosie_camera', name: '影相師兔', nameEn: 'Cam Rosie', emoji: '📸', animated: true, cat: 'rosie' },
    { id: 'rosie_shy', name: '害羞托腮兔', nameEn: 'Shy Cheek', emoji: '🥰', animated: true, cat: 'rosie' },
    { id: 'rosie_starry', name: '星星眼兔', nameEn: 'Starry Eyes', emoji: '🤩', animated: true, cat: 'rosie' },
    { id: 'rosie_kiss', name: '飛吻 Rosie', nameEn: 'Blow Kiss', emoji: '😘', animated: true, cat: 'rosie' },
    { id: 'rosie_love', name: '心心眼兔', nameEn: 'Heart Eyes', emoji: '😍', animated: true, cat: 'rosie' },
    { id: 'rosie_party', name: '派對慶祝兔', nameEn: 'Party Rosie', emoji: '🥳', animated: true, cat: 'rosie' },
    { id: 'rosie_coffee', name: '嘆啡Chill兔', nameEn: 'Café Chill', emoji: '🧋', animated: true, cat: 'rosie' },
    { id: 'rosie_sleepy', name: '愛睏Zzz兔', nameEn: 'Sleepy Zzz', emoji: '😴', animated: true, cat: 'rosie' },
    { id: 'rosie_shock', name: 'O嘴驚訝兔', nameEn: 'OMG Rosie', emoji: '😱', animated: true, cat: 'rosie' },
    { id: 'rosie_sit', name: '粉紅腳掌坐', nameEn: 'Pink Paws', emoji: '🐾', animated: true, cat: 'rosie' },
    { id: 'rosie_star_tail', name: '招牌星星尾', nameEn: 'Star Tail', emoji: '⭐', animated: true, cat: 'rosie' },
    { id: 'rosie_cake', name: '草莓蛋糕', nameEn: 'Berry Cake', emoji: '🍓', animated: true, cat: 'rosie' },
    { id: 'rosie_stamp', name: 'Rosie 認證', nameEn: 'Rosie Seal', emoji: '✅', animated: true, cat: 'rosie' },
    { id: 'santa_rosie', name: '聖誕老人兔', nameEn: 'Santa Rosie', emoji: '🎅', animated: true, cat: 'xmas' },
    { id: 'reindeer_rosie', name: '麋鹿紅鼻兔', nameEn: 'Reindeer Rosie', emoji: '🦌', animated: true, cat: 'xmas' },
    { id: 'xmas_tree', name: '閃閃聖誕樹', nameEn: 'Twinkle Tree', emoji: '🎄', animated: true, cat: 'xmas' },
    { id: 'snow_sparkle', name: '閃耀雪花', nameEn: 'Glitter Snow', emoji: '❄️', animated: true, cat: 'xmas' },
    { id: 'snowman_rosie', name: '雪人 Rosie', nameEn: 'Snowman Rosie', emoji: '⛄', animated: true, cat: 'xmas' },
    { id: 'gingerbread_rosie', name: '薑餅兔仔', nameEn: 'Ginger Rosie', emoji: '🍪', animated: false, cat: 'xmas' },
    { id: 'stocking_rosie', name: '聖誕襪兔', nameEn: 'Stocking Rosie', emoji: '🧦', animated: false, cat: 'xmas' },
    { id: 'wreath_rosie', name: '花環 Rosie', nameEn: 'Wreath Rosie', emoji: '🌿', animated: true, cat: 'xmas' },
    { id: 'snowglobe_rosie', name: '水晶球兔', nameEn: 'Snowglobe Rosie', emoji: '🔮', animated: true, cat: 'xmas' },
    { id: 'bauble_rosie', name: '吊飾球兔', nameEn: 'Bauble Rosie', emoji: '🪩', animated: true, cat: 'xmas' },
    { id: 'xmas_ho_rosie', name: 'HOHO 兔', nameEn: 'HO! HO! Rosie', emoji: '🎀', animated: true, cat: 'xmas' },
    { id: 'cocoa_rosie', name: '熱可可兔', nameEn: 'Cocoa Rosie', emoji: '☕', animated: false, cat: 'xmas' },
    { id: 'pink_heart', name: '天使心心', nameEn: 'Y2K Heart', emoji: '💖', animated: true, cat: 'y2k' },
    { id: 'price_bolt', name: 'Y2K 閃電', nameEn: 'Cyber Bolt', emoji: '⚡', animated: true, cat: 'y2k' },
    { id: 'cute_crown', name: '公主皇冠', nameEn: 'Y2K Tiara', emoji: '👑', animated: true, cat: 'y2k' },
    { id: 'washi_tape', name: '手寫膠紙', nameEn: 'Rosie Tape', emoji: '🩹', animated: true, cat: 'y2k' },
    { id: 'sparkles', name: '閃亮星芒', nameEn: 'Y2K Stars', emoji: '✨', animated: true, cat: 'y2k' }
];

const HEADGEAR_STYLES = [
    { id: 'classic', label: '🐰 經典 Rosie 兔', labelEn: '🐰 Classic Rosie' },
    { id: 'bow', label: '🎀 蝴蝶結兔', labelEn: '🎀 Satin Bow' },
    { id: 'cool', label: '😎 黑超型格兔', labelEn: '😎 Cool Shades' },
    { id: 'king', label: '👑 星星公主兔', labelEn: '👑 Star Tiara' },
    { id: 'sakura', label: '🌸 櫻花花環兔', labelEn: '🌸 Sakura Bunny' },
    { id: 'chef', label: '🧁 甜品師兔', labelEn: '🧁 Pastry Chef' },
    { id: 'sleepy', label: '😴 晚安星星兔', labelEn: '😴 Sleepy Star' }
];

const REVIEWS = [
    '軟萌超模級 Pose · Rosie 兔仔睇到都搖爆星星尾！',
    '呢張相甜度爆表 · 直接當 IG 頭像都得！',
    '全場最可愛認證 · Rosie Rabbit 影相館 100 分！',
    '角度同笑容都完美無瑕 · 星星尾限量版！',
    'Rosie 兔仔表示：你擺得仲萌過我呀！'
];

const REVIEWS_EN = [
    'Supermodel sweetness — Rosie is wiggling her star tail!',
    'So dreamy and cute it belongs on your IG feed!',
    'Certified cutest shot in Rosie Rabbit Studio — 100/100!',
    'Flawless angle and smile — Star-Tail Limited Edition!',
    'Rosie Rabbit says: You nailed that pose even cuter than me!'
];
