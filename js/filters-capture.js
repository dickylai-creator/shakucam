// ==========================================
// 9. PIXEL-LEVEL IMAGEDATA FILTERS (7 FILTERS)
// ==========================================
function renderDrawerFilterStrip() {
    const el = document.getElementById('drawerFilterStrip');
    if (!el) return;
    el.innerHTML = FILTERS.map(f => `
        <button onclick="setFilter('${f.id}')" class="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black transition-all ${
            currentFilter === f.id ? 'bg-ikeaYellow text-ikeaBlue shadow' : 'bg-white/15 text-white'
        }">${f.name}</button>
    `).join('');
}

function renderEditorFilterButtons() {
    const el = document.getElementById('editorFilterGrid');
    if (!el) return;
    el.innerHTML = FILTERS.map(f => `
        <button onclick="setFilter('${f.id}')" class="shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full text-xs font-black border transition-all active:scale-95 ${
            currentFilter === f.id
                ? 'bg-gradient-to-r from-[#FF4D9D] to-[#FF7EB3] text-white border-white shadow-md'
                : 'bg-white/85 text-ikeaBlue border-ikeaBlue/15 hover:bg-white'
        }">${f.name}</button>
    `).join('');
}

function setFilter(filterId) {
    currentFilter = filterId;
    renderDrawerFilterStrip();
    if (!document.getElementById('editorScreen').classList.contains('hidden')) {
        renderEditorFilterButtons();
        renderEditorCanvas(true);
    }
}

function applyPixelFilter(ctx, width, height, filterId) {
    if (filterId === 'original') return;
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    const clamp = v => (v < 0 ? 0 : v > 255 ? 255 : v);

    for (let i = 0; i < d.length; i += 4) {
        let r = d[i], g = d[i + 1], b = d[i + 2];
        if (filterId === 'nordic') {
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
        d[i] = clamp(r);
        d[i + 1] = clamp(g);
        d[i + 2] = clamp(b);
    }
    ctx.putImageData(imgData, 0, 0);
}

// ==========================================
// 10. SHUTTER CAPTURE, COUNTDOWN & 4-CUT SEQUENCE
// ==========================================
function cycleTimer() {
    const order = [0, 3, 5];
    timerSeconds = order[(order.indexOf(timerSeconds) + 1) % order.length];
    document.getElementById('timerLabel').textContent = timerSeconds === 0 ? '即影' : `${timerSeconds}秒`;
    showToast(`倒數計時：${timerSeconds === 0 ? '即時影相' : timerSeconds + ' 秒'}`, '⏱️');
}

function playShutterSound() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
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
    document.getElementById('countdownOverlay').classList.add('hidden');
    document.getElementById('countdownOverlay').classList.remove('flex');
}

function startAutoFourCutSequence() {
    if (isCountingDown) return;
    closeDrawer();
    deselectLiveSticker();
    isAutoSequence = true;
    activeSlotIndex = 0;
    runNextFourCutShot();
}

function runNextFourCutShot() {
    if (!isAutoSequence) return;
    selectSlot(activeSlotIndex);
    runCountdownAndCapture(() => {
        if (!isAutoSequence) return;
        if (activeSlotIndex < 3) {
            activeSlotIndex++;
            setTimeout(runNextFourCutShot, 750);
        } else {
            isAutoSequence = false;
            showToast('🎉 四格全部影好晒！即刻進入編輯器！', '🎞️');
            setTimeout(openEditor, 550);
        }
    });
}

function triggerShutterCapture() {
    if (isCountingDown) return;
    closeDrawer();
    deselectLiveSticker();
    isAutoSequence = false;
    runCountdownAndCapture(() => {
        if (appMode === 'single') {
            openEditor();
        } else {
            renderFourCutMiniSlots();
            if (capturedCanvases.every(c => c !== null)) {
                showToast('🎉 4 格齊晒！撳右上「✨ 整靚相」開始編輯！', '🎞️');
            } else {
                const nextEmpty = capturedCanvases.findIndex(c => c === null);
                if (nextEmpty !== -1) selectSlot(nextEmpty);
            }
        }
    });
}

function runCountdownAndCapture(onDone) {
    if (timerSeconds === 0) {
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
        slotPill.textContent = `第 ${activeSlotIndex + 1} / 4 格 · ${p.name}`;
        slotPill.classList.remove('hidden');
    } else {
        slotPill.classList.add('hidden');
    }

    const tick = () => {
        if (!isCountingDown) return;
        num.textContent = count > 0 ? count : '茄子!';
        num.classList.remove('animate-count-pop');
        void num.offsetWidth;
        num.classList.add('animate-count-pop');

        if (count > 0) {
            if (voiceEnabled) speakCantonese(String(count));
            count--;
            setTimeout(tick, 920);
        } else {
            if (voiceEnabled) speakCantonese('茄子');
            setTimeout(() => {
                ov.classList.add('hidden');
                ov.classList.remove('flex');
                isCountingDown = false;
                captureCurrentFrame();
                onDone();
            }, 280);
        }
    };
    tick();
}

function captureCurrentFrame() {
    playShutterSound();
    const flash = document.getElementById('shutterFlash');
    flash.classList.remove('animate-flash');
    void flash.offsetWidth;
    flash.classList.add('animate-flash');

    // Render an unfiltered frame (+ optional AR headgear) so filters are applied once in the editor
    const camCanvas = document.getElementById('cameraCanvas');
    const cleanFrame = document.createElement('canvas');
    cleanFrame.width = camCanvas.width;
    cleanFrame.height = camCanvas.height;
    const cctx = cleanFrame.getContext('2d');
    drawCameraSourceToCanvas(cctx, cleanFrame.width, cleanFrame.height, performance.now(), false);
    if (sharkHeadgearEnabled) {
        trackedFaces.forEach(face => {
            drawSharkHeadgear(cctx, face, headgearStyle, headgearScale, headgearOffsetY);
        });
    }

    // Include live on-screen stickers cleanly without selection outline
    liveStickers.forEach(st => {
        drawStickerVector(cctx, st, cleanFrame.width, cleanFrame.height, false);
    });

    const raw = document.createElement('canvas');
    if (appMode === 'fourcut') {
        // Capture the exact 4:3 landscape window shown inside the viewfinder mask
        const crop = getFourCutCropRect(cleanFrame.width, cleanFrame.height);
        raw.width = 800;
        raw.height = 600;
        const rctx = raw.getContext('2d');
        rctx.drawImage(cleanFrame, crop.x, crop.y, crop.w, crop.h, 0, 0, 800, 600);

        if (keepSharkInPhoto) {
            rctx.save();
            rctx.globalAlpha = Math.max(0.88, overlayOpacity);
            drawPureCanvasShark(rctx, 400, 300, 150 * overlayScale, currentPoseId === 'king' ? 'cool' : 'normal');
            rctx.restore();
        }
    } else {
        // Single mode preserves full viewfinder aspect ratio (portrait stays portrait)
        const longSide = 960;
        const scale = longSide / Math.max(cleanFrame.width, cleanFrame.height);
        raw.width = Math.round(cleanFrame.width * scale);
        raw.height = Math.round(cleanFrame.height * scale);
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
