// ==========================================
// 2. APPLICATION STATE (ROSIE RABBIT CAM)
// ==========================================
let appMode = 'single'; // 'single' | 'fourcut'
let currentPoseId = 'cheek';
let fourCutPoses = ['cheek', 'peace', 'heart', 'king'];
let fourCutLayout = '1x4'; // '1x4' | '2x2'
let capturedCanvases = [null, null, null, null];
let activeSlotIndex = 0;

// UI & Overlay State
let activeDrawerTab = null; // null (closed by default!) | 'pose' | 'ar' | 'assist' | 'tip'
let overlayMode = 'rosie'; // 'rosie' | 'outline' | 'combo' | 'none'
let overlayOpacity = 0.72;
let overlayScale = 1.0;
let keepMascotInPhoto = false;
let voiceEnabled = true;

// Camera & Demo State
let isCameraActive = false;
let mediaStream = null;
let isMirrored = true;
let facingMode = 'user';
let uploadedPhotoImg = null;
let renderLoopRunning = false;
let fillLightMode = 'off'; // 'off' | 'warm' | 'pink'
let showRuleOfThirdsGrid = false;
let cameraExposure = 0; // -20 to +35 (%)

// Filter, Theme & Timer State
let currentFilter = 'original';
let filterIntensity = 100; // 0 to 100 (%)
let currentTheme = 'rosie_classic';
let timerSeconds = 3;
let isCountingDown = false;
let isAutoSequence = false;
let countdownTimerId = null;
let fourCutStepTimerId = null;

// AR Rosie Rabbit Plush Headgear & Persistent Multi-Face Tracker State
let rosieHeadgearEnabled = false;
let headgearStyle = 'classic'; // 'classic' | 'bow' | 'cool' | 'king' | 'sakura' | 'chef' | 'sleepy'
let headgearScale = 1.05;
let headgearOffsetY = 0;
let mpFaceDetector = null;
let mpImageDetector = null;
let mpLoading = false;
let mpFailed = false;
let nativeFaceDetector = null;
let trackedFaces = [];
let uploadedPhotoFaces = [];
let nextFaceId = 1;
let lastDetectTime = 0;
let lastMpTs = 0;
let lastVideoTime = -1;
let isDetectingFrame = false;

// Live Camera Stickers State
let liveStickers = [];
let selectedLiveStickerId = null;

// Editor Stickers, Export & Tool Drawer State
let activeEditorTab = null;
let activeStickerCategory = 'all'; // 'all' | 'xmas' | 'rosie' | 'y2k'
let editorStickers = [];
let stickerUndoStack = [];
let selectedStickerId = null;
let swapSourceSlotIdx = null;
let latestExportBlob = null;
