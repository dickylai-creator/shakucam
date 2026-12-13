// ==========================================
// 2B. I18N (AUTO PHONE LANGUAGE) & TRILINGUAL VOICE COACH
// UI: zh (Traditional Chinese) | en (English)
// Voice: yue (Cantonese zh-HK) | cmn (Mandarin zh-CN) | en (English en-US) | off
// ==========================================
let uiLang = 'zh'; // 'zh' | 'en'
let voiceLang = 'yue'; // 'yue' | 'cmn' | 'en'
let cachedSpeechVoices = [];
let sharedAudioCtx = null;
let speechReqSeq = 0;
let speechUnlockedOnIOS = false;
let voiceAudioUnlocked = false;
let speechCaptionTimer = null;
const preloadedVoiceLangs = {};
const VOICE_ASSET_VER = '20261213a';
const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
let welcomeSpeechState = {
    text: '',
    lang: 'yue',
    clipKey: 'welcome',
    startedAt: 0,
    ended: false,
    interrupted: false,
    recovered: false
};

const IOS_NOVELTY_VOICE_RE = /albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|good news|grandma|grandpa|jester|kathy|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox/i;

function isIOSDevice() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function setAudioSessionPlayback() {
    try {
        if (typeof navigator !== 'undefined' && navigator.audioSession && navigator.audioSession.type !== 'playback') {
            navigator.audioSession.type = 'playback';
        }
    } catch (e) {}
    try {
        if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
            sharedAudioCtx.resume();
        }
    } catch (e) {}
}

const VOICE_PROFILES = {
    yue: {
        bcp47: 'zh-HK',
        rate: 1.03,
        pitch: 1.05,
        flag: '🇭🇰',
        shortZh: '粵語',
        shortEn: 'YUE',
        btnZh: '廣東話導師',
        btnEn: 'Cantonese',
        greet: '你好呀！我係廣東話鯊魚導師，準備好擺 Pose 未呀？'
    },
    cmn: {
        bcp47: 'zh-CN',
        rate: 1.04,
        pitch: 1.06,
        flag: '🇨🇳',
        shortZh: '普通話',
        shortEn: 'CMN',
        btnZh: '普通話導師',
        btnEn: 'Mandarin',
        greet: '你好呀！我是普通话鲨鱼导师，准备好摆姿势了吗？'
    },
    en: {
        bcp47: 'en-US',
        rate: 1.02,
        pitch: 1.05,
        flag: '🇬🇧',
        shortZh: '英文',
        shortEn: 'EN',
        btnZh: '英文導師',
        btnEn: 'EN Coach',
        greet: 'Hey there! I am your Shaku Pose Coach. Ready to strike a pose?'
    }
};

const VOICE_SCRIPTS = {
    welcome: {
        yue: ({ pose }) => `歡迎嚟到鯊魚影相館！先試吓擺個「${pose}」呀！`,
        cmn: ({ pose }) => `欢迎来到鲨鱼照相馆！先来摆一个「${pose}」吧！`,
        en: ({ pose }) => `Welcome to Shaku-cam! Let's start with the ${pose} pose!`
    },
    shotStart: {
        yue: ({ num, pose }) => `第 ${num} 格！準備擺「${pose}」！`,
        cmn: ({ num, pose }) => `第 ${num} 格！准备摆「${pose}」！`,
        en: ({ num, pose }) => `Shot ${num}! Get ready for ${pose}!`
    },
    countdown: {
        yue: ({ n }) => (n === 3 ? '三' : n === 2 ? '二' : n === 1 ? '一' : String(n)),
        cmn: ({ n }) => (n === 3 ? '三' : n === 2 ? '二' : n === 1 ? '一' : String(n)),
        en: ({ n }) => (n === 3 ? 'Three' : n === 2 ? 'Two' : n === 1 ? 'One' : String(n))
    },
    cheese: {
        yue: () => '笑一笑，茄子！',
        cmn: () => '笑一个，茄子！',
        en: () => 'Say cheese!'
    },
    shotGood: {
        yue: () => {
            const list = ['影得超靚呀！換下一個 Pose！', '好得意呀！準備下一格！', '呢張超上鏡！繼續下一格！'];
            return list[Math.floor(Math.random() * list.length)];
        },
        cmn: () => {
            const list = ['拍得太好看啦！准备换下一个姿势！', '太可爱啦！来下一格！', '超上镜！继续下一格！'];
            return list[Math.floor(Math.random() * list.length)];
        },
        en: () => {
            const list = ['Looking awesome! Get ready for the next pose!', 'So cute! Next shot coming up!', 'Nailed it! Switch to the next pose!'];
            return list[Math.floor(Math.random() * list.length)];
        }
    },
    allDone: {
        yue: () => '四格全部影好晒，超有型！入去整靚張相啦！',
        cmn: () => '四格全部拍好啦，超级上镜！快去装饰照片吧！',
        en: () => 'All four shots done! You nailed it! Time to decorate!'
    },
    headgearOn: {
        yue: () => '戴上鯊魚頭套啦，好得意呀！',
        cmn: () => '戴上鲨鱼头套啦，太可爱了！',
        en: () => 'Shark headgear on! Looking fin-tastic!'
    },
    keepSharkOn: {
        yue: () => '合照模式開啟，Shaku 會同你一齊入鏡！',
        cmn: () => '合照模式开启，小鲨鱼会和你一起入镜！',
        en: () => 'Buddy mode on! Shaku will jump right into your photo!'
    },
    randomPose: {
        yue: ({ pose, speech }) => `隨機抽中「${pose}」！${speech}`,
        cmn: ({ pose, speech }) => `随机抽到「${pose}」！${speech}`,
        en: ({ pose, speech }) => `Random pose: ${pose}! ${speech}`
    }
};

const I18N = {
    zh: {
        brandBadge: '鯊魚影相館',
        landingTagline: '貼紙相機 · 鯊魚自拍館',
        landingHeadline: '今日想點影相呀？',
        singleBadge: '單張打卡',
        singleTitle: '單張打卡模式',
        singleDesc: '9:16 海報 · AR 頭套 · 貼紙',
        hotBadge: '🔥 人氣推薦',
        fourCutBadge: '四格打卡',
        fourCutTitle: '四格打卡模式',
        fourCutDesc: '1×4 / 2×2 · 自動四連拍',
        landingFooter: '鯊魚影相館 · Shaku-cam',
        backMode: '模式',
        camDemoShort: '示範',
        camDemoLong: '影樓',
        camLiveShort: '實時',
        camLiveLong: '鏡頭',
        camPhotoShort: '相片',
        camPhotoLong: '模式',
        finish4Cut: '✨ 整靚相',
        stickerLabel: '貼紙：',
        arHeadgearBtn: '鯊鯊頭套 AR',
        arTuningHint: '雙指縮放 / 滑桿微調',
        arScale: '📏 大細',
        arOffset: '↕️ 高低',
        liveStickersLabel: '✨ 螢幕貼紙：',
        clearBtn: '🗑️ 清空',
        filterLabel: '🎨 濾鏡：',
        ovShark: '🦈 中心鯊魚',
        ovOutline: '📐 人形框',
        ovCombo: '✨ 鯊魚＋框',
        ovNone: '🚫 隱藏',
        ovOpacity: '👁️ 透明',
        ovScale: '🔍 大小',
        gridBtn: '# 九宮格',
        exposureLabel: '☀️ 亮度',
        cancelShot: '✕ 取消拍攝',
        filterStrength: '🎚️ 濾鏡濃度',
        slotSwapHint: '點兩張相可調換次序 · 撳 📷 逐格重影',
        catAll: '全部',
        catXmas: '🎄 聖誕',
        catShark: '🦈 鯊魚',
        catY2k: '✨ Y2K',
        undoBtn: '↩️ 復原',
        toastFillOff: '已關閉螢幕補光燈',
        toastFillWarm: '💡 暖白柔光補光燈 ON！',
        toastFillPink: '🌸 粉嫩美肌補光燈 ON！',
        toastGridOn: '# 已開啟九宮格構圖線',
        toastGridOff: '已關閉九宮格',
        toastCancelled: '已取消拍攝',
        toastSwapped: '🔄 已調換第 {a} 同第 {b} 格相片！',
        toastSwapPick: '已選第 {n} 格 · 再點另一格即可調換',
        toastRetakeSlot: '📸 請重影第 {n} 格（其他 3 格已保留）',
        toastDuplicated: '已複製貼紙！',
        toastUndone: '↩️ 已復原貼紙操作',
        replayTip: '🗣️ 讀多次',
        voiceLangTitle: '🎙️ 語音導師語言：',
        voiceOffShort: '🔇 靜音',
        iosVoiceHint: '🔊 已啟用 iPhone 原生語音 · 請確保媒體音量已開啟',
        tabPose: '💃 揀Pose',
        tabAr: '🦈 頭套/貼紙',
        tabAssist: '📐 輔助線',
        tabTip: '💡 語音貼士',
        autoFourCut: '四連拍',
        keepShark: '合照',
        timerInstant: '即影',
        timerSec: '{n}秒',
        cheeseText: '茄子!',
        slotCountPill: '第 {n} / 4 格 · {pose}',
        drawerPoseTitle: '💃 揀選 Pose（左右滑動）',
        drawerArTitle: '🦈 鯊魚頭套 · 螢幕貼紙 · 濾鏡',
        drawerAssistTitle: '📐 畫面中心輔助設定',
        drawerTipTitle: '💡 Shaku 語音導師與貼士',
        retake: '重影',
        scoreLabel: '🦈 評分',
        doneBtn: '完成',
        fourCutLayoutHint: '🎞️ 四格排版（上下滑動 · 可加貼紙）',
        layout1x4: '直條 1×4',
        layout2x2: '方形 2×2',
        edTabSticker: '🦈 貼紙',
        edTabFilter: '🎨 濾鏡',
        edTabTheme: '🖼️ 主題',
        edTabPrice: '🏷️ 價錢牌',
        edTitleSticker: '🦈 點選貼紙（上下拉動可調高度）',
        edTitleFilter: '🎨 相片濾鏡（8 款實景預覽）',
        edTitleTheme: '🖼️ IKEA 鯊魚主題（8 款海報）',
        edTitlePrice: '🏷️ 自訂 IKEA 鯊魚吊牌',
        clearSimple: '清空',
        expandBtn: '▴ 拉高',
        shrinkBtn: '▾ 細啲',
        collapseBtn: '▾ 收起',
        priceToggleTitle: '顯示 IKEA 鯊魚吊牌',
        priceToggleSub: '自訂價錢、名稱與簡介',
        pricePlaceholder: '輸入價錢',
        titlePlaceholder: '產品名稱',
        subtitlePlaceholder: '點列簡介',
        quickPriceLabel: '⚡ 快捷價',
        pricelessBtn: '無價 💖',
        pricelessVal: '無價',
        camHelpTitle: '手機鏡頭小幫手',
        camHelpReasonDefault: '⚠️ 當前視窗暫時未能開啟實時鏡頭串流。',
        camHelpBody: '你可以直接撳下方「手機相機直拍」呼出原生相機影相，影完一樣會自動 AI 對位戴上 Q 版肚腩鯊頭套！',
        camHelpShootBtn: '直接用手機相機影相（100% 可用）',
        camHelpGalleryBtn: '🖼️ 從相簿揀相',
        camHelpRetryBtn: '🔄 再試實時鏡頭',
        exportTitle: '完成作品 ·',
        exportHint: '📱 9:16 IG Story 比例！撳「直接 Po 上 IG」或長按儲存',
        shareIgBtn: '直接 Po 上 IG / 分享 Story',
        downloadPngBtn: '下載靚相 PNG (1080×1920)',
        copyImgBtn: '📋 複製圖片',
        continueEditBtn: '← 繼續編輯',
        meatballSupportMini: '🧆 請 Shaku 食粒肉丸 (HK$5 · PayMe)',
        tipModalTitle: '請 Shaku 食粒肉丸！',
        tipModalBadge: '🇸🇪 IKEA 瑞典肉丸補血站',
        tipModalHeadline: '靚相已準備好！🎉',
        tipModalBody: '如果鍾意 Shaku-cam，歡迎請隻鯊魚食粒 HK$5 瑞典肉丸，支持我哋繼續免費營運同加更多得意主題同貼紙～',
        tipPayMeBtn: '一按即 PayMe 請食肉丸 (HK$5)',
        tipPayMeNote: '🔒 官方 HSBC PayMe 連結 · 隨心打賞無壓力',
        tipLaterBtn: '下次先請啦 🦈',
        toastPayMeThanks: '多謝你請 Shaku 食肉丸！感動到拍爛魚鰭 🥹🦈💖',
        reviewPrefix: '🦈 評語：',
        fourCutMaskLabel: '🎞️ 人生四格 4:3 橫度取景框',
        arDemoTrack: '🎭 示範追蹤中',
        arPhotoTrack: '✨ 相片人臉對位中',
        arLoading: '⏳ 載入 AI 人臉追蹤引擎...',
        arTrackingN: '✨ AI 追蹤中（{n} 張人臉）',
        arNativeN: '✨ 原生追蹤中（{n} 張）',
        arLooking: '👀 搵緊你塊面...',
        toastVoiceMuted: '已靜音語音導師',
        toastVoiceSwitched: '已切換為「{name}」',
        toastHeadgearOn: '🦈 Q 版肚腩鯊頭套 AR 已開啟！',
        toastKeepSharkOn: '📸 合照模式 ON：影相會保留隻鯊魚！',
        toastKeepSharkOff: '已關閉合照模式',
        toastRandomPose: '隨機 Pose：{emoji} {name}',
        toastTimer: '倒數計時：{label}',
        toastFourCutDone: '🎉 四格全部影好晒！即刻進入編輯器！',
        toastFourCutReady: '🎉 4 格齊晒！撳右上「✨ 整靚相」開始編輯！',
        toastDemoMode: '已切換為「示範影樓」',
        toastPinchScale: '📏 鯊魚頭套大細：{pct}%',
        toastLangSwitched: '介面已切換為繁體中文'
    },
    en: {
        brandBadge: 'Shaku Studio',
        landingTagline: 'Purikura · Shark Photo Booth',
        landingHeadline: 'How do you want to shoot today?',
        singleBadge: 'Single Shot',
        singleTitle: 'Single Photo Mode',
        singleDesc: '9:16 Poster · AR Headgear · Stickers',
        hotBadge: '🔥 Popular',
        fourCutBadge: '4-Cut Booth',
        fourCutTitle: 'Korean 4-Cut Mode',
        fourCutDesc: '1×4 / 2×2 · Auto 4-Shot',
        landingFooter: 'Shaku Photo Studio · Shaku-cam',
        backMode: 'Modes',
        camDemoShort: 'Demo',
        camDemoLong: ' Studio',
        camLiveShort: 'Live',
        camLiveLong: ' Cam',
        camPhotoShort: 'Photo',
        camPhotoLong: ' Mode',
        finish4Cut: '✨ Edit',
        stickerLabel: 'Sticker:',
        arHeadgearBtn: 'Shark AR Hat',
        arTuningHint: 'Pinch or slide to resize',
        arScale: '📏 Size',
        arOffset: '↕️ Height',
        liveStickersLabel: '✨ Stickers:',
        clearBtn: '🗑️ Clear',
        filterLabel: '🎨 Filter:',
        ovShark: '🦈 Shark',
        ovOutline: '📐 Guide',
        ovCombo: '✨ Both',
        ovNone: '🚫 Hide',
        ovOpacity: '👁️ Opacity',
        ovScale: '🔍 Size',
        gridBtn: '# 3×3 Grid',
        exposureLabel: '☀️ Bright',
        cancelShot: '✕ Cancel',
        filterStrength: '🎚️ Intensity',
        slotSwapHint: 'Tap 2 photos to swap · Tap 📷 to retake',
        catAll: 'All',
        catXmas: '🎄 Xmas',
        catShark: '🦈 Shark',
        catY2k: '✨ Y2K',
        undoBtn: '↩️ Undo',
        toastFillOff: 'Screen fill-light OFF',
        toastFillWarm: '💡 Warm ring fill-light ON!',
        toastFillPink: '🌸 Rosy glow fill-light ON!',
        toastGridOn: '# Rule-of-thirds grid ON',
        toastGridOff: 'Grid OFF',
        toastCancelled: 'Capture cancelled',
        toastSwapped: '🔄 Swapped Shot #{a} & #{b}!',
        toastSwapPick: 'Selected Shot #{n} · Tap another to swap',
        toastRetakeSlot: '📸 Retaking Shot #{n} (others saved)',
        toastDuplicated: 'Sticker duplicated!',
        toastUndone: '↩️ Sticker undone',
        replayTip: '🗣️ Replay',
        voiceLangTitle: '🎙️ Voice Coach:',
        voiceOffShort: '🔇 Mute',
        iosVoiceHint: '🔊 Native iPhone audio enabled · Keep media volume up',
        tabPose: '💃 Poses',
        tabAr: '🦈 AR / Filter',
        tabAssist: '📐 Guide',
        tabTip: '💡 Voice Tips',
        autoFourCut: 'Auto 4',
        keepShark: 'Buddy',
        timerInstant: 'Now',
        timerSec: '{n}s',
        cheeseText: 'Cheese!',
        slotCountPill: 'Shot {n} / 4 · {pose}',
        drawerPoseTitle: '💃 Pick a Pose (Swipe)',
        drawerArTitle: '🦈 Shark AR · Live Stickers · Filters',
        drawerAssistTitle: '📐 Pose Guide Settings',
        drawerTipTitle: '💡 Shaku Voice Coach & Tips',
        retake: 'Retake',
        scoreLabel: '🦈 Score',
        doneBtn: 'Done',
        fourCutLayoutHint: '🎞️ 4-Cut Layout (Scroll & add stickers)',
        layout1x4: 'Strip 1×4',
        layout2x2: 'Grid 2×2',
        edTabSticker: '🦈 Stickers',
        edTabFilter: '🎨 Filters',
        edTabTheme: '🖼️ Themes',
        edTabPrice: '🏷️ Price',
        edTitleSticker: '🦈 Tap stickers (Drag handle to resize)',
        edTitleFilter: '🎨 Photo Filters (8 Live Previews)',
        edTitleTheme: '🖼️ Shaku Themes (8 Layouts)',
        edTitlePrice: '🏷️ Custom IKEA Price Label',
        clearSimple: 'Clear',
        expandBtn: '▴ Taller',
        shrinkBtn: '▾ Smaller',
        collapseBtn: '▾ Hide',
        priceToggleTitle: 'Show IKEA Shark Price Label',
        priceToggleSub: 'Customize price, title & caption',
        pricePlaceholder: 'Price',
        titlePlaceholder: 'Product Name',
        subtitlePlaceholder: 'Fun Caption',
        quickPriceLabel: '⚡ Presets',
        pricelessBtn: 'Priceless 💖',
        pricelessVal: 'PRICELESS',
        camHelpTitle: 'Camera Helper',
        camHelpReasonDefault: '⚠️ Live camera stream is unavailable in this window.',
        camHelpBody: 'Tap "Use Native Camera" below to snap a photo — Shaku AI will still auto-fit the Shark AR Headgear!',
        camHelpShootBtn: 'Use Phone Camera (100% Works)',
        camHelpGalleryBtn: '🖼️ Pick from Photos',
        camHelpRetryBtn: '🔄 Retry Live Cam',
        exportTitle: 'All Set ·',
        exportHint: '📱 9:16 IG Story ready! Tap "Share to IG" or long-press to save',
        shareIgBtn: 'Share to IG / Story',
        downloadPngBtn: 'Download PNG (1080×1920)',
        copyImgBtn: '📋 Copy Image',
        continueEditBtn: '← Keep Editing',
        meatballSupportMini: '🧆 Treat Shaku to a Meatball (HK$5 · PayMe)',
        tipModalTitle: 'Treat Shaku to a Meatball!',
        tipModalBadge: '🇸🇪 Swedish Meatball Fuel',
        tipModalHeadline: 'Your photo is ready! 🎉',
        tipModalBody: 'Love Shaku-cam? Treat our shark to a HK$5 Swedish meatball via PayMe to help keep this studio free and packed with new themes!',
        tipPayMeBtn: 'One-Tap PayMe · Treat Shaku (HK$5)',
        tipPayMeNote: '🔒 Official HSBC PayMe link · 100% optional',
        tipLaterBtn: 'Maybe next time 🦈',
        toastPayMeThanks: 'Thank you for treating Shaku! Clapping fins in joy 🥹🦈💖',
        reviewPrefix: '🦈 Review: ',
        fourCutMaskLabel: '🎞️ 4-Cut 4:3 Landscape Frame',
        arDemoTrack: '🎭 Demo Tracking',
        arPhotoTrack: '✨ Photo Face Fit',
        arLoading: '⏳ Loading AI Face Tracker...',
        arTrackingN: '✨ AI Tracking ({n} faces)',
        arNativeN: '✨ Tracking ({n} faces)',
        arLooking: '👀 Looking for faces...',
        toastVoiceMuted: 'Voice coach muted',
        toastVoiceSwitched: 'Voice switched to {name}',
        toastHeadgearOn: '🦈 Shark AR Headgear ON!',
        toastKeepSharkOn: '📸 Buddy Mode ON: Shaku joins your photo!',
        toastKeepSharkOff: 'Buddy Mode OFF',
        toastRandomPose: 'Random Pose: {emoji} {name}',
        toastTimer: 'Timer: {label}',
        toastFourCutDone: '🎉 All 4 shots done! Opening editor...',
        toastFourCutReady: '🎉 4 shots ready! Tap "✨ Edit" at top-right!',
        toastDemoMode: 'Switched to Demo Studio',
        toastPinchScale: '📏 Shark AR Size: {pct}%',
        toastLangSwitched: 'Switched UI to English'
    }
};

function t(key, vars = null) {
    const dict = I18N[uiLang] || I18N.zh;
    let str = dict[key] !== undefined ? dict[key] : (I18N.zh[key] || key);
    if (vars) {
        Object.keys(vars).forEach(k => {
            str = str.replaceAll(`{${k}}`, String(vars[k]));
        });
    }
    return str;
}

function getPoseName(pose) {
    if (!pose) return '';
    return uiLang === 'en' ? (pose.nameEn || pose.name) : pose.name;
}

function getPoseSpokenName(pose, lang = voiceLang) {
    if (!pose) return '';
    return lang === 'en' ? (pose.nameEn || pose.name) : pose.name;
}

function getPoseTag(pose) {
    return uiLang === 'en' ? (pose.tagEn || pose.tag) : pose.tag;
}

function getPoseCue(pose) {
    return uiLang === 'en' ? (pose.cueEn || pose.cue) : pose.cue;
}

function getPoseSteps(pose) {
    return uiLang === 'en' ? (pose.stepsEn || pose.steps) : pose.steps;
}

function getPoseSpeech(pose, lang = voiceLang) {
    if (!pose) return '';
    if (typeof pose.speech === 'string') return pose.speech;
    return pose.speech[lang] || pose.speech.yue || pose.speech.en || '';
}

function getPoseDisplaySpeech(pose) {
    if (!pose) return '';
    if (uiLang === 'en') return getPoseSpeech(pose, 'en');
    return getPoseSpeech(pose, voiceLang === 'cmn' ? 'cmn' : 'yue');
}

function getFilterName(f) {
    return uiLang === 'en' ? (f.nameEn || f.name) : f.name;
}

function getThemeName(th) {
    return uiLang === 'en' ? (th.nameEn || th.name) : th.name;
}

function getThemeShortName(th) {
    return uiLang === 'en' ? (th.shortEn || th.nameEn || th.name) : (th.shortZh || th.name);
}

function getStickerName(s) {
    return uiLang === 'en' ? (s.nameEn || s.name) : s.name;
}

function getHeadgearLabel(h) {
    return uiLang === 'en' ? (h.labelEn || h.label) : h.label;
}

function getRandomReview() {
    const arr = uiLang === 'en' ? REVIEWS_EN : REVIEWS;
    return arr[Math.floor(Math.random() * arr.length)];
}

function detectDeviceLanguages() {
    const rawList = (typeof navigator !== 'undefined' && navigator.languages && navigator.languages.length)
        ? navigator.languages
        : [typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'zh-HK'];
    const langs = rawList.map(l => String(l || '').toLowerCase());
    const primary = langs[0] || 'zh-hk';

    if (primary.startsWith('zh') || primary.startsWith('yue')) {
        uiLang = 'zh';
        if (primary.includes('hk') || primary.includes('mo') || primary.includes('yue')) {
            voiceLang = 'yue';
        } else {
            voiceLang = 'cmn';
        }
    } else {
        uiLang = 'en';
        voiceLang = 'en';
    }
    voiceEnabled = true;
}

function refreshSpeechVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
        cachedSpeechVoices = window.speechSynthesis.getVoices() || [];
    } catch (e) {}
    return cachedSpeechVoices;
}

function getVoiceAudioEl() {
    if (typeof document === 'undefined') return null;
    return document.getElementById('shakuVoiceAudio');
}

function getVoiceClipUrl(langKey, clipKey) {
    const safeLang = VOICE_PROFILES[langKey] ? langKey : 'yue';
    return `assets/voice/${safeLang}/${clipKey}.m4a?v=${VOICE_ASSET_VER}`;
}

function preloadCountdownVoices(langKey) {
    const safeLang = VOICE_PROFILES[langKey] ? langKey : 'yue';
    if (preloadedVoiceLangs[safeLang] || typeof fetch !== 'function') return;
    preloadedVoiceLangs[safeLang] = true;
    const keys = ['welcome', 'count_3', 'count_2', 'count_1', 'cheese', 'shot_good', 'shot_1', 'shot_2', 'shot_3', 'shot_4'];
    keys.forEach(k => {
        try { fetch(getVoiceClipUrl(safeLang, k)).catch(() => {}); } catch (e) {}
    });
}

function primeVoiceAudioOnGesture() {
    const audio = getVoiceAudioEl();
    if (!audio || voiceAudioUnlocked) return;
    // Only prime with tiny silent WAV if no real clip is currently loaded/playing
    if (!audio.paused || (audio.getAttribute && audio.getAttribute('data-clip'))) return;
    try {
        audio.muted = false;
        audio.volume = 1.0;
        audio.src = SILENT_WAV_DATA_URI;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
            p.then(() => { voiceAudioUnlocked = true; }).catch(() => {});
        } else {
            voiceAudioUnlocked = true;
        }
    } catch (e) {}
}

function initSpeechEngine() {
    setAudioSessionPlayback();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        refreshSpeechVoices();
        try {
            if ('onvoiceschanged' in window.speechSynthesis) {
                window.speechSynthesis.onvoiceschanged = refreshSpeechVoices;
            }
        } catch (e) {}
    }
    try {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                setAudioSessionPlayback();
                if (window.speechSynthesis && window.speechSynthesis.paused) {
                    window.speechSynthesis.resume();
                }
            }
        });
        // Prime single HTML5 <audio> element on first iPhone touch so timed 4-cut audio works 100%
        const onFirstTouch = () => {
            setAudioSessionPlayback();
            primeVoiceAudioOnGesture();
            preloadCountdownVoices(voiceLang);
            refreshSpeechVoices();
        };
        document.addEventListener('touchstart', onFirstTouch, { passive: true, capture: true, once: true });
    } catch (e) {}
}

function unlockSpeechEngine() {
    setAudioSessionPlayback();
    preloadCountdownVoices(voiceLang);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        refreshSpeechVoices();
        try {
            if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        } catch (e) {}
    }
}

function pickBestVoice(langKey) {
    const voices = cachedSpeechVoices.length ? cachedSpeechVoices : refreshSpeechVoices();
    if (!voices || !voices.length) return null;

    // Normalize and prefer local OS voices (instant, reliable on iOS/macOS/Android), skipping iOS novelty voices
    const list = voices
        .filter(v => !IOS_NOVELTY_VOICE_RE.test(String(v.name || '')))
        .map(v => ({
            v,
            local: Boolean(v.localService),
            lang: String(v.lang || '').toLowerCase().replace('_', '-'),
            name: String(v.name || '').toLowerCase()
        }));
    const sorted = [...list].sort((a, b) => Number(b.local) - Number(a.local));

    if (langKey === 'yue') {
        const match =
            sorted.find(x => (x.lang === 'zh-hk' || x.lang === 'zh-hant-hk' || x.lang.startsWith('yue')) && (x.name.includes('sinji') || x.name.includes('sin-ji'))) ||
            sorted.find(x => x.lang === 'zh-hk' || x.lang.startsWith('yue') || x.lang === 'zh-hant-hk') ||
            sorted.find(x => x.lang.includes('-hk') || x.name.includes('sinji') || x.name.includes('sin-ji') || x.name.includes('cantonese') || x.name.includes('hong kong'));
        return match ? match.v : null;
    }
    if (langKey === 'cmn') {
        const match =
            sorted.find(x => (x.lang === 'zh-cn' || x.lang === 'zh-hans-cn') && (x.name.includes('tingting') || x.name.includes('ting-ting'))) ||
            sorted.find(x => x.lang === 'zh-cn' || x.lang.startsWith('cmn') || x.lang === 'zh-hans-cn') ||
            sorted.find(x => x.name.includes('tingting') || x.name.includes('ting-ting') || x.name.includes('meijia')) ||
            sorted.find(x => x.lang.startsWith('zh') && !x.lang.includes('hk') && !x.lang.includes('yue'));
        return match ? match.v : null;
    }
    const match =
        sorted.find(x => x.lang === 'en-us' && (x.name.includes('samantha') || x.name.includes('siri') || x.name.includes('alex') || x.name.includes('google'))) ||
        sorted.find(x => (x.lang === 'en-gb' || x.lang === 'en-au') && (x.name.includes('daniel') || x.name.includes('karen') || x.name.includes('serena'))) ||
        sorted.find(x => x.lang === 'en-us' || x.lang === 'en-gb') ||
        sorted.find(x => x.lang.startsWith('en'));
    return match ? match.v : null;
}

function showSharkSpeechCaption(text, durationMs = 3800) {
    const hintText = document.getElementById('poseHintText');
    const pillInner = document.getElementById('poseHintPillInner');
    const speakerIcon = document.getElementById('poseHintSpeaker');
    if (!hintText) return;

    hintText.textContent = text;
    if (pillInner) {
        pillInner.classList.add('border-ikeaYellow', 'bg-ikeaBlue/85');
        pillInner.classList.remove('border-ikeaYellow/60');
    }
    if (speakerIcon) {
        speakerIcon.textContent = '🗣️';
        speakerIcon.classList.add('animate-pulse');
    }
    clearTimeout(speechCaptionTimer);
    speechCaptionTimer = setTimeout(clearSharkSpeechCaption, durationMs);
}

function clearSharkSpeechCaption() {
    clearTimeout(speechCaptionTimer);
    speechCaptionTimer = null;
    const hintText = document.getElementById('poseHintText');
    const pillInner = document.getElementById('poseHintPillInner');
    const speakerIcon = document.getElementById('poseHintSpeaker');
    if (hintText && typeof POSES !== 'undefined') {
        const pose = POSES.find(p => p.id === currentPoseId) || POSES[0];
        if (pose) hintText.textContent = `${getPoseName(pose)} · ${getPoseCue(pose)}`;
    }
    if (pillInner) {
        pillInner.classList.remove('bg-ikeaBlue/85');
        pillInner.classList.add('border-ikeaYellow/60');
    }
    if (speakerIcon) {
        speakerIcon.textContent = voiceEnabled ? '🔊' : '🔇';
        speakerIcon.classList.remove('animate-pulse');
    }
}

function stopAllVoiceOutput() {
    const audio = getVoiceAudioEl();
    if (audio) {
        try {
            audio.onended = null;
            audio.onerror = null;
            audio.pause();
        } catch (e) {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
    }
}

function speakCoach(text, force = false, langOverride = null, options = {}) {
    const onDone = typeof options.onDone === 'function' ? options.onDone : null;
    if (!text) {
        if (onDone) onDone();
        return;
    }
    if (!force && !voiceEnabled) {
        if (onDone) onDone();
        return;
    }

    // Show live Shark Coach speech caption on camera screen
    if (!options.silentCaption) {
        showSharkSpeechCaption(text, Math.max(2600, Math.min(6200, text.length * 220)));
    }

    setAudioSessionPlayback();
    const langKey = langOverride || voiceLang || 'yue';
    const profile = VOICE_PROFILES[langKey] || VOICE_PROFILES.yue;
    const ios = isIOSDevice();
    const reqId = ++speechReqSeq;
    const clipKey = options.clipKey || null;

    if (options.isWelcome) {
        welcomeSpeechState = {
            text,
            lang: langKey,
            clipKey: clipKey || 'welcome',
            startedAt: Date.now(),
            ended: false,
            interrupted: false,
            recovered: false
        };
    }

    let doneCalled = false;
    const fireDone = () => {
        if (doneCalled) return;
        doneCalled = true;
        if (onDone) onDone();
    };

    const runWebSpeechFallback = () => {
        if (reqId !== speechReqSeq) {
            fireDone();
            return;
        }
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            fireDone();
            return;
        }

        const runUtterance = (usePickedVoice) => {
            if (reqId !== speechReqSeq) {
                fireDone();
                return;
            }
            try {
                const synth = window.speechSynthesis;
                if (synth.paused) synth.resume();

                const u = new SpeechSynthesisUtterance(text);
                u.rate = ios ? 1.0 : profile.rate;
                u.pitch = ios ? 1.0 : profile.pitch;
                u.volume = 1.0;

                const best = usePickedVoice ? pickBestVoice(langKey) : null;
                if (best) {
                    u.voice = best;
                    u.lang = best.lang || profile.bcp47;
                } else {
                    u.lang = profile.bcp47;
                }

                let started = false;
                let startWatchdog = null;
                window._shakuActiveUtterance = u;

                u.onstart = () => {
                    started = true;
                    speechUnlockedOnIOS = true;
                    clearTimeout(startWatchdog);
                };
                u.onend = () => {
                    clearTimeout(startWatchdog);
                    if (window._shakuActiveUtterance === u) window._shakuActiveUtterance = null;
                    if (options.isWelcome) welcomeSpeechState.ended = true;
                    if (reqId === speechReqSeq && !options.silentCaption) {
                        clearTimeout(speechCaptionTimer);
                        speechCaptionTimer = setTimeout(clearSharkSpeechCaption, 700);
                    }
                    fireDone();
                };
                u.onerror = (ev) => {
                    clearTimeout(startWatchdog);
                    if (window._shakuActiveUtterance === u) window._shakuActiveUtterance = null;
                    const errCode = ev && ev.error ? String(ev.error) : '';
                    if (options.isWelcome && (errCode === 'interrupted' || errCode === 'canceled')) {
                        welcomeSpeechState.interrupted = true;
                    }
                    if (usePickedVoice && best && reqId === speechReqSeq && errCode !== 'canceled' && errCode !== 'interrupted') {
                        runUtterance(false);
                        return;
                    }
                    fireDone();
                };

                synth.speak(u);
                if (!ios) speechUnlockedOnIOS = true;

                if (ios && usePickedVoice && best) {
                    startWatchdog = setTimeout(() => {
                        if (!started && reqId === speechReqSeq && !synth.speaking) {
                            try { synth.cancel(); } catch (e) {}
                            setTimeout(() => runUtterance(false), 60);
                        }
                    }, 750);
                }
            } catch (e) {
                fireDone();
            }
        };

        try {
            const synth = window.speechSynthesis;
            if (synth.paused) synth.resume();
            const wasBusy = Boolean(synth.speaking || synth.pending);
            if (wasBusy) {
                synth.cancel();
                if (ios && speechUnlockedOnIOS) {
                    setTimeout(() => runUtterance(true), 75);
                    return;
                }
            }
            runUtterance(true);
        } catch (e) {
            fireDone();
        }
    };

    // PRIMARY ENGINE: Native HTML5 <audio> M4A clip (100% reliable on iPhone Safari, Silent Mode, Live Camera & in-app browsers!)
    const audio = clipKey ? getVoiceAudioEl() : null;
    if (audio && clipKey) {
        try {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                    window.speechSynthesis.cancel();
                }
            }
        } catch (e) {}

        try {
            let fellBack = false;
            const fallbackOnce = () => {
                if (fellBack || reqId !== speechReqSeq) return;
                fellBack = true;
                runWebSpeechFallback();
            };

            audio.onended = () => {
                if (reqId !== speechReqSeq) return;
                if (options.isWelcome) welcomeSpeechState.ended = true;
                if (!options.silentCaption) {
                    clearTimeout(speechCaptionTimer);
                    speechCaptionTimer = setTimeout(clearSharkSpeechCaption, 650);
                }
                fireDone();
            };
            audio.onerror = () => {
                if (reqId !== speechReqSeq) return;
                fallbackOnce();
            };

            audio.muted = false;
            audio.volume = 1.0;
            if (audio.setAttribute) audio.setAttribute('data-clip', clipKey);
            audio.src = getVoiceClipUrl(langKey, clipKey);
            if (typeof audio.load === 'function') audio.load();

            const playPromise = audio.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.then(() => {
                    voiceAudioUnlocked = true;
                }).catch(() => {
                    if (options.isWelcome) welcomeSpeechState.interrupted = true;
                    fallbackOnce();
                });
            } else {
                voiceAudioUnlocked = true;
            }
            return;
        } catch (e) {
            runWebSpeechFallback();
            return;
        }
    }

    // Fallback for any ad-hoc dynamic text without a pre-recorded clip
    runWebSpeechFallback();
}

// Re-assert audio playback session & recover welcome speech if iOS getUserMedia interrupted it
function recoverSpeechAfterCameraStart() {
    setAudioSessionPlayback();
    preloadCountdownVoices(voiceLang);
    if (!voiceEnabled || !isIOSDevice()) return;

    const now = Date.now();
    const recentlyWelcomed = welcomeSpeechState.text && (now - welcomeSpeechState.startedAt) < 5500;
    if (!recentlyWelcomed || welcomeSpeechState.ended || welcomeSpeechState.recovered) return;

    welcomeSpeechState.recovered = true;
    const audio = getVoiceAudioEl();
    const audioIsPlaying = Boolean(audio && !audio.paused && !audio.ended);
    const synthIsSpeaking = Boolean(typeof window !== 'undefined' && window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending));

    if (welcomeSpeechState.interrupted || (!audioIsPlaying && !synthIsSpeaking)) {
        const replayText = welcomeSpeechState.text;
        const replayLang = welcomeSpeechState.lang;
        const replayClip = welcomeSpeechState.clipKey || 'welcome';
        setTimeout(() => {
            if (!voiceEnabled) return;
            const camScreen = document.getElementById('cameraScreen');
            if (!camScreen || camScreen.classList.contains('hidden')) return;
            const a = getVoiceAudioEl();
            if (!a || a.paused || a.ended) {
                speakCoach(replayText, false, replayLang, { clipKey: replayClip });
            }
        }, 380);
    }
}

// Backwards-compatible alias
function speakCantonese(text, force = false) {
    speakCoach(text, force);
}

function resolveVoiceClipKey(cmd, params = {}) {
    if (cmd === 'welcome') return 'welcome';
    if (cmd === 'shotStart') return `shot_${Math.min(4, Math.max(1, Number(params.num) || 1))}`;
    if (cmd === 'countdown') return `count_${Math.min(5, Math.max(1, Number(params.n) || 1))}`;
    if (cmd === 'cheese') return 'cheese';
    if (cmd === 'shotGood') return 'shot_good';
    if (cmd === 'allDone') return 'all_done';
    if (cmd === 'headgearOn') return 'headgear_on';
    if (cmd === 'keepSharkOn') return 'keep_shark_on';
    if (cmd === 'randomPose' && params.poseId) return `pose_${params.poseId}`;
    return null;
}

function speakCoachCommand(cmd, params = {}, force = false, options = {}) {
    const entry = VOICE_SCRIPTS[cmd];
    if (!entry) {
        if (options && typeof options.onDone === 'function') options.onDone();
        return;
    }
    const fn = entry[voiceLang] || entry.yue;
    if (typeof fn === 'function') {
        const clipKey = (options && options.clipKey) || resolveVoiceClipKey(cmd, params);
        speakCoach(fn(params), force, null, Object.assign({}, options, { clipKey }));
    } else if (options && typeof options.onDone === 'function') {
        options.onDone();
    }
}

function updateVoiceCoachUI() {
    const prof = VOICE_PROFILES[voiceLang] || VOICE_PROFILES.yue;
    document.querySelectorAll('.voice-icon').forEach(el => {
        el.textContent = voiceEnabled ? '🔊' : '🔇';
    });

    const modeLabel = document.getElementById('modeVoiceLabel');
    if (modeLabel) {
        modeLabel.textContent = voiceEnabled
            ? (uiLang === 'en' ? prof.btnEn : prof.btnZh)
            : (uiLang === 'en' ? 'Muted' : '語音靜音');
    }

    const camVoiceBadge = document.getElementById('camVoiceLangTag');
    if (camVoiceBadge) {
        camVoiceBadge.textContent = voiceEnabled
            ? (uiLang === 'en' ? prof.shortEn : prof.shortZh)
            : '';
    }

    const hintSpeaker = document.getElementById('poseHintSpeaker');
    if (hintSpeaker && !speechCaptionTimer) {
        hintSpeaker.textContent = voiceEnabled ? '🔊' : '🔇';
    }

    const iosHintBox = document.getElementById('iosVoiceHintBox');
    if (iosHintBox) {
        iosHintBox.classList.toggle('hidden', !isIOSDevice());
    }

    ['yue', 'cmn', 'en', 'off'].forEach(key => {
        const btn = document.getElementById(`voiceLangBtn-${key}`);
        if (!btn) return;
        const active = (key === 'off' && !voiceEnabled) || (voiceEnabled && voiceLang === key);
        btn.className = active
            ? 'flex-1 py-1.5 px-1.5 rounded-xl text-[11px] font-black bg-ikeaYellow text-ikeaBlue shadow whitespace-nowrap transition-all'
            : 'flex-1 py-1.5 px-1.5 rounded-xl text-[11px] font-black bg-white/15 text-white hover:bg-white/25 whitespace-nowrap transition-all';
    });
}

function setVoiceLang(langKey, announce = true) {
    unlockSpeechEngine();
    if (langKey === 'off') {
        voiceEnabled = false;
        stopAllVoiceOutput();
        clearSharkSpeechCaption();
        updateVoiceCoachUI();
        if (announce) showToast(t('toastVoiceMuted'), '🔇');
        return;
    }
    voiceLang = VOICE_PROFILES[langKey] ? langKey : 'yue';
    voiceEnabled = true;
    preloadCountdownVoices(voiceLang);
    updateVoiceCoachUI();

    // Update displayed tip text if pose screen is active
    const pose = POSES.find(p => p.id === currentPoseId) || POSES[0];
    const speechEl = document.getElementById('drawerSpeechText');
    if (speechEl && pose) speechEl.textContent = getPoseDisplaySpeech(pose);

    if (announce) {
        const prof = VOICE_PROFILES[voiceLang];
        const label = uiLang === 'en' ? prof.btnEn : prof.btnZh;
        showToast(t('toastVoiceSwitched', { name: label }), prof.flag);
        speakCoach(prof.greet, true, voiceLang, { clipKey: 'greet' });
    }
}

function cycleVoiceCoach() {
    const order = ['yue', 'cmn', 'en', 'off'];
    const cur = voiceEnabled ? voiceLang : 'off';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    setVoiceLang(next, true);
}

// Keep legacy handler name working
function toggleVoiceCoach() {
    cycleVoiceCoach();
}

function toggleUILang() {
    uiLang = uiLang === 'zh' ? 'en' : 'zh';
    applyUILanguage(true);
    showToast(t('toastLangSwitched'), uiLang === 'en' ? '🌐' : '🇭🇰');
}

function applyUILanguage(userInitiated = false) {
    document.documentElement.lang = uiLang === 'en' ? 'en' : 'zh-HK';
    document.title = uiLang === 'en' ? 'Shaku-cam · Shark Photo Booth' : '鯊魚影相館 Shaku-cam';

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.placeholder = t(key);
    });

    const uiLangBtn = document.getElementById('modeLangBtn');
    if (uiLangBtn) {
        uiLangBtn.textContent = uiLang === 'en' ? '中文' : 'EN';
    }

    // Update default price-tag input text if still at default value
    const titleEl = document.getElementById('inputTitle');
    const subEl = document.getElementById('inputSubtitle');
    if (titleEl && (titleEl.value === 'Shaku 限量版' || titleEl.value === 'Shaku Limited')) {
        titleEl.value = uiLang === 'en' ? 'Shaku Limited' : 'Shaku 限量版';
    }
    if (subEl && (subEl.value === '全場最可愛 · 鯊魚認證!' || subEl.value === 'Cutest Shark Certified!')) {
        subEl.value = uiLang === 'en' ? 'Cutest Shark Certified!' : '全場最可愛 · 鯊魚認證!';
    }
    const pricelessBtn = document.getElementById('btnQuickPriceless');
    if (pricelessBtn) {
        pricelessBtn.setAttribute('onclick', `setQuickPrice('${t('pricelessVal')}')`);
    }

    // Update timer label
    const timerEl = document.getElementById('timerLabel');
    if (timerEl) {
        timerEl.textContent = timerSeconds === 0 ? t('timerInstant') : t('timerSec', { n: timerSeconds });
    }

    // Update camera status badge
    if (typeof updateCameraStatusBadge === 'function') updateCameraStatusBadge();

    // Update dynamic UI strips
    updateVoiceCoachUI();
    if (typeof renderHeadgearStyleButtons === 'function') renderHeadgearStyleButtons();
    if (typeof renderDrawerLiveStickerStrip === 'function') renderDrawerLiveStickerStrip();
    if (typeof renderDrawerFilterStrip === 'function') renderDrawerFilterStrip();
    if (typeof selectPose === 'function') selectPose(currentPoseId, false);
    if (typeof updateLayoutButtonsUI === 'function') updateLayoutButtonsUI();
    if (typeof updateExpandButtonLabel === 'function') updateExpandButtonLabel();

    const editorScreen = document.getElementById('editorScreen');
    if (editorScreen && !editorScreen.classList.contains('hidden')) {
        if (typeof renderEditorFilterButtons === 'function') renderEditorFilterButtons();
        if (typeof renderEditorThemeButtons === 'function') renderEditorThemeButtons();
        if (typeof renderStickerPicker === 'function') renderStickerPicker();
        if (typeof renderEditorCanvas === 'function') renderEditorCanvas(true);
    }

    // Sync active drawer title if open
    if (userInitiated && activeDrawerTab) {
        const titles = {
            pose: t('drawerPoseTitle'),
            ar: t('drawerArTitle'),
            assist: t('drawerAssistTitle'),
            tip: t('drawerTipTitle')
        };
        const dt = document.getElementById('drawerTitle');
        if (dt) dt.textContent = titles[activeDrawerTab] || '';
    }
}
