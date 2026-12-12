// ==========================================
// APP INITIALIZATION
// ==========================================
window.onload = function() {
    document.getElementById('landingMascot').innerHTML = getSharkPoseSVG('cheek', true, false);
    renderHeadgearStyleButtons();
    renderDrawerLiveStickerStrip();
    renderDrawerFilterStrip();
    selectPose('cheek', false);
    setupCameraCanvasStickerDragging();
    setupEditorCanvasDragging();
};
