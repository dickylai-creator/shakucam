// ==========================================
// 7. LIVE CAMERA & NATIVE MOBILE FALLBACK
// ==========================================
function onCameraStatusClick() {
    if (isCameraActive) {
        stopCamera();
        showToast(t('toastDemoMode'), '🎬');
    } else {
        startCamera(true);
    }
}

function triggerNativeCameraShoot() {
    document.getElementById('nativeCameraInput').click();
}

function openCameraHelpModal(reason) {
    if (reason) document.getElementById('cameraHelpReason').textContent = reason;
    const m = document.getElementById('cameraHelpModal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeCameraHelpModal() {
    const m = document.getElementById('cameraHelpModal');
    m.classList.add('hidden');
    m.classList.remove('flex');
}

async function startCamera(showHelpOnFail = true) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (showHelpOnFail) openCameraHelpModal('⚠️ 呢個瀏覽器視窗封鎖咗實時鏡頭，請用下方「手機相機直拍」！');
        return;
    }

    const tiers = [
        { video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: facingMode }, audio: false },
        { video: true, audio: false }
    ];

    let stream = null;
    for (const c of tiers) {
        try {
            stream = await navigator.mediaDevices.getUserMedia(c);
            if (stream) break;
        } catch (e) {}
    }

    if (!stream) {
        if (showHelpOnFail) {
            openCameraHelpModal('⚠️ 未能開啟實時鏡頭（可能權限未允許或受內嵌頁限制），請撳下方黃色掣用手機相機直拍！');
        } else {
            showToast('未能自動開鏡頭，保留示範影樓（可撳 📸 直拍）', '🎬');
        }
        return;
    }

    try {
        if (mediaStream) mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = stream;
        const video = document.getElementById('cameraVideo');
        video.setAttribute('playsinline', 'true');
        video.setAttribute('webkit-playsinline', 'true');
        video.muted = true;
        video.srcObject = mediaStream;
        await video.play();

        isCameraActive = true;
        uploadedPhotoImg = null;
        updateCameraStatusBadge();
        showToast('實時鏡頭已開啟！', '📷');
        if (typeof recoverSpeechAfterCameraStart === 'function') {
            recoverSpeechAfterCameraStart();
        }
    } catch (e) {
        if (showHelpOnFail) openCameraHelpModal('⚠️ 瀏覽器暫停咗鏡頭畫面，請改用「手機相機直拍」！');
    }
}

function stopCamera() {
    if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = null;
    }
    isCameraActive = false;
    updateCameraStatusBadge();
}

function updateCameraStatusBadge() {
    const badge = document.getElementById('camStatusBadge');
    if (!badge) return;
    if (isCameraActive) {
        badge.className = 'px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 shrink-0 shadow active:scale-95 transition-all bg-coralAccent text-white';
        badge.innerHTML = `<span>🔴</span><span>${t('camLiveShort')}<span class="hidden sm:inline">${t('camLiveLong')}</span></span>`;
    } else {
        badge.className = 'px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 shrink-0 shadow active:scale-95 transition-all bg-ikeaYellow text-ikeaBlue';
        badge.innerHTML = `<span>🎬</span><span>${t('camDemoShort')}<span class="hidden sm:inline">${t('camDemoLong')}</span></span>`;
    }
}

function triggerHaptic(ms = 12) {
    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(ms);
        }
    } catch (e) {}
}

function cycleFillLight() {
    const order = ['off', 'warm', 'pink'];
    fillLightMode = order[(order.indexOf(fillLightMode) + 1) % order.length];
    const ov = document.getElementById('screenFillLightOverlay');
    const btn = document.getElementById('btnTopFillLight');
    if (ov) {
        if (fillLightMode === 'off') {
            ov.classList.add('hidden');
            ov.style.boxShadow = 'none';
        } else if (fillLightMode === 'warm') {
            ov.classList.remove('hidden');
            ov.style.boxShadow = 'inset 0 0 0 18px rgba(255, 250, 235, 0.92), inset 0 0 60px 26px rgba(255, 244, 212, 0.52)';
        } else {
            ov.classList.remove('hidden');
            ov.style.boxShadow = 'inset 0 0 0 18px rgba(255, 226, 240, 0.92), inset 0 0 60px 26px rgba(255, 194, 226, 0.52)';
        }
    }
    if (btn) {
        btn.className = fillLightMode === 'off'
            ? 'glass-pill w-7 h-7 sm:w-8 sm:h-8 rounded-full text-white text-xs sm:text-sm flex items-center justify-center active:scale-90 transition-transform'
            : (fillLightMode === 'warm'
                ? 'w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFFBEB] text-amber-600 border-2 border-ikeaYellow text-xs sm:text-sm flex items-center justify-center shadow-lg active:scale-90 transition-transform'
                : 'w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFE4F0] text-pink-600 border-2 border-[#FF4D9D] text-xs sm:text-sm flex items-center justify-center shadow-lg active:scale-90 transition-transform');
    }
    triggerHaptic(10);
    const toastKey = fillLightMode === 'warm' ? 'toastFillWarm' : (fillLightMode === 'pink' ? 'toastFillPink' : 'toastFillOff');
    showToast(t(toastKey), fillLightMode === 'pink' ? '🌸' : '💡');
}

function toggleRuleOfThirdsGrid() {
    showRuleOfThirdsGrid = !showRuleOfThirdsGrid;
    const btn = document.getElementById('btnGridToggle');
    if (btn) {
        btn.className = showRuleOfThirdsGrid
            ? 'shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-ikeaYellow text-ikeaBlue shadow transition-all'
            : 'shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-white/15 text-white transition-all';
    }
    triggerHaptic(10);
    showToast(showRuleOfThirdsGrid ? t('toastGridOn') : t('toastGridOff'), '#️⃣');
}

function updateCameraExposure() {
    const slider = document.getElementById('camExposureSlider');
    if (!slider) return;
    cameraExposure = Number(slider.value) || 0;
    const label = document.getElementById('camExposureLabel');
    if (label) label.textContent = `${cameraExposure > 0 ? '+' : ''}${cameraExposure}%`;
}

function resetCameraExposure() {
    cameraExposure = 0;
    const slider = document.getElementById('camExposureSlider');
    const label = document.getElementById('camExposureLabel');
    if (slider) slider.value = 0;
    if (label) label.textContent = '0%';
}

function drawRuleOfThirdsGrid(ctx, cw, ch) {
    const box = appMode === 'fourcut' ? getFourCutCropRect(cw, ch) : { x: 0, y: 0, w: cw, h: ch };
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.2;
    for (let i = 1; i <= 2; i++) {
        const gx = Math.round(box.x + (box.w * i) / 3) + 0.5;
        const gy = Math.round(box.y + (box.h * i) / 3) + 0.5;
        ctx.beginPath(); ctx.moveTo(gx, box.y); ctx.lineTo(gx, box.y + box.h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(box.x, gy); ctx.lineTo(box.x + box.w, gy); ctx.stroke();
    }
    ctx.restore();
}

function toggleMirror() {
    isMirrored = !isMirrored;
    showToast(isMirrored ? '已開啟鏡像自拍' : '已關閉鏡像', '🪞');
}

function switchCameraFacing() {
    facingMode = facingMode === 'user' ? 'environment' : 'user';
    isMirrored = (facingMode === 'user');
    if (isCameraActive) startCamera(true);
    else showToast(`已切換為${facingMode === 'user' ? '前置' : '後置'}鏡頭`, '🔄');
}

function handlePhotoUpload(event, isNativeCam) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.onload = async () => {
            stopCamera();
            uploadedPhotoImg = img;
            await detectFacesOnUploadedPhoto(img);
            showToast(isNativeCam ? '📸 已拍好相片！撳快門掣確認！' : '🖼️ 已載入相片！', '✨');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
}

function drawDemoStudioToCanvas(ctx, cw, ch, t) {
    // Cozy Nordic Room
    const g = ctx.createLinearGradient(0, 0, 0, ch * 0.72);
    g.addColorStop(0, '#EDF4FA');
    g.addColorStop(1, '#DCE8F2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);

    ctx.fillStyle = '#E5C69B';
    ctx.fillRect(0, ch * 0.72, cw, ch * 0.28);

    // Sofa
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(cw * 0.16, ch * 0.56, cw * 0.68, ch * 0.24, 30);
    ctx.fill();

    // Animated smiling demo character
    const swayX = Math.sin(t * 1.4) * (cw * 0.035);
    const bobY = Math.sin(t * 2.8) * 6;
    const roll = Math.sin(t * 1.4) * 0.12;
    const headCx = cw * 0.5 + swayX;
    const headCy = ch * 0.44 + bobY;
    const headR = Math.min(cw, ch) * 0.135;

    ctx.save();
    // Sweater
    ctx.fillStyle = '#0058A3';
    ctx.beginPath();
    ctx.roundRect(headCx - headR * 1.45, headCy + headR * 1.05, headR * 2.9, headR * 3.0, 60);
    ctx.fill();
    ctx.fillStyle = '#FFDB00';
    ctx.font = `900 ${Math.round(headR * 0.34)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SHAKU FAN', headCx, headCy + headR * 2.2);

    // Head
    ctx.translate(headCx, headCy);
    ctx.rotate(roll);
    ctx.fillStyle = '#2C221E';
    ctx.beginPath(); ctx.arc(0, -headR * 0.12, headR * 1.12, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();

    ctx.fillStyle = '#FFE4C7';
    ctx.beginPath(); ctx.ellipse(0, 0, headR * 0.96, headR * 1.08, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes & Smile
    ctx.fillStyle = '#1F2937';
    ctx.beginPath(); ctx.arc(-headR * 0.36, -headR * 0.04, headR * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(headR * 0.36, -headR * 0.04, headR * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 130, 150, 0.45)';
    ctx.beginPath(); ctx.ellipse(-headR * 0.56, headR * 0.18, headR * 0.15, headR * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headR * 0.56, headR * 0.18, headR * 0.15, headR * 0.08, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#D9534F'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, headR * 0.24, headR * 0.24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();

    return { cx: headCx, cy: headCy, w: headR * 2.15, h: headR * 2.35, roll };
}

function drawCameraSourceToCanvas(ctx, cw, ch, now, runFaceDetect = false) {
    const t = now / 1000;

    const expFactor = 1 + (cameraExposure || 0) / 100;
    const useExpFilter = Math.abs(expFactor - 1) > 0.005;

    if (isCameraActive) {
        const video = document.getElementById('cameraVideo');
        if (video.readyState >= 2 && video.videoWidth > 0) {
            const scale = Math.max(cw / video.videoWidth, ch / video.videoHeight);
            const dw = video.videoWidth * scale, dh = video.videoHeight * scale;
            const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
            ctx.save();
            if (useExpFilter && 'filter' in ctx) ctx.filter = `brightness(${expFactor.toFixed(2)})`;
            if (isMirrored) { ctx.translate(cw, 0); ctx.scale(-1, 1); }
            ctx.drawImage(video, dx, dy, dw, dh);
            ctx.restore();
        }
    } else if (uploadedPhotoImg) {
        const scale = Math.max(cw / uploadedPhotoImg.width, ch / uploadedPhotoImg.height);
        const dw = uploadedPhotoImg.width * scale, dh = uploadedPhotoImg.height * scale;
        const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
        ctx.save();
        if (useExpFilter && 'filter' in ctx) ctx.filter = `brightness(${expFactor.toFixed(2)})`;
        ctx.drawImage(uploadedPhotoImg, dx, dy, dw, dh);
        ctx.restore();
        if (uploadedPhotoFaces.length > 0) {
            trackedFaces = uploadedPhotoFaces.map(f => ({
                cx: dx + f.nx * dw,
                cy: dy + f.ny * dh,
                w: f.nw * dw,
                h: f.nh * dh,
                roll: f.roll || 0
            }));
        } else {
            trackedFaces = [{ cx: cw * 0.5, cy: ch * 0.44, w: Math.min(cw, ch) * 0.34, h: Math.min(cw, ch) * 0.38, roll: 0 }];
        }
    } else {
        const demoHead = drawDemoStudioToCanvas(ctx, cw, ch, t);
        trackedFaces = [demoHead];
    }

    if (runFaceDetect && sharkHeadgearEnabled) {
        if (isCameraActive) detectLiveFaces(now, cw, ch);
        else setARStatusText(uploadedPhotoImg ? t('arPhotoTrack') : t('arDemoTrack'));
    }
}

function getFourCutCropRect(cw, ch) {
    const targetRatio = 4 / 3;
    let cropW, cropH;
    if (cw / ch > targetRatio) {
        cropH = ch;
        cropW = Math.round(ch * targetRatio);
    } else {
        cropW = cw;
        cropH = Math.round(cw / targetRatio);
    }
    return {
        x: Math.round((cw - cropW) / 2),
        y: Math.round((ch - cropH) / 2),
        w: cropW,
        h: cropH
    };
}

function drawFourCutViewfinderMask(ctx, cw, ch) {
    const crop = getFourCutCropRect(cw, ch);
    ctx.save();

    // Dim outside the 4:3 landscape capture window
    ctx.fillStyle = 'rgba(0, 0, 0, 0.60)';
    if (crop.y > 0) {
        ctx.fillRect(0, 0, cw, crop.y);
        ctx.fillRect(0, crop.y + crop.h, cw, ch - (crop.y + crop.h));
    }
    if (crop.x > 0) {
        ctx.fillRect(0, crop.y, crop.x, crop.h);
        ctx.fillRect(crop.x + crop.w, crop.y, cw - (crop.x + crop.w), crop.h);
    }

    // Crisp 4:3 border & IKEA yellow corner brackets
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(crop.x + 1, crop.y + 1, crop.w - 2, crop.h - 2);

    const b = Math.min(26, crop.w * 0.08);
    const x1 = crop.x + 2, y1 = crop.y + 2;
    const x2 = crop.x + crop.w - 2, y2 = crop.y + crop.h - 2;
    ctx.strokeStyle = '#FFDB00';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1 + b); ctx.lineTo(x1, y1); ctx.lineTo(x1 + b, y1);
    ctx.moveTo(x2 - b, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + b);
    ctx.moveTo(x1, y2 - b); ctx.lineTo(x1, y2); ctx.lineTo(x1 + b, y2);
    ctx.moveTo(x2 - b, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - b);
    ctx.stroke();

    // Label above the 4:3 frame (when space exists)
    if (crop.y >= 32) {
        ctx.font = '900 12px "Noto Sans TC", Inter, sans-serif';
        const label = t('fourCutMaskLabel');
        const tw = ctx.measureText(label).width + 20;
        const lx = (cw - tw) / 2, ly = crop.y - 28;
        ctx.fillStyle = 'rgba(0, 88, 163, 0.88)';
        ctx.beginPath();
        ctx.roundRect(lx, ly, tw, 22, 11);
        ctx.fill();
        ctx.fillStyle = '#FFDB00';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cw / 2, ly + 11);
    }

    ctx.restore();
}

function startRenderLoop() {
    if (renderLoopRunning) return;
    renderLoopRunning = true;

    const canvas = document.getElementById('cameraCanvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const loop = (now) => {
        if (!document.getElementById('cameraScreen').classList.contains('hidden')) {
            const rect = canvas.getBoundingClientRect();
            // Cap internal resolution cleanly for crisp 60fps mobile pixel filtering
            const targetW = Math.min(720, Math.max(360, Math.round(rect.width)));
            const targetH = Math.min(1280, Math.max(480, Math.round(rect.height)));
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }

            const cw = canvas.width, ch = canvas.height;

            drawCameraSourceToCanvas(ctx, cw, ch, now, true);

            // Apply real pixel-level filter on live viewfinder (respecting filter intensity!)
            if (currentFilter !== 'original') {
                applyPixelFilter(ctx, cw, ch, currentFilter, filterIntensity);
            }

            // AR Belly-Shark Headgear (depth-sorted far-to-near so back never overlaps front)
            if (sharkHeadgearEnabled) {
                drawLayeredSharkHeadgears(ctx, trackedFaces, headgearStyle, headgearScale, headgearOffsetY, cw, ch);
            }

            // Live On-Screen Shark Stickers
            const stickerAnimPhase = (typeof performance !== 'undefined' && performance.now) ? (performance.now() / 1000) : 0.72;
            liveStickers.forEach(st => {
                drawStickerVector(ctx, st, cw, ch, st.id === selectedLiveStickerId, stickerAnimPhase);
            });

            // Optional Rule-of-Thirds composition grid (viewfinder only, never baked into photo!)
            if (showRuleOfThirdsGrid) {
                drawRuleOfThirdsGrid(ctx, cw, ch);
            }

            // Show exact 4:3 landscape crop frame in 人生四格 mode
            if (appMode === 'fourcut') {
                drawFourCutViewfinderMask(ctx, cw, ch);
            }
        }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}
