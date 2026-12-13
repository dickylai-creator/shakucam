// ==========================================
// APP INITIALIZATION (ROSIE RABBIT CAM)
// ==========================================
const LANDING_POSES = ['glance', 'peace', 'cheek', 'heart', 'party'];
let landingPoseIdx = 0;

function renderLandingMascot() {
    const el = document.getElementById('landingMascot');
    if (!el) return;
    const poseId = LANDING_POSES[landingPoseIdx % LANDING_POSES.length];
    el.innerHTML = getRosiePoseSVG(poseId, 'hero', true);
}

function startLandingMascotShow() {
    renderLandingMascot();
    setInterval(() => {
        const modeScreen = document.getElementById('modeScreen');
        if (modeScreen && !modeScreen.classList.contains('hidden')) {
            landingPoseIdx = (landingPoseIdx + 1) % LANDING_POSES.length;
            renderLandingMascot();
        }
    }, 2200);
}

window.onload = function() {
    detectDeviceLanguages();
    initSpeechEngine();
    startLandingMascotShow();
    applyUILanguage(false);
    setupCameraCanvasStickerDragging();
    setupEditorCanvasDragging();
    setupEditorDockDragging();
};
