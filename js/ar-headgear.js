// ==========================================
// 8. FULL-SCREEN CAMERA CANVAS + AR BELLY-SHARK ENGINE
// ==========================================
function toggleSharkHeadgear() {
    unlockSpeechEngine();
    sharkHeadgearEnabled = !sharkHeadgearEnabled;
    const btn = document.getElementById('btnARHeadgearToggle');
    const dot = document.getElementById('arStatusDot');
    const box = document.getElementById('arTuningBox');

    if (sharkHeadgearEnabled) {
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full text-xs font-black border-2 transition-all flex items-center gap-1.5 bg-ikeaBlue text-ikeaYellow border-ikeaYellow shadow';
        dot.className = 'w-2 h-2 rounded-full bg-green-400 animate-pulse';
        box.classList.remove('hidden');
        initFaceTrackers();
        if (voiceEnabled) speakCoachCommand('headgearOn');
        showToast(t('toastHeadgearOn'), '🦈');
    } else {
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full text-xs font-black border-2 transition-all flex items-center gap-1.5 bg-ikeaYellow text-ikeaBlue border-ikeaYellow';
        dot.className = 'w-2 h-2 rounded-full bg-slate-500';
        box.classList.add('hidden');
    }
}

function renderHeadgearStyleButtons() {
    const el = document.getElementById('arStyleButtons');
    if (!el) return;
    el.innerHTML = HEADGEAR_STYLES.map(s => `
        <button onclick="setHeadgearStyle('${s.id}')" id="arStyle-${s.id}" class="shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-black border transition-all ${
            headgearStyle === s.id
                ? 'bg-ikeaYellow text-ikeaBlue border-white shadow'
                : 'bg-white/15 text-white border-white/20'
        }">${getHeadgearLabel(s)}</button>
    `).join('');
}

function setHeadgearStyle(style) {
    headgearStyle = style;
    if (!sharkHeadgearEnabled) {
        toggleSharkHeadgear();
    }
    renderHeadgearStyleButtons();
}

function updateHeadgearTuning() {
    const sc = Number(document.getElementById('arScaleSlider').value);
    const off = Number(document.getElementById('arOffsetSlider').value);
    headgearScale = sc / 100;
    headgearOffsetY = off;
    document.getElementById('arScaleLabel').textContent = `${sc}%`;
    document.getElementById('arOffsetLabel').textContent = `${off > 0 ? '+' : ''}${off}px`;
}

function setHeadgearScaleValue(nextScale) {
    headgearScale = Math.max(0.5, Math.min(1.8, nextScale));
    const pct = Math.round(headgearScale * 100);
    const slider = document.getElementById('arScaleSlider');
    const label = document.getElementById('arScaleLabel');
    if (slider) slider.value = pct;
    if (label) label.textContent = `${pct}%`;
}

function getHeadgearOffsetY(face, offsetY) {
    const refRatio = Math.max(0.45, Math.min(2.2, (face && face.h ? face.h : 180) / 180));
    return offsetY * refRatio;
}

function extractFaceFromDetection(det, scale, dx, dy, cw, vw, vh, mirror, isNormalizedImg = false) {
    const b = det.boundingBox;
    const rawW = b.width * scale;
    const rawH = b.height * scale;
    let cx = dx + (b.originX + b.width / 2) * scale;
    let cy = dy + (b.originY + b.height / 2) * scale;
    let roll = 0;
    let eyeDistPx = 0;

    if (det.keypoints && det.keypoints.length >= 2) {
        const k0 = det.keypoints[0], k1 = det.keypoints[1];
        const leftEye = k0.x <= k1.x ? k0 : k1;
        const rightEye = k0.x <= k1.x ? k1 : k0;
        const edx = (rightEye.x - leftEye.x) * vw * scale;
        const edy = (rightEye.y - leftEye.y) * vh * scale;
        eyeDistPx = Math.hypot(edx, edy);
        if (edx > 4) roll = Math.max(-0.65, Math.min(0.65, Math.atan2(edy, edx)));

        // Gently keep vertical center balanced around eyes + nose when available
        const eyeMidY = dy + ((leftEye.y + rightEye.y) / 2) * vh * scale;
        if (det.keypoints.length >= 4) {
            const mouthY = dy + det.keypoints[3].y * vh * scale;
            const landmarkCy = eyeMidY * 0.44 + mouthY * 0.56;
            cy = cy * 0.55 + landmarkCy * 0.45;
        }
    }

    // Dynamic head-size estimation: blend tight bounding box with inter-ocular head width
    let estW = eyeDistPx > 6 ? (rawW * 0.65 + eyeDistPx * 2.28 * 0.35) : rawW;
    estW = Math.max(estW, rawH * 0.80);
    const estH = Math.max(rawH, estW * 1.05);

    if (mirror) {
        cx = cw - cx;
        roll = -roll;
    }

    if (isNormalizedImg) {
        return { nx: cx / vw, ny: cy / vh, nw: estW / vw, nh: estH / vh, roll };
    }
    return { cx, cy, w: estW, h: estH, roll };
}

async function initFaceTrackers() {
    if (mpFaceDetector || mpLoading || mpFailed) return;
    mpLoading = true;
    setARStatusText(t('arLoading'));

    try {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
        const filesetResolver = await vision.FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        const modelUrl = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
        try {
            mpFaceDetector = await vision.FaceDetector.createFromOptions(filesetResolver, {
                baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
                runningMode: 'VIDEO',
                minDetectionConfidence: 0.45
            });
        } catch (gpuErr) {
            mpFaceDetector = await vision.FaceDetector.createFromOptions(filesetResolver, {
                baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
                runningMode: 'VIDEO',
                minDetectionConfidence: 0.45
            });
        }
    } catch (e) {
        mpFailed = true;
        if ('FaceDetector' in window) {
            try {
                nativeFaceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 4 });
            } catch (err) {}
        }
    } finally {
        mpLoading = false;
    }
}

async function detectFacesOnUploadedPhoto(img) {
    uploadedPhotoFaces = [];
    try {
        if (!mpImageDetector && !mpFailed) {
            const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
            const filesetResolver = await vision.FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
            );
            const modelUrl = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
            mpImageDetector = await vision.FaceDetector.createFromOptions(filesetResolver, {
                baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
                runningMode: 'IMAGE',
                minDetectionConfidence: 0.4
            });
        }
        if (mpImageDetector) {
            const res = mpImageDetector.detect(img);
            if (res && res.detections && res.detections.length > 0) {
                uploadedPhotoFaces = res.detections.map(det =>
                    extractFaceFromDetection(det, 1, 0, 0, img.width, img.width, img.height, false, true)
                );
            }
        }
    } catch (e) {}
}

function setARStatusText(txt) {
    const el = document.getElementById('arTrackStatusText');
    if (el && el.textContent !== txt) el.textContent = txt;
}

/**
 * Nearest-Neighbor Persistent Multi-Face Tracker
 * Eliminates flickering, ID swapping, and center-spawning when 2+ people are on screen.
 */
function updateTrackedFaces(rawFaces, now) {
    const HOLD_MS = 400;
    if (!rawFaces || rawFaces.length === 0) {
        trackedFaces = trackedFaces.filter(f => (now - f.lastSeen) < HOLD_MS);
        return;
    }

    const pairs = [];
    for (let i = 0; i < trackedFaces.length; i++) {
        const prev = trackedFaces[i];
        for (let j = 0; j < rawFaces.length; j++) {
            const curr = rawFaces[j];
            const dist = Math.hypot(prev.cx - curr.cx, prev.cy - curr.cy);
            const maxDist = Math.max(prev.w, curr.w, prev.h, curr.h) * 1.45;
            if (dist <= maxDist) pairs.push({ i, j, dist });
        }
    }
    pairs.sort((a, b) => a.dist - b.dist);

    const matchedPrev = new Set();
    const matchedRaw = new Set();

    for (const { i, j } of pairs) {
        if (matchedPrev.has(i) || matchedRaw.has(j)) continue;
        matchedPrev.add(i);
        matchedRaw.add(j);

        const prev = trackedFaces[i];
        const curr = rawFaces[j];
        const moveDist = Math.hypot(curr.cx - prev.cx, curr.cy - prev.cy);
        const posAlpha = moveDist < 4 ? 0.22 : (moveDist > 26 ? 0.62 : 0.40);
        const sizeDeltaRatio = Math.max(
            Math.abs(curr.w - prev.w) / Math.max(1, prev.w),
            Math.abs(curr.h - prev.h) / Math.max(1, prev.h)
        );
        const sizeAlpha = sizeDeltaRatio > 0.12 ? 0.58 : (sizeDeltaRatio < 0.02 ? 0.22 : 0.38);

        prev.cx += (curr.cx - prev.cx) * posAlpha;
        prev.cy += (curr.cy - prev.cy) * posAlpha;
        prev.w += (curr.w - prev.w) * sizeAlpha;
        prev.h += (curr.h - prev.h) * sizeAlpha;
        prev.roll += (curr.roll - prev.roll) * 0.35;
        prev.lastSeen = now;
    }

    const next = [];
    for (let i = 0; i < trackedFaces.length; i++) {
        if (matchedPrev.has(i) || (now - trackedFaces[i].lastSeen) < HOLD_MS) {
            next.push(trackedFaces[i]);
        }
    }
    for (let j = 0; j < rawFaces.length; j++) {
        if (!matchedRaw.has(j)) {
            next.push({
                id: ++nextFaceId,
                cx: rawFaces[j].cx,
                cy: rawFaces[j].cy,
                w: rawFaces[j].w,
                h: rawFaces[j].h,
                roll: rawFaces[j].roll || 0,
                lastSeen: now
            });
        }
    }
    trackedFaces = next;
}

async function detectLiveFaces(now, cw, ch) {
    if (isDetectingFrame || now - lastDetectTime < 30 || mpLoading) return;
    const video = document.getElementById('cameraVideo');
    if (!video || video.readyState < 2 || video.videoWidth === 0) return;
    if (video.currentTime === lastVideoTime) return;

    lastVideoTime = video.currentTime;
    lastDetectTime = now;
    isDetectingFrame = true;

    try {
        const vw = video.videoWidth, vh = video.videoHeight;
        const scale = Math.max(cw / vw, ch / vh);
        const dw = vw * scale, dh = vh * scale;
        const dx = (cw - dw) / 2, dy = (ch - dh) / 2;

        let rawFaces = [];
        if (mpFaceDetector) {
            const ts = Math.max(Math.floor(now), lastMpTs + 1);
            lastMpTs = ts;
            const res = mpFaceDetector.detectForVideo(video, ts);
            if (res && res.detections && res.detections.length > 0) {
                rawFaces = res.detections.map(det =>
                    extractFaceFromDetection(det, scale, dx, dy, cw, vw, vh, isMirrored, false)
                );
                setARStatusText(t('arTrackingN', { n: rawFaces.length }));
            } else {
                setARStatusText(t('arLooking'));
            }
        } else if (nativeFaceDetector) {
            const faces = await nativeFaceDetector.detect(video);
            if (faces && faces.length > 0) {
                rawFaces = faces.map(f => {
                    const b = f.boundingBox;
                    let cx = dx + (b.x + b.width / 2) * scale;
                    const cy = dy + (b.y + b.height / 2) * scale;
                    if (isMirrored) cx = cw - cx;
                    return { cx, cy, w: b.width * scale, h: b.height * scale, roll: 0 };
                });
                setARStatusText(t('arNativeN', { n: rawFaces.length }));
            }
        }
        updateTrackedFaces(rawFaces, now);
    } catch (e) {
    } finally {
        isDetectingFrame = false;
    }
}

function drawLayeredSharkHeadgears(ctx, faces, style, scaleMult, offsetY, canvasW, canvasH) {
    if (!faces || faces.length === 0) return;
    // Draw furthest / smallest face first, closest / largest face last so front headgear always layers over back headgear
    const sorted = [...faces].sort((a, b) => (a.w * a.h) - (b.w * b.h));

    for (let i = 0; i < sorted.length; i++) {
        const face = sorted[i];
        const hasFrontFaces = i < sorted.length - 1;

        ctx.save();
        if (hasFrontFaces) {
            // Protect foreground people's face holes so background headgear fins/body never paint over a front person's face!
            ctx.beginPath();
            ctx.rect(-canvasW, -canvasH, canvasW * 3, canvasH * 3);
            for (let j = i + 1; j < sorted.length; j++) {
                const ff = sorted[j];
                const fw = ff.w * scaleMult;
                const fh = ff.h * scaleMult;
                const fRx = fw * 0.56;
                const fRy = fh * 0.60;
                const fRoll = ff.roll || 0;
                const fCy = ff.cy + getHeadgearOffsetY(ff, offsetY);
                ctx.moveTo(ff.cx + fRx * Math.cos(fRoll), fCy + fRx * Math.sin(fRoll));
                ctx.ellipse(ff.cx, fCy, fRx, fRy, fRoll, 0, Math.PI * 2);
            }
            ctx.clip('evenodd');
        }
        drawSharkHeadgear(ctx, face, style, scaleMult, offsetY);
        ctx.restore();
    }
}

/**
 * Studio-Grade 3D Plush Kawaii Shark Hoodie AR Engine (All 7 Styles Redesigned!)
 * Soft velvety plush shading, cozy fleece face collar, rounded fabric teeth,
 * expressive anime-gloss eyes, gentle live animations & high-craft accessories.
 */
function drawHeadgearSparkle(ctx, cx, cy, r, fill = '#FFFFFF', glow = 'rgba(255, 219, 0, 0.85)') {
    ctx.save();
    ctx.translate(cx, cy);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
    rg.addColorStop(0, glow);
    rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r * 0.82, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r * 0.82, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawHeadgearSakuraFlower(ctx, cx, cy, r, rot = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        const pg = ctx.createRadialGradient(0, -r * 0.4, r * 0.08, 0, -r * 0.55, r * 0.88);
        pg.addColorStop(0, '#FFFFFF');
        pg.addColorStop(0.45, '#FCE7F3');
        pg.addColorStop(0.85, '#F9A8D4');
        pg.addColorStop(1, '#EC4899');
        ctx.fillStyle = pg;
        ctx.strokeStyle = 'rgba(219, 39, 119, 0.42)';
        ctx.lineWidth = Math.max(1.2, r * 0.055);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.48, -r * 0.32, -r * 0.44, -r * 1.02, -r * 0.08, -r * 1.04);
        ctx.lineTo(0, -r * 0.88);
        ctx.lineTo(r * 0.08, -r * 1.04);
        ctx.bezierCurveTo(r * 0.44, -r * 1.02, r * 0.48, -r * 0.32, 0, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
    }
    // Delicate golden stamen crown
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 + 0.3;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28, r * 0.06, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

function drawSharkHeadgear(ctx, face, style, scaleMult, offsetY) {
    const w = face.w * scaleMult;
    const h = face.h * scaleMult;
    const scaledOffY = getHeadgearOffsetY(face, offsetY);
    const nowSec = (typeof performance !== 'undefined' && performance.now) ? (performance.now() / 1000) : 0.72;

    ctx.save();
    ctx.translate(face.cx, face.cy + scaledOffY);
    ctx.rotate(face.roll || 0);

    // Keep exact face-hole ellipse matching drawLayeredSharkHeadgears() multi-person depth protection!
    const bellyCy = 0;
    const bellyRx = w * 0.56;
    const bellyRy = h * 0.60;
    const rimRx = bellyRx + w * 0.115;
    const rimRy = bellyRy + h * 0.105;

    const bodyCy = -h * 0.27;
    const bodyRx = w * 0.90;
    const bodyRy = h * 1.04;

    // Rich 3D plush color palettes per style (highlight, midtone, shadow, deep outline, fleece cuff, inner lining)
    const paletteMap = {
        classic: {
            hi: '#89C2E0', mid: '#5289AB', lo: '#2D5875',
            outline: '#1E3F57', rimA: '#FFFFFF', rimB: '#E2ECF4',
            innerPink: '#FBCFE8', stitch: 'rgba(255,255,255,0.42)', blush: 'rgba(255, 130, 165, 0.78)'
        },
        cool: {
            hi: '#64748B', mid: '#334155', lo: '#0F172A',
            outline: '#090E1A', rimA: '#F8FAFC', rimB: '#CBD5E1',
            innerPink: '#FCA5A5', stitch: 'rgba(250, 204, 21, 0.45)', blush: 'rgba(251, 113, 133, 0.55)'
        },
        bow: {
            hi: '#BAE6FD', mid: '#60A5FA', lo: '#2563EB',
            outline: '#1D4ED8', rimA: '#FFFFFF', rimB: '#FCE7F3',
            innerPink: '#F9A8D4', stitch: 'rgba(255,255,255,0.55)', blush: 'rgba(255, 115, 175, 0.85)'
        },
        king: {
            hi: '#60A5FA', mid: '#1D4ED8', lo: '#172554',
            outline: '#0F1B44', rimA: '#FFFBEB', rimB: '#FDE68A',
            innerPink: '#FECDD3', stitch: 'rgba(254, 240, 138, 0.50)', blush: 'rgba(255, 130, 165, 0.78)'
        },
        sakura: {
            hi: '#FDE2EE', mid: '#F48FB1', lo: '#D81B60',
            outline: '#9D174D', rimA: '#FFFFFF', rimB: '#FCE7F3',
            innerPink: '#FBCFE8', stitch: 'rgba(255,255,255,0.55)', blush: 'rgba(255, 90, 150, 0.82)'
        },
        chef: {
            hi: '#7CC4F8', mid: '#0068BE', lo: '#003F7A',
            outline: '#002B54', rimA: '#FFFFFF', rimB: '#FEF3C7',
            innerPink: '#FBCFE8', stitch: 'rgba(255, 219, 0, 0.45)', blush: 'rgba(255, 125, 155, 0.82)'
        },
        sleepy: {
            hi: '#C7D2FE', mid: '#6366F1', lo: '#312E81',
            outline: '#1E1B4B', rimA: '#FFFFFF', rimB: '#E0E7FF',
            innerPink: '#F5D0FE', stitch: 'rgba(254, 240, 138, 0.42)', blush: 'rgba(244, 114, 182, 0.75)'
        }
    };
    const pal = paletteMap[style] || paletteMap.classic;
    const strokeW = Math.max(2.6, w * 0.020);
    const finWiggle = Math.sin(nowSec * 3.0) * 0.06;

    // 1. Plush Sculpted Tail Fin (behind body, gently swaying)
    ctx.save();
    ctx.translate(w * 0.20, bodyCy + bodyRy * 0.82);
    ctx.rotate(finWiggle * 0.65);
    const tailGrad = ctx.createLinearGradient(0, -h * 0.1, w * 0.65, h * 0.25);
    tailGrad.addColorStop(0, pal.mid);
    tailGrad.addColorStop(1, pal.lo);
    ctx.fillStyle = tailGrad;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = strokeW;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.14, h * 0.06);
    ctx.bezierCurveTo(w * 0.26, h * 0.36, w * 0.56, h * 0.26, w * 0.68, h * 0.02);
    ctx.bezierCurveTo(w * 0.48, -h * 0.08, w * 0.24, -h * 0.06, -w * 0.04, -h * 0.04);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // 2. Plush Sculpted Dorsal Fin on Top (with soft fabric sheen)
    ctx.save();
    ctx.translate(w * 0.02, bodyCy - bodyRy * 0.90);
    ctx.rotate(finWiggle * 0.55);
    const dorsalGrad = ctx.createRadialGradient(-w * 0.06, -h * 0.24, w * 0.04, 0, -h * 0.16, w * 0.36);
    dorsalGrad.addColorStop(0, pal.hi);
    dorsalGrad.addColorStop(0.65, pal.mid);
    dorsalGrad.addColorStop(1, pal.lo);
    ctx.fillStyle = dorsalGrad;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = strokeW;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.20, h * 0.04);
    ctx.bezierCurveTo(-w * 0.14, -h * 0.44, w * 0.14, -h * 0.48, w * 0.28, -h * 0.02);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Soft plush highlight crease on dorsal fin
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = Math.max(2, w * 0.016);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.08, -h * 0.08);
    ctx.quadraticCurveTo(-w * 0.02, -h * 0.28, w * 0.08, -h * 0.28);
    ctx.stroke();
    ctx.restore();

    // 3. 3D VELVETY PLUSH HOOD BODY + COZY FLEECE FACE COLLAR (clipped cleanly outside face hole!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 3, -h * 3, w * 6, h * 6);
    ctx.moveTo(bellyRx, bellyCy);
    ctx.ellipse(0, bellyCy, bellyRx, bellyRy, 0, 0, Math.PI * 2);
    ctx.clip('evenodd');

    // Soft ambient studio drop shadow behind hood
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
    ctx.shadowBlur = Math.max(12, w * 0.10);
    ctx.shadowOffsetY = Math.max(4, h * 0.03);

    // 3D Spherical Plush Gradient (top-left velvety sheen -> rich midtone -> soft rounded under-shadow)
    const bodyGrad = ctx.createRadialGradient(-bodyRx * 0.30, bodyCy - bodyRy * 0.42, w * 0.12, 0, bodyCy, Math.max(bodyRx, bodyRy) * 1.18);
    bodyGrad.addColorStop(0, pal.hi);
    bodyGrad.addColorStop(0.54, pal.mid);
    bodyGrad.addColorStop(1, pal.lo);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Velvety upper crown gloss crescent (plush fur studio light reflection!)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(-bodyRx * 0.18, bodyCy - bodyRy * 0.62, bodyRx * 0.46, bodyRy * 0.20, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle plush stitching seam line around hood crown
    ctx.save();
    ctx.strokeStyle = pal.stitch;
    ctx.lineWidth = Math.max(1.5, w * 0.011);
    ctx.setLineDash([w * 0.045, w * 0.035]);
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx * 0.92, bodyRy * 0.93, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Fluffy Marshmallow Fleece Collar around Face Hole
    const rimGrad = ctx.createRadialGradient(0, bellyCy - rimRy * 0.25, bellyRx * 0.72, 0, bellyCy, rimRy * 1.15);
    rimGrad.addColorStop(0, pal.rimA);
    rimGrad.addColorStop(0.75, pal.rimA);
    rimGrad.addColorStop(1, pal.rimB);
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft stitched border between outer plush & fleece collar
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = Math.max(1.6, w * 0.012);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cozy Baby-Pink Inner Hood Lining peeking around the upper arch of the face opening!
    ctx.strokeStyle = pal.innerPink;
    ctx.lineWidth = Math.max(4, w * 0.036);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, bellyRx + w * 0.022, bellyRy + h * 0.020, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // Subtle 3D inner-hood depth shadow right at the edge of the face cutout
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = Math.max(2.5, w * 0.022);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, bellyRx + 1.5, bellyRy + 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cute Pearl Trim Dots around hood collar for Coquette styles (bow & sakura)
    if (style === 'bow' || style === 'sakura') {
        const pearlCount = 16;
        const pr = Math.max(2.6, w * 0.021);
        for (let i = 0; i < pearlCount; i++) {
            const a = (i / pearlCount) * Math.PI * 2;
            const px = Math.cos(a) * (rimRx - w * 0.026);
            const py = bellyCy + Math.sin(a) * (rimRy - h * 0.024);
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = style === 'sakura' ? 'rgba(219, 39, 119, 0.35)' : 'rgba(59, 130, 246, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    }
    ctx.restore();

    // Crisp Soft Outer Hood Outline
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 3B. ADORABLE SOFT PLUSH FABRIC SHARK TEETH tucked neatly along the top brow edge of the face opening!
    ctx.save();
    const toothCount = 7;
    const startAng = Math.PI * 1.18;
    const endAng = Math.PI * 1.82;
    const toothLen = Math.max(5, h * 0.064);
    for (let i = 0; i < toothCount; i++) {
        const a0 = startAng + (endAng - startAng) * (i / toothCount);
        const a1 = startAng + (endAng - startAng) * ((i + 1) / toothCount);
        const am = (a0 + a1) / 2;
        const x0 = Math.cos(a0) * (bellyRx + w * 0.012);
        const y0 = bellyCy + Math.sin(a0) * (bellyRy + h * 0.012);
        const x1 = Math.cos(a1) * (bellyRx + w * 0.012);
        const y1 = bellyCy + Math.sin(a1) * (bellyRy + h * 0.012);
        const tipX = Math.cos(am) * (bellyRx - toothLen * 0.72);
        const tipY = bellyCy + Math.sin(am) * (bellyRy - toothLen);

        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = Math.max(1.2, w * 0.008);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + tipX) * 0.5, (y0 + tipY) * 0.5, tipX, tipY);
        ctx.quadraticCurveTo((x1 + tipX) * 0.5, (y1 + tipY) * 0.5, x1, y1);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
    }
    ctx.restore();

    // 3C. Cute Hood Drawstring Bow / Toggle tucked neatly under the chin rim!
    ctx.save();
    const chinY = bellyCy + rimRy * 0.96;
    ctx.strokeStyle = style === 'cool' ? '#FACC15' : '#FFFFFF';
    ctx.lineWidth = Math.max(2.5, w * 0.020);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.07, chinY - h * 0.01);
    ctx.quadraticCurveTo(-w * 0.11, chinY + h * 0.10, -w * 0.08, chinY + h * 0.15);
    ctx.moveTo(w * 0.07, chinY - h * 0.01);
    ctx.quadraticCurveTo(w * 0.11, chinY + h * 0.10, w * 0.08, chinY + h * 0.15);
    ctx.stroke();
    // Little plush pom-pom tips on drawstrings
    ctx.fillStyle = style === 'sakura' ? '#FF85C0' : style === 'cool' ? '#FFDB00' : '#FFDB00';
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = Math.max(1.5, w * 0.010);
    ctx.beginPath(); ctx.arc(-w * 0.08, chinY + h * 0.16, Math.max(4, w * 0.036), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.08, chinY + h * 0.16, Math.max(4, w * 0.036), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 4. Adorable Plump 3D Side Flippers (gently wiggling + subtle stitched gill slits)
    [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * bodyRx * 0.84, -h * 0.04);
        ctx.rotate(dir * finWiggle);
        const fGrad = ctx.createRadialGradient(-dir * w * 0.04, -h * 0.05, w * 0.03, dir * w * 0.08, h * 0.04, w * 0.34);
        fGrad.addColorStop(0, pal.hi);
        fGrad.addColorStop(0.65, pal.mid);
        fGrad.addColorStop(1, pal.lo);
        ctx.fillStyle = fGrad;
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = strokeW;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.10);
        ctx.bezierCurveTo(dir * bodyRx * 0.42, -h * 0.02, dir * bodyRx * 0.38, h * 0.24, dir * bodyRx * 0.10, h * 0.27);
        ctx.bezierCurveTo(-dir * bodyRx * 0.08, h * 0.24, -dir * bodyRx * 0.10, h * 0.04, 0, -h * 0.10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Soft highlight curve on flipper
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.lineWidth = Math.max(1.8, w * 0.013);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(dir * w * 0.05, -h * 0.01);
        ctx.quadraticCurveTo(dir * w * 0.18, h * 0.04, dir * w * 0.15, h * 0.15);
        ctx.stroke();
        ctx.restore();

        // Cute embroidered gill marks on lower sides
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.lineWidth = Math.max(1.6, w * 0.012);
        ctx.lineCap = 'round';
        for (let g = 0; g < 2; g++) {
            const gx = dir * (bodyRx * 0.72 + g * w * 0.045);
            const gy = -h * 0.46 + g * h * 0.03;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.quadraticCurveTo(gx + dir * w * 0.02, gy + h * 0.05, gx, gy + h * 0.10);
            ctx.stroke();
        }
        ctx.restore();
    });

    // 5. KAWAII STUDIO-GRADE SHARK FACE ON FOREHEAD
    const faceBaseY = -h * 0.94;
    const eyeY = faceBaseY - h * 0.06;
    const eyeX = w * 0.30;
    const eyeR = Math.max(7, w * 0.080);

    // Airbrushed Soft Radial Cheek Blush + Cute Kawaii Shine Dashes (//)
    [-1, 1].forEach(dir => {
        const bx = dir * eyeX * 1.46;
        const by = eyeY + eyeR * 1.38;
        const br = eyeR * 1.35;
        const bg = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
        bg.addColorStop(0, pal.blush);
        bg.addColorStop(0.65, pal.blush.replace(/[\d.]+\)$/, '0.32)'));
        bg.addColorStop(1, 'rgba(255, 130, 165, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(bx, by, br * 1.15, br * 0.80, 0, 0, Math.PI * 2); ctx.fill();

        // Tiny kawaii highlight strokes inside blush
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = Math.max(1.4, w * 0.010);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - br * 0.25, by + br * 0.12); ctx.lineTo(bx - br * 0.08, by - br * 0.14);
        ctx.moveTo(bx + br * 0.06, by + br * 0.12); ctx.lineTo(bx + br * 0.23, by - br * 0.14);
        ctx.stroke();
    });

    // Plush Embroidered Forehead Smile
    const mouthY = faceBaseY + h * 0.06;
    if (style === 'sleepy') {
        // Serene tiny rosy cat-smile
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = Math.max(2.4, w * 0.018);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-w * 0.045, mouthY, w * 0.045, 0.15, Math.PI - 0.1);
        ctx.arc(w * 0.045, mouthY, w * 0.045, 0.1, Math.PI - 0.15);
        ctx.stroke();
    } else if (style === 'cool') {
        // Confident cool shark smirk
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = Math.max(2.8, w * 0.022);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-w * 0.13, mouthY + h * 0.02);
        ctx.quadraticCurveTo(w * 0.04, mouthY + h * 0.08, w * 0.17, mouthY - h * 0.03);
        ctx.stroke();
    } else {
        const mouthW = w * 0.20;
        const mouthH = h * 0.14;
        const mg = ctx.createLinearGradient(0, mouthY, 0, mouthY + mouthH);
        mg.addColorStop(0, '#E11D48');
        mg.addColorStop(0.55, '#FB7185');
        mg.addColorStop(1, '#FDA4AF');
        ctx.fillStyle = mg;
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = Math.max(2, w * 0.015);
        ctx.beginPath();
        ctx.moveTo(-mouthW, mouthY);
        ctx.quadraticCurveTo(0, mouthY + mouthH * 1.72, mouthW, mouthY);
        ctx.quadraticCurveTo(0, mouthY + mouthH * 0.18, -mouthW, mouthY);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Cute rounded baby teeth row inside forehead smile
        ctx.fillStyle = '#FFFFFF';
        const tSteps = 5, tStepW = (mouthW * 1.66) / tSteps, tStartX = -mouthW * 0.83;
        ctx.beginPath();
        ctx.moveTo(tStartX, mouthY + 1.5);
        for (let i = 0; i < tSteps; i++) {
            ctx.quadraticCurveTo(tStartX + i * tStepW + tStepW * 0.5, mouthY + mouthH * 0.46, tStartX + (i + 1) * tStepW, mouthY + 1.5);
        }
        ctx.closePath();
        ctx.fill();
    }

    // Studio Glossy Anime Eyes / Y2K Mirror Shades / Peaceful Sleepy Lashes
    if (style === 'cool') {
        // Y2K Glossy Wrap-Around Mirror Shades with Animated Gold Reflection Sweep!
        const sgW = w * 0.37, sgH = h * 0.20;
        const sweep = ((nowSec * 0.75) % 1.8) - 0.4;
        [-1, 1].forEach(dir => {
            const lx = dir * eyeX - sgW * 0.5;
            const ly = eyeY - sgH * 0.5;
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 3;
            const lg = ctx.createLinearGradient(lx, ly, lx + sgW, ly + sgH);
            lg.addColorStop(0, '#1E293B');
            lg.addColorStop(0.5, '#0F172A');
            lg.addColorStop(1, '#312E81');
            ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.fill();
            ctx.restore();

            // Animated diagonal glossy reflection stripe inside lenses
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.clip();
            const sx = lx + sgW * sweep;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
            ctx.beginPath();
            ctx.moveTo(sx, ly); ctx.lineTo(sx + sgW * 0.26, ly);
            ctx.lineTo(sx + sgW * 0.06, ly + sgH); ctx.lineTo(sx - sgW * 0.20, ly + sgH);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
            ctx.beginPath();
            ctx.moveTo(sx + sgW * 0.30, ly); ctx.lineTo(sx + sgW * 0.40, ly);
            ctx.lineTo(sx + sgW * 0.20, ly + sgH); ctx.lineTo(sx + sgW * 0.10, ly + sgH);
            ctx.closePath(); ctx.fill();
            ctx.restore();

            // Brushed gold frame outline
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = Math.max(2.6, w * 0.020);
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.stroke();
        });
        // Gold double bridge
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = Math.max(2.6, w * 0.020);
        ctx.beginPath();
        ctx.moveTo(-eyeX + sgW * 0.48, eyeY - sgH * 0.18);
        ctx.quadraticCurveTo(0, eyeY - sgH * 0.30, eyeX - sgW * 0.48, eyeY - sgH * 0.18);
        ctx.stroke();
    } else if (style === 'sleepy') {
        // Peaceful closed crescent eyes with soft lashes
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = Math.max(3, w * 0.022);
        ctx.lineCap = 'round';
        [-1, 1].forEach(dir => {
            const ex = dir * eyeX;
            ctx.beginPath();
            ctx.moveTo(ex - eyeR * 0.95, eyeY - eyeR * 0.05);
            ctx.quadraticCurveTo(ex, eyeY + eyeR * 0.85, ex + eyeR * 0.95, eyeY - eyeR * 0.05);
            ctx.stroke();
            // Cute dainty lower lash ticks
            ctx.lineWidth = Math.max(1.8, w * 0.013);
            ctx.beginPath();
            ctx.moveTo(ex + dir * eyeR * 0.65, eyeY + eyeR * 0.28);
            ctx.lineTo(ex + dir * eyeR * 0.95, eyeY + eyeR * 0.50);
            ctx.stroke();
            ctx.lineWidth = Math.max(3, w * 0.022);
        });
    } else {
        // Ultra-Cute Glossy 3D Kawaii Eyes (gradient iris + twin catchlights + lower sparkle crescent!)
        const blinkSquash = (Math.sin(nowSec * 1.45) > 0.97) ? 0.18 : 1.0;
        [-1, 1].forEach(dir => {
            const ex = dir * eyeX;
            ctx.save();
            ctx.translate(ex, eyeY);
            ctx.scale(1, blinkSquash);

            // Subtle white eye rim for pop
            ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
            ctx.beginPath(); ctx.arc(0, 0, eyeR * 1.12, 0, Math.PI * 2); ctx.fill();

            // Rich deep espresso-navy glossy iris
            const eg = ctx.createRadialGradient(-eyeR * 0.2, -eyeR * 0.2, eyeR * 0.1, 0, 0, eyeR);
            eg.addColorStop(0, '#1E293B');
            eg.addColorStop(0.7, '#0F172A');
            eg.addColorStop(1, '#020617');
            ctx.fillStyle = eg;
            ctx.beginPath(); ctx.arc(0, 0, eyeR, 0, Math.PI * 2); ctx.fill();

            // Soft lower iris sky/pink reflection glow
            ctx.fillStyle = style === 'sakura' ? 'rgba(249, 168, 212, 0.55)' : 'rgba(125, 211, 252, 0.45)';
            ctx.beginPath(); ctx.ellipse(0, eyeR * 0.48, eyeR * 0.55, eyeR * 0.26, 0, 0, Math.PI * 2); ctx.fill();

            // Large + tiny twin catchlight sparkles
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(-eyeR * 0.30, -eyeR * 0.32, eyeR * 0.34, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeR * 0.28, eyeR * 0.26, eyeR * 0.15, 0, Math.PI * 2); ctx.fill();

            // Star catchlight for King style
            if (style === 'king') {
                drawHeadgearSparkle(ctx, eyeR * 0.24, -eyeR * 0.20, eyeR * 0.38, '#FFDB00', 'rgba(255,219,0,0.65)');
            }

            // Cute dainty outer eyelashes for Bow & Sakura styles
            if (style === 'bow' || style === 'sakura') {
                ctx.strokeStyle = '#111827';
                ctx.lineWidth = Math.max(2, w * 0.015);
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(dir * eyeR * 0.78, -eyeR * 0.42);
                ctx.lineTo(dir * eyeR * 1.24, -eyeR * 0.68);
                ctx.moveTo(dir * eyeR * 0.88, -eyeR * 0.08);
                ctx.lineTo(dir * eyeR * 1.28, -eyeR * 0.22);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    // 6. BESPOKE HIGH-CRAFT ACCESSORIES FOR ALL 7 STYLES!
    if (style === 'classic') {
        // Subtle glowing studio sparkle & iconic mini IKEA yellow collar tag!
        drawHeadgearSparkle(ctx, -bodyRx * 0.62, faceBaseY - h * 0.26, w * 0.085, '#FFFFFF', 'rgba(255, 219, 0, 0.88)');
        drawHeadgearSparkle(ctx, bodyRx * 0.66, faceBaseY - h * 0.14, w * 0.065, '#FFDB00', 'rgba(255, 219, 0, 0.85)');
        // Tiny woven IKEA yellow tag tucked on right hood seam
        ctx.save();
        ctx.translate(bodyRx * 0.72, -h * 0.56);
        ctx.rotate(0.32);
        ctx.fillStyle = '#FFDB00';
        ctx.strokeStyle = '#0058A3';
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        ctx.beginPath(); ctx.roundRect(-w * 0.12, -h * 0.045, w * 0.24, h * 0.09, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0058A3';
        ctx.font = `900 ${Math.max(8, Math.round(w * 0.062))}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('SHAKU', 0, 0);
        ctx.restore();
    } else if (style === 'cool') {
        // Gleaming gold sparkle + Y2K Gold Lightning Bling Charm on hood collar!
        drawHeadgearSparkle(ctx, bodyRx * 0.54, eyeY - h * 0.18, w * 0.11, '#FFFFFF', 'rgba(250, 204, 21, 0.95)');
        drawHeadgearSparkle(ctx, -bodyRx * 0.58, faceBaseY - h * 0.22, w * 0.075, '#FACC15', 'rgba(250, 204, 21, 0.85)');
        // Chunky gold lightning badge pinned on hood
        ctx.save();
        ctx.translate(bodyRx * 0.62, -h * 0.64);
        ctx.rotate(0.22);
        const bz = w * 0.15;
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = Math.max(2, w * 0.015);
        ctx.beginPath();
        ctx.moveTo(bz * 0.1, -bz); ctx.lineTo(-bz * 0.55, bz * 0.12);
        ctx.lineTo(0, bz * 0.12); ctx.lineTo(-bz * 0.15, bz);
        ctx.lineTo(bz * 0.58, -bz * 0.15); ctx.lineTo(bz * 0.05, -bz * 0.15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    } else if (style === 'bow') {
        // Oversized Balletcore Glossy Satin Double-Bow (properly scaled to face width!)
        ctx.save();
        ctx.translate(-bodyRx * 0.42, bodyCy - bodyRy * 0.82);
        ctx.rotate(-0.30 + Math.sin(nowSec * 3.4) * 0.05);
        const bs = w * 0.34;

        // Flowing ribbon tails with glossy highlight
        ctx.fillStyle = '#FF4D9D';
        ctx.strokeStyle = '#BE185D';
        ctx.lineWidth = Math.max(2, w * 0.014);
        ctx.beginPath();
        ctx.moveTo(-bs * 0.15, bs * 0.05);
        ctx.quadraticCurveTo(-bs * 0.55, bs * 0.48, -bs * 0.42, bs * 0.88);
        ctx.lineTo(-bs * 0.16, bs * 0.72);
        ctx.quadraticCurveTo(-bs * 0.22, bs * 0.42, 0, bs * 0.12);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(bs * 0.15, bs * 0.05);
        ctx.quadraticCurveTo(bs * 0.48, bs * 0.46, bs * 0.38, bs * 0.86);
        ctx.lineTo(bs * 0.14, bs * 0.70);
        ctx.quadraticCurveTo(bs * 0.18, bs * 0.40, 0, bs * 0.12);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Plump 3D Satin Bow Loops
        [-1, 1].forEach(dir => {
            const bg = ctx.createRadialGradient(dir * bs * 0.45, -bs * 0.15, bs * 0.08, dir * bs * 0.48, 0, bs * 0.65);
            bg.addColorStop(0, '#FFB3D9');
            bg.addColorStop(0.55, '#FF4D9D');
            bg.addColorStop(1, '#DB2777');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(dir * bs * 0.55, -bs * 0.68, dir * bs * 1.15, -bs * 0.34, dir * bs * 0.96, bs * 0.16);
            ctx.bezierCurveTo(dir * bs * 0.82, bs * 0.56, dir * bs * 0.32, bs * 0.38, 0, bs * 0.08);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // Silk crease fold
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.lineWidth = Math.max(1.8, w * 0.012);
            ctx.beginPath();
            ctx.moveTo(dir * bs * 0.22, -bs * 0.04);
            ctx.quadraticCurveTo(dir * bs * 0.55, -bs * 0.18, dir * bs * 0.72, -bs * 0.04);
            ctx.stroke();
            ctx.strokeStyle = '#BE185D';
            ctx.lineWidth = Math.max(2, w * 0.014);
        });

        // Glossy pearl-studded center knot
        ctx.fillStyle = '#FF85C0';
        ctx.beginPath(); ctx.ellipse(0, bs * 0.02, bs * 0.22, bs * 0.20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(0, bs * 0.02, bs * 0.11, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        drawHeadgearSparkle(ctx, bodyRx * 0.62, faceBaseY - h * 0.22, w * 0.085, '#FFFFFF', 'rgba(255, 130, 198, 0.92)');
    } else if (style === 'king') {
        // 3D Bejeweled Royal Velvet & Gold Crown with Pearl Tips & Floating Shimmer!
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 1.00);
        ctx.rotate(-0.05 + Math.sin(nowSec * 2.5) * 0.025);
        const cw = w * 0.66, ch = h * 0.38;

        // Plush Crimson Velvet Inner Dome
        const vd = ctx.createRadialGradient(-cw * 0.08, -ch * 0.36, cw * 0.05, 0, -ch * 0.18, cw * 0.45);
        vd.addColorStop(0, '#EF4444');
        vd.addColorStop(0.7, '#B91C1C');
        vd.addColorStop(1, '#7F1D1D');
        ctx.fillStyle = vd;
        ctx.beginPath();
        ctx.ellipse(0, -ch * 0.14, cw * 0.42, ch * 0.38, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Brushed 3D Gold Crown Body
        const cg = ctx.createLinearGradient(-cw / 2, -ch * 0.5, cw / 2, ch * 0.5);
        cg.addColorStop(0, '#FEF08A');
        cg.addColorStop(0.35, '#FACC15');
        cg.addColorStop(0.7, '#EAB308');
        cg.addColorStop(1, '#FEF08A');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = Math.max(2.4, w * 0.017);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-cw * 0.46, ch * 0.38);
        ctx.lineTo(-cw * 0.56, -ch * 0.34);
        ctx.lineTo(-cw * 0.24, ch * 0.04);
        ctx.lineTo(0, -ch * 0.64);
        ctx.lineTo(cw * 0.24, ch * 0.04);
        ctx.lineTo(cw * 0.56, -ch * 0.34);
        ctx.lineTo(cw * 0.46, ch * 0.38);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Crown base gold band + plush ermine trim
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = Math.max(1.6, w * 0.012);
        ctx.beginPath(); ctx.roundRect(-cw * 0.48, ch * 0.26, cw * 0.96, ch * 0.18, ch * 0.09); ctx.fill(); ctx.stroke();

        // Gleaming Pearl Tips on all 3 Crown Peaks
        [[-cw * 0.56, -ch * 0.38], [0, -ch * 0.69], [cw * 0.56, -ch * 0.38]].forEach(([px, py]) => {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#CA8A04';
            ctx.lineWidth = Math.max(1.6, w * 0.012);
            ctx.beginPath(); ctx.arc(px, py, Math.max(4.5, w * 0.042), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Faceted Ruby & Sapphire Gems
        const drawGem = (gx, gy, gr, col) => {
            ctx.fillStyle = col;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.5, w * 0.011);
            ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.beginPath(); ctx.arc(gx - gr * 0.3, gy - gr * 0.3, gr * 0.32, 0, Math.PI * 2); ctx.fill();
        };
        drawGem(0, ch * 0.06, Math.max(5, w * 0.046), '#E11D48');
        drawGem(-cw * 0.28, ch * 0.12, Math.max(3.8, w * 0.034), '#2563EB');
        drawGem(cw * 0.28, ch * 0.12, Math.max(3.8, w * 0.034), '#2563EB');
        ctx.restore();

        drawHeadgearSparkle(ctx, -w * 0.44, bodyCy - bodyRy * 1.18, w * 0.095, '#FFFFFF', 'rgba(250, 204, 21, 0.95)');
        drawHeadgearSparkle(ctx, w * 0.46, bodyCy - bodyRy * 1.08, w * 0.08, '#FEF08A', 'rgba(250, 204, 21, 0.92)');
    } else if (style === 'sakura') {
        // Multi-Layered Watercolor Sakura Blossom Cluster + Sage Leaves + Drifting Animated Petals!
        ctx.save();
        ctx.translate(-bodyRx * 0.46, bodyCy - bodyRy * 0.76);
        ctx.rotate(-0.18);
        // Soft sage blossom leaves behind flowers
        ctx.fillStyle = '#86EFAC';
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        [[-w * 0.18, -h * 0.04, -0.6], [w * 0.16, -h * 0.12, 0.5]].forEach(([lx, ly, lr]) => {
            ctx.save(); ctx.translate(lx, ly); ctx.rotate(lr);
            ctx.beginPath(); ctx.ellipse(0, 0, w * 0.12, w * 0.052, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        });
        drawHeadgearSakuraFlower(ctx, 0, 0, w * 0.17, 0.15);
        drawHeadgearSakuraFlower(ctx, w * 0.19, -h * 0.07, w * 0.115, -0.4);
        ctx.restore();

        // Gently drifting animated sakura petals beside hood
        [[bodyRx * 0.72, faceBaseY - h * 0.16, 0], [-bodyRx * 0.80, faceBaseY + h * 0.12, 2.2]].forEach(([px, py, ph]) => {
            const dy = Math.sin(nowSec * 2.4 + ph) * h * 0.04;
            const rot = Math.sin(nowSec * 2.0 + ph) * 0.35 + 0.4;
            ctx.save();
            ctx.translate(px, py + dy);
            ctx.rotate(rot);
            ctx.fillStyle = '#FBCFE8';
            ctx.strokeStyle = 'rgba(219, 39, 119, 0.45)';
            ctx.lineWidth = 1.4;
            const pr = w * 0.068;
            ctx.beginPath();
            ctx.moveTo(0, -pr);
            ctx.bezierCurveTo(pr * 0.8, -pr * 0.5, pr * 0.6, pr * 0.6, 0, pr);
            ctx.bezierCurveTo(-pr * 0.6, pr * 0.6, -pr * 0.8, -pr * 0.5, 0, -pr);
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });
        drawHeadgearSparkle(ctx, bodyRx * 0.58, faceBaseY - h * 0.28, w * 0.085, '#FFFFFF', 'rgba(244, 114, 182, 0.92)');
    } else if (style === 'chef') {
        // Tall Pleated 3D French Chef Toque + IKEA Band + Embroidered Swedish Meatball Flag Badge!
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 0.95);
        const tw = w * 0.64, th = h * 0.44;

        // Soft 3D puffy cloud toque with gentle shading
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        const tg = ctx.createLinearGradient(-tw * 0.4, -th * 0.8, tw * 0.4, 0);
        tg.addColorStop(0, '#FFFFFF');
        tg.addColorStop(0.7, '#F8FAFC');
        tg.addColorStop(1, '#E2E8F0');
        ctx.fillStyle = tg;
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = Math.max(2.2, w * 0.016);
        ctx.beginPath();
        ctx.arc(-tw * 0.28, -th * 0.42, tw * 0.25, Math.PI * 0.65, Math.PI * 1.92);
        ctx.arc(0, -th * 0.60, tw * 0.29, Math.PI * 1.04, Math.PI * 1.96);
        ctx.arc(tw * 0.28, -th * 0.42, tw * 0.25, Math.PI * 1.08, Math.PI * 0.35);
        ctx.lineTo(tw * 0.37, 0);
        ctx.lineTo(-tw * 0.37, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Crisp vertical chef-hat fabric pleat lines
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = Math.max(1.6, w * 0.011);
        ctx.lineCap = 'round';
        [-0.22, -0.08, 0.08, 0.22].forEach(px => {
            ctx.beginPath();
            ctx.moveTo(tw * px, -th * 0.36);
            ctx.lineTo(tw * px * 0.92, -th * 0.14);
            ctx.stroke();
        });

        // IKEA Royal Blue & Yellow Chef Band
        ctx.fillStyle = '#0058A3';
        ctx.strokeStyle = '#003262';
        ctx.lineWidth = Math.max(2, w * 0.014);
        ctx.beginPath();
        ctx.roundRect(-tw * 0.39, -th * 0.16, tw * 0.78, th * 0.26, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(-tw * 0.37, -th * 0.04, tw * 0.74, th * 0.06);

        // Mini Swedish Meatball Emblem pinned center of chef band!
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFDB00';
        ctx.lineWidth = Math.max(1.8, w * 0.013);
        ctx.beginPath(); ctx.arc(0, -th * 0.03, Math.max(8, w * 0.075), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#78350F';
        ctx.beginPath(); ctx.arc(-w * 0.025, -th * 0.02, w * 0.024, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.025, -th * 0.02, w * 0.024, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -th * 0.06, w * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        drawHeadgearSparkle(ctx, bodyRx * 0.56, faceBaseY - h * 0.28, w * 0.085, '#FFFFFF', 'rgba(255, 219, 0, 0.92)');
    } else if (style === 'sleepy') {
        // Dreamy Starry Velvet Nightcap with Fluffy Cloud Brim, Bouncing Gold Pom-Pom & Floating Zzz!
        const pomBob = Math.sin(nowSec * 3.8) * h * 0.032;
        ctx.save();
        ctx.translate(bodyRx * 0.12, bodyCy - bodyRy * 0.92);
        ctx.rotate(0.24);
        const nw = w * 0.54, nh = h * 0.60;

        // Velvet Midnight-Indigo Nightcap Cone
        const ng = ctx.createLinearGradient(-nw * 0.5, -nh * 0.6, nw * 0.6, nh * 0.2);
        ng.addColorStop(0, '#4F46E5');
        ng.addColorStop(0.55, '#312E81');
        ng.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = ng;
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = Math.max(2.4, w * 0.017);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-nw * 0.56, nh * 0.10);
        ctx.bezierCurveTo(-nw * 0.22, -nh * 0.72, nw * 0.44, -nh * 0.58, nw * 0.78, nh * 0.04 + pomBob);
        ctx.quadraticCurveTo(nw * 0.28, nh * 0.18, -nw * 0.56, nh * 0.10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Tiny glowing golden stars & crescent moon embroidered on nightcap!
        ctx.fillStyle = '#FEF08A';
        drawHeadgearSparkle(ctx, -nw * 0.08, -nh * 0.24, w * 0.055, '#FEF08A', 'rgba(250, 204, 21, 0.7)');
        drawHeadgearSparkle(ctx, nw * 0.26, -nh * 0.18, w * 0.042, '#FFFFFF', 'rgba(254, 240, 138, 0.7)');

        // Fluffy Scalloped Cloud-Fleece Hat Brim
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#C7D2FE';
        ctx.lineWidth = Math.max(2, w * 0.014);
        ctx.beginPath();
        ctx.roundRect(-nw * 0.60, nh * 0.02, nw * 0.96, nh * 0.18, nh * 0.09);
        ctx.fill(); ctx.stroke();

        // Bouncing Fluffy Golden Pom-Pom
        const pmg = ctx.createRadialGradient(nw * 0.80, nh * 0.04 + pomBob, w * 0.01, nw * 0.82, nh * 0.06 + pomBob, Math.max(8, w * 0.085));
        pmg.addColorStop(0, '#FFFFFF');
        pmg.addColorStop(0.45, '#FEF08A');
        pmg.addColorStop(1, '#F59E0B');
        ctx.fillStyle = pmg;
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = Math.max(1.8, w * 0.012);
        ctx.beginPath();
        ctx.arc(nw * 0.82, nh * 0.06 + pomBob, Math.max(7, w * 0.075), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Translucent Inflating Sleep Bubble beside Shark's Forehead Mouth!
        const bScale = 0.82 + 0.34 * (0.5 + 0.5 * Math.sin(nowSec * 2.6));
        const br = Math.max(6, w * 0.072) * bScale;
        ctx.save();
        ctx.fillStyle = 'rgba(199, 210, 254, 0.68)';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.8, w * 0.012);
        ctx.beginPath(); ctx.arc(w * 0.11, mouthY + h * 0.02, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath(); ctx.arc(w * 0.11 - br * 0.32, mouthY + h * 0.02 - br * 0.32, br * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Animated Staggered Floating Z z z
        [
            { x: -bodyRx * 0.72, y: faceBaseY - h * 0.14, sz: 0.11, ph: 0 },
            { x: -bodyRx * 0.86, y: faceBaseY - h * 0.28, sz: 0.14, ph: 1.4 },
            { x: -bodyRx * 0.96, y: faceBaseY - h * 0.44, sz: 0.17, ph: 2.8 }
        ].forEach(z => {
            const dy = Math.sin(nowSec * 2.8 + z.ph) * h * 0.03;
            ctx.save();
            ctx.font = `900 ${Math.round(Math.max(11, w * z.sz))}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#312E81';
            ctx.lineWidth = Math.max(2.6, w * 0.020);
            ctx.strokeText('Z', z.x, z.y + dy);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText('Z', z.x, z.y + dy);
            ctx.restore();
        });
    }

    ctx.restore();
}
