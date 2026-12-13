// ==========================================
// 3. NAVIGATION & FULL-SCREEN CAMERA ENTRY
// ==========================================
function openModeScreen() {
    stopAutoSequence();
    closeDrawer();
    document.body.classList.remove('camera-locked');
    document.getElementById('modeScreen').classList.remove('hidden');
    document.getElementById('cameraScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.remove('flex');
}

function enterCameraMode(mode) {
    unlockSpeechEngine();
    appMode = mode;
    capturedCanvases = [null, null, null, null];
    activeSlotIndex = 0;
    uploadedPhotoImg = null;
    uploadedPhotoFaces = [];
    liveStickers = [];
    selectedLiveStickerId = null;
    updateLiveStickerControlsUI();

    document.body.classList.add('camera-locked');
    document.getElementById('modeScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.remove('flex');
    document.getElementById('cameraScreen').classList.remove('hidden');

    const isFour = mode === 'fourcut';
    document.getElementById('fourCutFloatingBar').classList.toggle('hidden', !isFour);
    document.getElementById('btnAutoFourCut').classList.toggle('hidden', !isFour);
    document.getElementById('btnAutoFourCut').classList.toggle('flex', isFour);

    // Center pose overlay neatly inside the 4:3 window in 4-cut mode
    const centerOv = document.getElementById('centerOverlay');
    if (centerOv) {
        centerOv.style.top = isFour ? '50%' : '46%';
        centerOv.style.width = isFour ? 'min(74vw, 340px)' : 'min(88vw, 420px)';
        centerOv.style.height = isFour ? 'min(34dvh, 250px)' : 'min(56dvh, 420px)';
    }

    closeDrawer(); // Always start with drawers CLOSED for max camera view!
    if (isFour) {
        selectSlot(0);
        renderFourCutMiniSlots();
    } else {
        selectPose(currentPoseId, false);
    }

    if (voiceEnabled) {
        const activePose = POSES.find(p => p.id === currentPoseId) || POSES[0];
        speakCoachCommand('welcome', { pose: getPoseSpokenName(activePose) }, false, { isWelcome: true });
    }

    startRenderLoop();
    // Auto-attempt live camera silently so user gets real camera right away
    if (!isCameraActive) {
        startCamera(false);
    }
}

function returnToCamera() {
    document.body.classList.add('camera-locked');
    document.getElementById('editorScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.remove('flex');
    document.getElementById('cameraScreen').classList.remove('hidden');
    if (appMode === 'fourcut') renderFourCutMiniSlots();
}

function openEditor() {
    closeDrawer();
    swapSourceSlotIdx = null;
    document.body.classList.remove('camera-locked');
    document.getElementById('cameraScreen').classList.add('hidden');
    document.getElementById('editorScreen').classList.remove('hidden');
    document.getElementById('editorScreen').classList.add('flex');

    document.getElementById('editorLayoutBar').classList.toggle('hidden', appMode !== 'fourcut');
    const slotsWrap = document.getElementById('editorFourCutSlotsWrap');
    if (slotsWrap) slotsWrap.classList.toggle('hidden', appMode !== 'fourcut');
    document.getElementById('editorScoreNum').textContent = Math.floor(Math.random() * 5) + 95;
    const review = getRandomReview();
    document.getElementById('editorReviewPill').textContent = `${t('reviewPrefix')}${review}`;

    switchEditorTab('sticker', true);
    if (typeof syncFilterIntensityUI === 'function') syncFilterIntensityUI();
    renderEditorFilterButtons();
    renderEditorThemeButtons();
    renderStickerPicker();
    if (typeof renderEditorFourCutSlots === 'function') renderEditorFourCutSlots();
    if (typeof updateStickerUndoUI === 'function') updateStickerUndoUI();
    updateLayoutButtonsUI();
    renderEditorCanvas(true);
    window.scrollTo(0, 0);
}

async function toggleFullscreenMode() {
    try {
        if (!document.fullscreenElement) {
            if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
                return;
            }
        } else if (document.exitFullscreen) {
            await document.exitFullscreen();
            return;
        }
    } catch (e) {}
    showToast('📱 iPhone 撳「分享 → 加入主畫面」即可全螢幕隱藏網址列！', '⛶');
}

// ==========================================
// 4. COLLAPSIBLE FLOATING BOTTOM DRAWER
// ==========================================
function toggleDrawerTab(tab) {
    if (activeDrawerTab === tab) {
        closeDrawer();
        return;
    }
    activeDrawerTab = tab;
    const drawer = document.getElementById('floatingDrawer');
    drawer.classList.remove('hidden');

    const titles = {
        pose: t('drawerPoseTitle'),
        ar: t('drawerArTitle'),
        assist: t('drawerAssistTitle'),
        tip: t('drawerTipTitle')
    };
    document.getElementById('drawerTitle').textContent = titles[tab] || '';

    ['pose', 'ar', 'assist', 'tip'].forEach(t => {
        document.getElementById(`drawerTab-${t}`).classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`tabBtn-${t}`);
        btn.className = t === tab
            ? 'flex-1 py-1.5 px-2 rounded-full text-[11px] font-black bg-ikeaYellow text-ikeaBlue whitespace-nowrap shadow transition-all'
            : 'glass-pill flex-1 py-1.5 px-2 rounded-full text-[11px] font-black text-white whitespace-nowrap transition-all';
    });

    // Shift pose hint & live sticker controls cleanly above the open drawer
    const drawerHeight = drawer.offsetHeight || 160;
    const hintBottom = Math.max(286, drawerHeight + 134);
    document.getElementById('poseHintPill').style.bottom = `${hintBottom}px`;
    const ctrl = document.getElementById('liveStickerControls');
    if (ctrl) ctrl.style.bottom = `${hintBottom + 40}px`;
}

function closeDrawer() {
    activeDrawerTab = null;
    const drawer = document.getElementById('floatingDrawer');
    if (drawer) drawer.classList.add('hidden');
    ['pose', 'ar', 'assist', 'tip'].forEach(t => {
        const btn = document.getElementById(`tabBtn-${t}`);
        if (btn) btn.className = 'glass-pill flex-1 py-1.5 px-2 rounded-full text-[11px] font-black text-white whitespace-nowrap transition-all';
    });
    const hint = document.getElementById('poseHintPill');
    if (hint) hint.style.bottom = '136px';
    const ctrl = document.getElementById('liveStickerControls');
    if (ctrl) ctrl.style.bottom = '176px';
}

// ==========================================
// 13. TOAST & INIT
// ==========================================
let toastTimer = null;
function showToast(msg, icon = '🦈') {
    const box = document.getElementById('toastBox');
    document.getElementById('toastText').textContent = msg;
    document.getElementById('toastIcon').textContent = icon;
    box.classList.remove('opacity-0');
    box.classList.add('opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        box.classList.remove('opacity-100');
        box.classList.add('opacity-0');
    }, 2800);
}
