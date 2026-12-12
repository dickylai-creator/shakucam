// ==========================================
// APP INITIALIZATION
// ==========================================
window.onload = function() {
    document.getElementById('landingMascot').innerHTML = getSharkPoseSVG('cheek', true);
    renderHeadgearStyleButtons();
    renderDrawerLiveStickerStrip();
    renderDrawerFilterStrip();
    selectPose('cheek', false);
    setupCameraCanvasStickerDragging();
    setupEditorCanvasDragging();
};
