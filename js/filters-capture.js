// ==========================================
// 9. PIXEL-LEVEL IMAGEDATA FILTERS (8 FILTERS)
// ==========================================
let filterThumbCacheSrc = null;
let filterThumbCache = {};
let _softLightBlurCanvas = null;

function getFilterPreviewDataURL(filterId) {
    const src = capturedCanvases[0] || capturedCanvases.find(Boolean) || null;
    if (src !== filterThumbCacheSrc) {
        filterThumbCacheSrc = src;
        filterThumbCache = {};
    }
    if (filterThumbCache[filterId]) return filterThumbCache[filterId];

    const size = 96;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    if (src) {
        const scale = Math.max(size / src.width, size / src.height);
        const dw = src.width * scale;
        const dh = src.height * scale;
        ctx.drawImage(src, (size - dw) / 2, (size - dh) / 2, dw, dh);
    } else {
        // Colorful fallback mini studio preview if no photo captured yet
        const g = ctx.createLinearGradient(0, 0, size, size);
        g.addColorStop(0, '#93C5FD');
        g.addColorStop(0.55, '#FDE68A');
        g.addColorStop(1, '#FBCFE8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        drawPureCanvasShark(ctx, size * 0.5, size * 0.56, size * 0.55, 'normal');
    }

    applyPixelFilter(ctx, size, size, filterId);
    const url = c.toDataURL('image/jpeg', 0.85);
    filterThumbCache[filterId] = url;
    return url;
}

const FILTER_SWATCHES = {
    original: 'linear-gradient(135deg,#93C5FD,#FDE68A,#F9A8D4)',
    soft_light: 'linear-gradient(135deg,#FFFBEB,#FDE68A,#FBCFE8)',
    nordic: 'linear-gradient(135deg,#E0F2FE,#BAE6FD,#F0F9FF)',
    vintage: 'linear-gradient(135deg,#FDE68A,#D97706,#78350F)',
    pink: 'linear-gradient(135deg,#FCE7F3,#F472B6,#FBCFE8)',
    bw: 'linear-gradient(135deg,#F8FAFC,#64748B,#0F172A)',
    ocean: 'linear-gradient(135deg,#38BDF8,#0284C7,#0C4A6E)',
    vivid: 'linear-gradient(135deg,#FF4D9D,#FFDB00,#38BDF8)'
};

function renderDrawerFilterStrip() {
    const el = document.getElementById('drawerFilterStrip');
    if (!el) return;
    el.innerHTML = FILTERS.map(f => `
        <button onclick="setFilter('${f.id}')" class="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black transition-all flex items-center gap-1.5 ${
            currentFilter === f.id ? 'bg-ikeaYellow text-ikeaBlue shadow' : 'bg-white/15 text-white'
        }">
            <span class="w-3 h-3 rounded-full border border-white/80 shrink-0" style="background:${FILTER_SWATCHES[f.id] || '#FFF'}"></span>
            <span>${getFilterName(f)}</span>
        </button>
    `).join('');
}

function renderEditorFilterButtons() {
    const el = document.getElementById('editorFilterGrid');
    if (!el) return;
    el.innerHTML = FILTERS.map(f => {
        const active = currentFilter === f.id;
        const fname = getFilterName(f);
        return `
            <button onclick="setFilter('${f.id}')" class="p-1.5 rounded-2xl border transition-all active:scale-95 flex flex-col items-center gap-1 ${
                active
                    ? 'bg-gradient-to-b from-pink-100/95 to-white border-[#FF4D9D] ring-2 ring-[#FF4D9D]/45 shadow-md'
                    : 'bg-white/80 border-ikeaBlue/12 hover:bg-white shadow-sm'
            }">
                <div class="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shadow-inner border border-white/80">
                    <img src="${getFilterPreviewDataURL(f.id)}" alt="${fname}" class="w-full h-full object-cover pointer-events-none">
                    ${active ? '<span class="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF4D9D] text-white text-[9px] font-black flex items-center justify-center shadow">✓</span>' : ''}
                </div>
                <span class="text-[10px] font-black leading-tight text-center ${active ? 'text-[#E11D74]' : 'text-ikeaBlue'}">${fname}</span>
            </button>
        `;
    }).join('');
}

function syncFilterIntensityUI() {
    const bar = document.getElementById('filterIntensityBar');
    const slider = document.getElementById('filterIntensitySlider');
    const label = document.getElementById('filterIntensityLabel');
    if (bar) bar.classList.toggle('hidden', currentFilter === 'original');
    if (slider) slider.value = filterIntensity;
    if (label) label.textContent = `${filterIntensity}%`;
}

function updateFilterIntensity() {
    const slider = document.getElementById('filterIntensitySlider');
    if (!slider) return;
    filterIntensity = Math.max(0, Math.min(100, Number(slider.value) || 0));
    const label = document.getElementById('filterIntensityLabel');
    if (label) label.textContent = `${filterIntensity}%`;
    if (!document.getElementById('editorScreen').classList.contains('hidden')) {
        renderEditorCanvas(true);
    }
}

function setFilter(filterId) {
    currentFilter = filterId;
    syncFilterIntensityUI();
    renderDrawerFilterStrip();
    if (!document.getElementById('editorScreen').classList.contains('hidden')) {
        renderEditorFilterButtons();
        renderEditorCanvas(true);
    }
}

function applyPixelFilter(ctx, width, height, filterId, intensity = 100) {
    if (filterId === 'original' || intensity <= 0) return;
    const mix = Math.max(0, Math.min(1, intensity / 100));
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    const clamp = v => (v < 0 ? 0 : v > 255 ? 255 : v);

    for (let i = 0; i < d.length; i += 4) {
        const or = d[i], og = d[i + 1], ob = d[i + 2];
        let r = or, g = og, b = ob;
        if (filterId === 'soft_light') {
            // IG Soft Light Step 1: Lifted dreamy shadows + warm creamy portrait highlight glow
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = (lum + (r - lum) * 0.92) * 1.03 + 12;
            g = (lum + (g - lum) * 0.92) * 1.02 + 9;
            b = (lum + (b - lum) * 0.92) * 0.99 + 7;
        } else if (filterId === 'nordic') {
            r = (r - 128) * 1.06 + 136;
            g = (g - 128) * 1.06 + 140;
            b = (b - 128) * 1.08 + 150;
        } else if (filterId === 'vintage') {
            const nr = r * 0.96 + g * 0.16 + b * 0.04 + 14;
            const ng = r * 0.10 + g * 0.90 + b * 0.04 + 8;
            const nb = r * 0.04 + g * 0.10 + b * 0.72 + 4;
            r = nr; g = ng; b = nb;
        } else if (filterId === 'pink') {
            r = r * 1.08 + 20;
            g = g * 1.02 + 6;
            b = b * 1.05 + 14;
        } else if (filterId === 'bw') {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const c = (lum - 128) * 1.28 + 128;
            r = g = b = c;
        } else if (filterId === 'ocean') {
            r = r * 0.80;
            g = g * 1.04 + 6;
            b = b * 1.20 + 18;
        } else if (filterId === 'vivid') {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = (lum + (r - lum) * 1.48 - 128) * 1.12 + 132;
            g = (lum + (g - lum) * 1.48 - 128) * 1.12 + 132;
            b = (lum + (b - lum) * 1.48 - 128) * 1.12 + 132;
        }
        d[i] = clamp(mix < 1 ? (or + (r - or) * mix) : r);
        d[i + 1] = clamp(mix < 1 ? (og + (g - og) * mix) : g);
        d[i + 2] = clamp(mix < 1 ? (ob + (b - ob) * mix) : b);
    }
    ctx.putImageData(imgData, 0, 0);

    if (filterId === 'soft_light' && ctx.canvas) {
        // IG Soft Light Step 2: Optical soft-focus halation blended via Soft Light + delicate Screen bloom
        try {
            if (!_softLightBlurCanvas) _softLightBlurCanvas = document.createElement('canvas');
            const blurW = Math.max(48, Math.min(260, Math.round(width * 0.24)));
            const blurH = Math.max(48, Math.min(260, Math.round(height * 0.24)));
            if (_softLightBlurCanvas.width !== blurW || _softLightBlurCanvas.height !== blurH) {
                _softLightBlurCanvas.width = blurW;
                _softLightBlurCanvas.height = blurH;
            }
            const bctx = _softLightBlurCanvas.getContext('2d');
            if (bctx) {
                bctx.clearRect(0, 0, blurW, blurH);
                bctx.save();
                if ('filter' in bctx) bctx.filter = 'blur(3px) brightness(1.06)';
                bctx.drawImage(ctx.canvas, 0, 0, width, height, 0, 0, blurW, blurH);
                bctx.restore();

                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.globalCompositeOperation = 'soft-light';
                ctx.globalAlpha = 0.46 * mix;
                ctx.drawImage(_softLightBlurCanvas, 0, 0, blurW, blurH, 0, 0, width, height);

                ctx.globalCompositeOperation = 'screen';
                ctx.globalAlpha = 0.16 * mix;
                ctx.drawImage(_softLightBlurCanvas, 0, 0, blurW, blurH, 0, 0, width, height);
                ctx.restore();
            }
        } catch (e) {}
    }
}

// ==========================================
// 10. SHUTTER CAPTURE, COUNTDOWN & 4-CUT SEQUENCE
// ==========================================
function cycleTimer() {
    const order = [0, 3, 5];
    timerSeconds = order[(order.indexOf(timerSeconds) + 1) % order.length];
    const label = timerSeconds === 0 ? t('timerInstant') : t('timerSec', { n: timerSeconds });
    document.getElementById('timerLabel').textContent = label;
    showToast(t('toastTimer', { label }), '⏱️');
}

function playCountdownTone(isCheese = false) {
    try {
        if (typeof setAudioSessionPlayback === 'function') setAudioSessionPlayback();
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
            sharedAudioCtx = new AC();
        }
        if (sharedAudioCtx.state === 'suspended') {
            sharedAudioCtx.resume();
        }
        const ctx = sharedAudioCtx;
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isCheese ? 1046 : 660, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + (isCheese ? 0.14 : 0.08));
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + (isCheese ? 0.15 : 0.09));
    } catch (e) {}
}

function playShutterSound() {
    try {
        if (typeof setAudioSessionPlayback === 'function') setAudioSessionPlayback();
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
            sharedAudioCtx = new AC();
        }
        if (sharedAudioCtx.state === 'suspended') {
            sharedAudioCtx.resume();
        }
        const ctx = sharedAudioCtx;
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.28, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.09);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
}

function stopAutoSequence() {
    isAutoSequence = false;
    isCountingDown = false;
    clearTimeout(countdownTimerId);
    clearTimeout(fourCutStepTimerId);
    countdownTimerId = null;
    fourCutStepTimerId = null;
    const ov = document.getElementById('countdownOverlay');
    if (ov) {
        ov.classList.add('hidden');
        ov.classList.remove('flex');
    }
}

function cancelCountdownCapture() {
    stopAutoSequence();
    if (typeof stopAllVoiceOutput === 'function') stopAllVoiceOutput();
    if (typeof triggerHaptic === 'function') triggerHaptic(15);
    showToast(t('toastCancelled'), '✋');
}

function startAutoFourCutSequence() {
    if (isCountingDown) return;
    unlockSpeechEngine();
    closeDrawer();
    deselectLiveSticker();
    isAutoSequence = true;
    activeSlotIndex = 0;
    runNextFourCutShot();
}

function runNextFourCutShot() {
    if (!isAutoSequence) return;
    selectSlot(activeSlotIndex);
    const pose = POSES.find(x => x.id === fourCutPoses[activeSlotIndex]) || POSES[0];

    const startShotCountdown = () => {
        if (!isAutoSequence) return;
        runCountdownAndCapture(() => {
            if (!isAutoSequence) return;
            if (activeSlotIndex < 3) {
                if (voiceEnabled) {
                    setTimeout(() => {
                        if (isAutoSequence) speakCoachCommand('shotGood');
                    }, 320);
                }
                activeSlotIndex++;
                fourCutStepTimerId = setTimeout(runNextFourCutShot, voiceEnabled ? 1750 : 950);
            } else {
                isAutoSequence = false;
                if (voiceEnabled) {
                    setTimeout(() => speakCoachCommand('allDone'), 260);
                }
                showToast(t('toastFourCutDone'), '🎞️');
                fourCutStepTimerId = setTimeout(openEditor, 850);
            }
        });
    };

    if (!voiceEnabled) {
        fourCutStepTimerId = setTimeout(startShotCountdown, 150);
        return;
    }

    // Let iPhone finish reading the pose announcement before starting "3, 2, 1" (avoids iOS cancel() bug)
    let started = false;
    const goOnce = () => {
        if (started || !isAutoSequence) return;
        started = true;
        clearTimeout(safetyTimer);
        fourCutStepTimerId = setTimeout(startShotCountdown, 220);
    };
    const safetyTimer = setTimeout(goOnce, 2600);
    fourCutStepTimerId = safetyTimer;
    speakCoachCommand('shotStart', { num: activeSlotIndex + 1, pose: getPoseSpokenName(pose) }, false, { onDone: goOnce });
}

function triggerShutterCapture() {
    if (isCountingDown) return;
    unlockSpeechEngine();
    closeDrawer();
    deselectLiveSticker();
    isAutoSequence = false;
    runCountdownAndCapture(() => {
        if (appMode === 'single') {
            openEditor();
        } else {
            renderFourCutMiniSlots();
            if (capturedCanvases.every(c => c !== null)) {
                if (voiceEnabled) setTimeout(() => speakCoachCommand('allDone'), 260);
                showToast(t('toastFourCutReady'), '🎞️');
            } else {
                if (voiceEnabled) setTimeout(() => speakCoachCommand('shotGood'), 260);
                const nextEmpty = capturedCanvases.findIndex(c => c === null);
                if (nextEmpty !== -1) selectSlot(nextEmpty);
            }
        }
    });
}

function runCountdownAndCapture(onDone) {
    if (timerSeconds === 0) {
        if (voiceEnabled) speakCoachCommand('cheese');
        captureCurrentFrame();
        onDone();
        return;
    }
    isCountingDown = true;
    let count = timerSeconds;
    const ov = document.getElementById('countdownOverlay');
    const num = document.getElementById('countdownNumber');
    const slotPill = document.getElementById('countdownSlotPill');

    ov.classList.remove('hidden');
    ov.classList.add('flex');
    if (appMode === 'fourcut') {
        const p = POSES.find(x => x.id === fourCutPoses[activeSlotIndex]) || POSES[0];
        slotPill.textContent = t('slotCountPill', { n: activeSlotIndex + 1, pose: getPoseName(p) });
        slotPill.classList.remove('hidden');
    } else {
        slotPill.classList.add('hidden');
    }

    const tick = () => {
        if (!isCountingDown) return;
        num.textContent = count > 0 ? count : t('cheeseText');
        num.classList.remove('animate-count-pop');
        void num.offsetWidth;
        num.classList.add('animate-count-pop');

        if (count > 0) {
            playCountdownTone(false);
            if (voiceEnabled) speakCoachCommand('countdown', { n: count }, false, { silentCaption: true });
            count--;
            countdownTimerId = setTimeout(tick, 1020);
        } else {
            playCountdownTone(true);
            if (voiceEnabled) speakCoachCommand('cheese', {}, false, { silentCaption: true });
            countdownTimerId = setTimeout(() => {
                if (!isCountingDown) return;
                ov.classList.add('hidden');
                ov.classList.remove('flex');
                isCountingDown = false;
                captureCurrentFrame();
                onDone();
            }, 540);
        }
    };
    tick();
}

function captureCurrentFrame() {
    playShutterSound();
    if (typeof triggerHaptic === 'function') triggerHaptic(18);
    const flash = document.getElementById('shutterFlash');
    flash.classList.remove('animate-flash');
    void flash.offsetWidth;
    flash.classList.add('animate-flash');

    // Render an HD unfiltered frame (+ optional AR headgear & live stickers) so filters apply once in editor
    const camCanvas = document.getElementById('cameraCanvas');
    const baseW = camCanvas.width || 720;
    const baseH = camCanvas.height || 1280;
    const maxEdge = Math.max(baseW, baseH);
    const hdScale = maxEdge > 0 ? Math.min(1.65, 1360 / maxEdge) : 1;
    const capW = Math.round(baseW * hdScale);
    const capH = Math.round(baseH * hdScale);

    const cleanFrame = document.createElement('canvas');
    cleanFrame.width = capW;
    cleanFrame.height = capH;
    const cctx = cleanFrame.getContext('2d');
    drawCameraSourceToCanvas(cctx, capW, capH, performance.now(), false);
    if (sharkHeadgearEnabled) {
        const scaledFaces = trackedFaces.map(f => ({
            cx: f.cx * hdScale,
            cy: f.cy * hdScale,
            w: f.w * hdScale,
            h: f.h * hdScale,
            roll: f.roll || 0
        }));
        drawLayeredSharkHeadgears(cctx, scaledFaces, headgearStyle, headgearScale, headgearOffsetY * hdScale, capW, capH);
    }

    // Include live on-screen stickers cleanly without selection outline
    liveStickers.forEach(st => {
        drawStickerVector(cctx, st, capW, capH, false);
    });

    const raw = document.createElement('canvas');
    if (appMode === 'fourcut') {
        // Capture the exact 4:3 landscape window shown inside the viewfinder mask at HD 960x720
        const crop = getFourCutCropRect(capW, capH);
        raw.width = 960;
        raw.height = 720;
        const rctx = raw.getContext('2d');
        rctx.drawImage(cleanFrame, crop.x, crop.y, crop.w, crop.h, 0, 0, 960, 720);

        if (keepSharkInPhoto) {
            rctx.save();
            rctx.globalAlpha = Math.max(0.88, overlayOpacity);
            drawPureCanvasShark(rctx, 480, 360, 180 * overlayScale, currentPoseId === 'king' ? 'cool' : 'normal');
            rctx.restore();
        }
    } else {
        // Single mode preserves full viewfinder aspect ratio at crisp Retina HD (1280px long side)
        const longSide = 1280;
        const scale = longSide / Math.max(capW, capH);
        raw.width = Math.round(capW * scale);
        raw.height = Math.round(capH * scale);
        const rctx = raw.getContext('2d');
        rctx.drawImage(cleanFrame, 0, 0, raw.width, raw.height);

        if (keepSharkInPhoto) {
            rctx.save();
            rctx.globalAlpha = Math.max(0.88, overlayOpacity);
            const sharkSize = Math.min(raw.width, raw.height) * 0.25 * overlayScale;
            drawPureCanvasShark(rctx, raw.width / 2, raw.height * 0.46, sharkSize, currentPoseId === 'king' ? 'cool' : 'normal');
            rctx.restore();
        }
    }

    const idx = appMode === 'fourcut' ? activeSlotIndex : 0;
    capturedCanvases[idx] = raw;
}
