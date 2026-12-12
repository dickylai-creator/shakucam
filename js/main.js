// ==========================================
// APP INITIALIZATION
// ==========================================
const LANDING_POSES = ['peace', 'cheek', 'heart', 'glance', 'party'];
let landingPoseIdx = 0;

function renderLandingMascot() {
    const el = document.getElementById('landingMascot');
    if (!el) return;
    const poseId = LANDING_POSES[landingPoseIdx % LANDING_POSES.length];
    el.innerHTML = getSharkPoseSVG(poseId, 'hero', true);
}

function startLandingMascotShow() {
    renderLandingMascot();
    setInterval(() => {
        const modeScreen = document.getElementById('modeScreen');
        if (modeScreen && !modeScreen.classList.contains('hidden')) {
            landingPoseIdx = (landingPoseIdx + 1) % LANDING_POSES.length;
            renderLandingMascot();
        }
    }, 2000);
}

window.onload = function() {
    startLandingMascotShow();
    renderHeadgearStyleButtons();
    renderDrawerLiveStickerStrip();
    renderDrawerFilterStrip();
    selectPose('cheek', false);
    setupCameraCanvasStickerDragging();
    setupEditorCanvasDragging();
    setupEditorDockDragging();
};
