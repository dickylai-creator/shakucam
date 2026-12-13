// ==========================================
// 8. FULL-SCREEN CAMERA CANVAS + AR ROSIE RABBIT PLUSH HOODIE ENGINE
// ==========================================
function toggleRosieHeadgear() {
    unlockSpeechEngine();
    rosieHeadgearEnabled = !rosieHeadgearEnabled;
    const btn = document.getElementById('btnARHeadgearToggle');
    const dot = document.getElementById('arStatusDot');
    const box = document.getElementById('arTuningBox');

    if (rosieHeadgearEnabled) {
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full text-xs font-black border-2 transition-all flex items-center gap-1.5 bg-rosiePink text-white border-rosieGold shadow';
        dot.className = 'w-2 h-2 rounded-full bg-green-400 animate-pulse';
        box.classList.remove('hidden');
        initFaceTrackers();
        if (voiceEnabled) speakCoachCommand('headgearOn');
        showToast(t('toastHeadgearOn'), '🐰');
    } else {
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full text-xs font-black border-2 transition-all flex items-center gap-1.5 bg-rosieGold text-rosieMocha border-white';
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
                ? 'bg-rosiePink text-white border-white shadow'
                : 'bg-white/15 text-white border-white/20'
        }">${getHeadgearLabel(s)}</button>
    `).join('');
}

function setHeadgearStyle(style) {
    headgearStyle = style;
    if (!rosieHeadgearEnabled) {
        toggleRosieHeadgear();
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

        // Gently keep vertical center balanced around eyes + mouth when available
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

function drawLayeredRosieHeadgears(ctx, faces, style, scaleMult, offsetY, canvasW, canvasH) {
    if (!faces || faces.length === 0) return;
    // Draw furthest / smallest face first, closest / largest face last so front headgear always layers over back headgear
    const sorted = [...faces].sort((a, b) => (a.w * a.h) - (b.w * b.h));

    for (let i = 0; i < sorted.length; i++) {
        const face = sorted[i];
        const hasFrontFaces = i < sorted.length - 1;

        ctx.save();
        if (hasFrontFaces) {
            // Protect foreground people's face holes so background bunny ears/paws never paint over a front person's face!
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
        drawRosieHeadgear(ctx, face, style, scaleMult, offsetY);
        ctx.restore();
    }
}

/**
 * Studio-Grade 3D Plush Rosie Rabbit Hoodie AR Engine (All 7 Styles!)
 * Faithful to Rosie's oat-beige plush fur, short rounded floppy bunny ears,
 * plump rosy-pink round button nose, tiny espresso bead eyes, stitched smile,
 * cuddly hugging paws & signature 5-point plush Star Tail.
 */
function drawHeadgearSparkle(ctx, cx, cy, r, fill = '#FFFFFF', glow = 'rgba(255, 224, 102, 0.88)') {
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
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 + 0.3;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28, r * 0.06, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

function drawHeadgearPlushStar(ctx, cx, cy, outerR, innerR, hi, mid, lo, outline, strokeW) {
    ctx.save();
    ctx.translate(cx, cy);
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        pts.push([Math.cos(ang) * r, Math.sin(ang) * r]);
    }
    const g = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, outerR * 0.1, 0, 0, outerR * 1.15);
    g.addColorStop(0, hi);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, lo);
    ctx.fillStyle = g;
    ctx.strokeStyle = outline;
    ctx.lineWidth = strokeW;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
        const prev = pts[(i + pts.length - 1) % pts.length];
        const curr = pts[i];
        const next = pts[(i + 1) % pts.length];
        const p1x = curr[0] + (prev[0] - curr[0]) * 0.22;
        const p1y = curr[1] + (prev[1] - curr[1]) * 0.22;
        const p2x = curr[0] + (next[0] - curr[0]) * 0.22;
        const p2y = curr[1] + (next[1] - curr[1]) * 0.22;
        if (i === 0) ctx.moveTo(p1x, p1y);
        else ctx.lineTo(p1x, p1y);
        ctx.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function drawRosieHeadgear(ctx, face, style, scaleMult, offsetY) {
    const w = face.w * scaleMult;
    const h = face.h * scaleMult;
    const scaledOffY = getHeadgearOffsetY(face, offsetY);
    const nowSec = (typeof performance !== 'undefined' && performance.now) ? (performance.now() / 1000) : 0.72;

    ctx.save();
    ctx.translate(face.cx, face.cy + scaledOffY);
    ctx.rotate(face.roll || 0);

    // Keep exact face-hole ellipse matching drawLayeredRosieHeadgears() multi-person depth protection!
    const bellyCy = 0;
    const bellyRx = w * 0.56;
    const bellyRy = h * 0.60;
    const rimRx = bellyRx + w * 0.115;
    const rimRy = bellyRy + h * 0.105;

    const bodyCy = -h * 0.27;
    const bodyRx = w * 0.90;
    const bodyRy = h * 1.03;

    // 7 Soft Plush Palettes anchored in Rosie Rabbit's warm oat-beige & strawberry-blush world!
    const paletteMap = {
        classic: {
            hi: '#F6ECE2', mid: '#E3D1BE', lo: '#C2AA92',
            outline: '#6B5344', rimA: '#FFFBF7', rimB: '#F2E5D8',
            innerPink: '#FBCFE8', stitch: 'rgba(107, 83, 68, 0.28)', blush: 'rgba(244, 132, 168, 0.78)',
            noseHi: '#FFC2D6', noseMid: '#EF7D9F', noseLo: '#C94F75', pom: '#F472B6'
        },
        bow: {
            hi: '#FFF0F5', mid: '#F9D6E4', lo: '#DF9FB9',
            outline: '#8A4665', rimA: '#FFFFFF', rimB: '#FCE7F3',
            innerPink: '#F9A8D4', stitch: 'rgba(255, 255, 255, 0.55)', blush: 'rgba(255, 115, 175, 0.84)',
            noseHi: '#FFB8D2', noseMid: '#E85A93', noseLo: '#B8336A', pom: '#FF6B9D'
        },
        cool: {
            hi: '#E8D8C8', mid: '#B99C84', lo: '#7B604C',
            outline: '#433226', rimA: '#FAF5F0', rimB: '#DECBB9',
            innerPink: '#F9A8D4', stitch: 'rgba(250, 204, 21, 0.45)', blush: 'rgba(244, 114, 182, 0.62)',
            noseHi: '#FFC2D6', noseMid: '#EC7296', noseLo: '#BE466A', pom: '#FACC15'
        },
        king: {
            hi: '#FFF8E7', mid: '#F1DEC4', lo: '#CFAF89',
            outline: '#6B5344', rimA: '#FFFDF5', rimB: '#FDE68A',
            innerPink: '#FBCFE8', stitch: 'rgba(234, 179, 8, 0.45)', blush: 'rgba(244, 132, 168, 0.78)',
            noseHi: '#FFC2D6', noseMid: '#EF7D9F', noseLo: '#C94F75', pom: '#FACC15'
        },
        sakura: {
            hi: '#FFEBF3', mid: '#F6BFD6', lo: '#D986AA',
            outline: '#8C3F62', rimA: '#FFFFFF', rimB: '#FCE7F3',
            innerPink: '#FBCFE8', stitch: 'rgba(255, 255, 255, 0.55)', blush: 'rgba(255, 90, 150, 0.82)',
            noseHi: '#FFC2D6', noseMid: '#EC5B91', noseLo: '#BE185D', pom: '#FF85C0'
        },
        chef: {
            hi: '#FAF1E6', mid: '#E8D5BF', lo: '#C7AC90',
            outline: '#6B5344', rimA: '#FFFFFF', rimB: '#FEF3C7',
            innerPink: '#FBCFE8', stitch: 'rgba(232, 90, 147, 0.35)', blush: 'rgba(244, 125, 162, 0.82)',
            noseHi: '#FFC2D6', noseMid: '#EF7D9F', noseLo: '#C94F75', pom: '#FB7185'
        },
        sleepy: {
            hi: '#F2EAF7', mid: '#D9CBE8', lo: '#A894C0',
            outline: '#56446C', rimA: '#FFFFFF', rimB: '#EDE9FE',
            innerPink: '#F5D0FE', stitch: 'rgba(254, 240, 138, 0.48)', blush: 'rgba(244, 114, 182, 0.76)',
            noseHi: '#FFC2D6', noseMid: '#EC78A0', noseLo: '#BE4A74', pom: '#FEF08A'
        }
    };
    const pal = paletteMap[style] || paletteMap.classic;
    const strokeW = Math.max(2.5, w * 0.019);
    const earWiggle = Math.sin(nowSec * 3.0) * 0.065;
    const tailWiggle = Math.sin(nowSec * 3.6) * 0.12;

    // 1. SIGNATURE 5-POINT PLUSH STAR TAIL peeking playfully on the lower-right side (wagging!)
    ctx.save();
    ctx.translate(bodyRx * 0.74, bodyCy + bodyRy * 0.68);
    ctx.rotate(0.28 + tailWiggle);
    drawHeadgearPlushStar(ctx, 0, 0, w * 0.26, w * 0.145, pal.hi, pal.mid, pal.lo, pal.outline, strokeW);
    ctx.restore();

    // 2. SIGNATURE SHORT ROUNDED FLOPPY PLUSH BUNNY EARS ON TOP (gently wiggling!)
    [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * w * 0.38, bodyCy - bodyRy * 0.84);
        ctx.rotate(dir * (0.34 + earWiggle));

        const earRx = w * 0.21;
        const earRy = h * 0.36;
        const eg = ctx.createRadialGradient(-dir * earRx * 0.25, -earRy * 0.45, earRx * 0.12, 0, -earRy * 0.25, earRy * 1.15);
        eg.addColorStop(0, pal.hi);
        eg.addColorStop(0.58, pal.mid);
        eg.addColorStop(1, pal.lo);
        ctx.fillStyle = eg;
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = strokeW;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.ellipse(0, -earRy * 0.36, earRx, earRy, dir * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Soft plush inner-ear fold shadow (faithful to Rosie's velvety folded rounded ears!)
        ctx.fillStyle = 'rgba(107, 83, 68, 0.14)';
        ctx.beginPath();
        ctx.ellipse(dir * earRx * 0.06, -earRy * 0.30, earRx * 0.46, earRy * 0.58, dir * 0.18, 0, Math.PI * 2);
        ctx.fill();

        // Soft top-edge fur sheen
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = Math.max(1.8, w * 0.014);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-dir * earRx * 0.16, -earRy * 0.42, earRx * 0.56, Math.PI * 1.12, Math.PI * 1.65);
        ctx.stroke();
        ctx.restore();
    });

    // 3. 3D VELVETY PLUSH ROSIE HOOD BODY + COZY FLEECE FACE COLLAR (clipped cleanly outside face hole!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 3, -h * 3, w * 6, h * 6);
    ctx.moveTo(bellyRx, bellyCy);
    ctx.ellipse(0, bellyCy, bellyRx, bellyRy, 0, 0, Math.PI * 2);
    ctx.clip('evenodd');

    // Soft ambient studio shadow behind hood
    ctx.save();
    ctx.shadowColor = 'rgba(65, 34, 48, 0.28)';
    ctx.shadowBlur = Math.max(12, w * 0.10);
    ctx.shadowOffsetY = Math.max(4, h * 0.03);

    // 3D Spherical Plush Fur Gradient
    const bodyGrad = ctx.createRadialGradient(-bodyRx * 0.28, bodyCy - bodyRy * 0.42, w * 0.12, 0, bodyCy, Math.max(bodyRx, bodyRy) * 1.18);
    bodyGrad.addColorStop(0, pal.hi);
    bodyGrad.addColorStop(0.56, pal.mid);
    bodyGrad.addColorStop(1, pal.lo);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Velvety upper crown sheen
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.ellipse(-bodyRx * 0.16, bodyCy - bodyRy * 0.62, bodyRx * 0.46, bodyRy * 0.19, -0.16, 0, Math.PI * 2);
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
    ctx.strokeStyle = 'rgba(107, 83, 68, 0.18)';
    ctx.lineWidth = Math.max(1.6, w * 0.012);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cozy Baby-Pink Inner Hood Lining around upper face opening
    ctx.strokeStyle = pal.innerPink;
    ctx.lineWidth = Math.max(4, w * 0.034);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, bellyRx + w * 0.020, bellyRy + h * 0.018, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // Subtle 3D inner-hood depth shadow right at face cutout edge
    ctx.strokeStyle = 'rgba(85, 55, 65, 0.22)';
    ctx.lineWidth = Math.max(2.4, w * 0.020);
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
            ctx.strokeStyle = 'rgba(219, 39, 119, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    }
    ctx.restore();

    // Crisp Soft Warm-Mocha Outer Hood Outline
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 3B. Cute Hood Drawstrings with Rosy Pom-Pom Tips tucked neatly under the chin rim!
    ctx.save();
    const chinY = bellyCy + rimRy * 0.96;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2.5, w * 0.020);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.07, chinY - h * 0.01);
    ctx.quadraticCurveTo(-w * 0.11, chinY + h * 0.10, -w * 0.08, chinY + h * 0.15);
    ctx.moveTo(w * 0.07, chinY - h * 0.01);
    ctx.quadraticCurveTo(w * 0.11, chinY + h * 0.10, w * 0.08, chinY + h * 0.15);
    ctx.stroke();
    ctx.fillStyle = pal.pom;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = Math.max(1.5, w * 0.010);
    ctx.beginPath(); ctx.arc(-w * 0.08, chinY + h * 0.16, Math.max(4, w * 0.036), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.08, chinY + h * 0.16, Math.max(4, w * 0.036), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 4. ADORABLE PLUMP HUGGING BUNNY PAWS ON SIDES (with tiny stitched toe marks!)
    [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * bodyRx * 0.84, -h * 0.02);
        ctx.rotate(dir * (0.14 + earWiggle * 0.6));
        const pGrad = ctx.createRadialGradient(-dir * w * 0.04, -h * 0.04, w * 0.02, dir * w * 0.06, h * 0.04, w * 0.28);
        pGrad.addColorStop(0, pal.hi);
        pGrad.addColorStop(0.65, pal.mid);
        pGrad.addColorStop(1, pal.lo);
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = strokeW;
        ctx.beginPath();
        ctx.ellipse(dir * w * 0.08, h * 0.04, w * 0.17, h * 0.13, dir * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute tiny stitched bunny paw lines
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(dir * w * 0.16, h * 0.08);
        ctx.lineTo(dir * w * 0.21, h * 0.11);
        ctx.moveTo(dir * w * 0.12, h * 0.11);
        ctx.lineTo(dir * w * 0.16, h * 0.15);
        ctx.stroke();
        ctx.restore();
    });

    // 5. SIGNATURE ROSIE RABBIT FACE ON FOREHEAD!
    const faceBaseY = -h * 0.94;
    const eyeY = faceBaseY - h * 0.09;
    const eyeX = w * 0.22; // Close-set sweet minimalist bunny eyes!
    const eyeR = Math.max(5.5, w * 0.056);
    const noseY = faceBaseY + h * 0.03;
    const mouthY = faceBaseY + h * 0.14;

    // Airbrushed Soft Radial Cheek Blush + Cute Kawaii Shine Dashes (//)
    [-1, 1].forEach(dir => {
        const bx = dir * w * 0.42;
        const by = noseY + h * 0.02;
        const br = Math.max(10, w * 0.115);
        const bg = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
        bg.addColorStop(0, pal.blush);
        bg.addColorStop(0.65, pal.blush.replace(/[\d.]+\)$/, '0.30)'));
        bg.addColorStop(1, 'rgba(244, 132, 168, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(bx, by, br * 1.15, br * 0.76, 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = Math.max(1.4, w * 0.010);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - br * 0.24, by + br * 0.10); ctx.lineTo(bx - br * 0.08, by - br * 0.14);
        ctx.moveTo(bx + br * 0.06, by + br * 0.10); ctx.lineTo(bx + br * 0.22, by - br * 0.14);
        ctx.stroke();
    });

    // Signature Sweet Curved Stitched Smile directly under the plump pink nose!
    ctx.save();
    ctx.strokeStyle = '#231B17';
    ctx.lineWidth = Math.max(2.4, w * 0.018);
    ctx.lineCap = 'round';
    if (style === 'cool') {
        ctx.beginPath();
        ctx.moveTo(-w * 0.12, mouthY + h * 0.01);
        ctx.quadraticCurveTo(w * 0.03, mouthY + h * 0.07, w * 0.15, mouthY - h * 0.03);
        ctx.stroke();
    } else if (style === 'sleepy') {
        ctx.beginPath();
        ctx.arc(-w * 0.042, mouthY - h * 0.01, w * 0.042, 0.15, Math.PI - 0.1);
        ctx.arc(w * 0.042, mouthY - h * 0.01, w * 0.042, 0.1, Math.PI - 0.15);
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(-w * 0.14, mouthY - h * 0.02);
        ctx.quadraticCurveTo(0, mouthY + h * 0.10, w * 0.14, mouthY - h * 0.02);
        ctx.stroke();
    }
    ctx.restore();

    // SIGNATURE PLUMP 3D ROSY-PINK ROUND BUTTON NOSE!
    ctx.save();
    const noseRx = Math.max(8, w * 0.105);
    const noseRy = Math.max(7, h * 0.082);
    ctx.shadowColor = 'rgba(184, 51, 106, 0.25)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    const nGrad = ctx.createRadialGradient(-noseRx * 0.28, noseY - noseRy * 0.28, noseRx * 0.12, 0, noseY, noseRx * 1.15);
    nGrad.addColorStop(0, pal.noseHi);
    nGrad.addColorStop(0.55, pal.noseMid);
    nGrad.addColorStop(1, pal.noseLo);
    ctx.fillStyle = nGrad;
    ctx.strokeStyle = '#9D3B5D';
    ctx.lineWidth = Math.max(1.8, w * 0.013);
    ctx.beginPath();
    ctx.ellipse(0, noseY, noseRx, noseRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    // Glossy plush nose catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    ctx.ellipse(-noseRx * 0.30, noseY - noseRy * 0.30, noseRx * 0.28, noseRy * 0.20, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Eyes: Y2K Mirror Shades (cool) | Peaceful Sleepy Lashes (sleepy) | Signature Glossy Bead Eyes
    if (style === 'cool') {
        const sgW = w * 0.35, sgH = h * 0.19;
        const sweep = ((nowSec * 0.75) % 1.8) - 0.4;
        [-1, 1].forEach(dir => {
            const lx = dir * (w * 0.27) - sgW * 0.5;
            const ly = eyeY - sgH * 0.45;
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 3;
            const lg = ctx.createLinearGradient(lx, ly, lx + sgW, ly + sgH);
            lg.addColorStop(0, '#271C19');
            lg.addColorStop(0.5, '#181210');
            lg.addColorStop(1, '#4A1D3D');
            ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.clip();
            const sx = lx + sgW * sweep;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
            ctx.beginPath();
            ctx.moveTo(sx, ly); ctx.lineTo(sx + sgW * 0.26, ly);
            ctx.lineTo(sx + sgW * 0.06, ly + sgH); ctx.lineTo(sx - sgW * 0.20, ly + sgH);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255, 194, 214, 0.26)';
            ctx.beginPath();
            ctx.moveTo(sx + sgW * 0.30, ly); ctx.lineTo(sx + sgW * 0.40, ly);
            ctx.lineTo(sx + sgW * 0.20, ly + sgH); ctx.lineTo(sx + sgW * 0.10, ly + sgH);
            ctx.closePath(); ctx.fill();
            ctx.restore();

            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = Math.max(2.4, w * 0.019);
            ctx.beginPath();
            ctx.roundRect(lx, ly, sgW, sgH, [sgH * 0.28, sgH * 0.28, sgH * 0.48, sgH * 0.48]);
            ctx.stroke();
        });
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = Math.max(2.4, w * 0.019);
        ctx.beginPath();
        ctx.moveTo(-(w * 0.27) + sgW * 0.48, eyeY - sgH * 0.12);
        ctx.quadraticCurveTo(0, eyeY - sgH * 0.24, (w * 0.27) - sgW * 0.48, eyeY - sgH * 0.12);
        ctx.stroke();
    } else if (style === 'sleepy') {
        ctx.strokeStyle = '#3B2A4D';
        ctx.lineWidth = Math.max(2.8, w * 0.020);
        ctx.lineCap = 'round';
        [-1, 1].forEach(dir => {
            const ex = dir * eyeX;
            ctx.beginPath();
            ctx.moveTo(ex - eyeR * 1.15, eyeY - eyeR * 0.05);
            ctx.quadraticCurveTo(ex, eyeY + eyeR * 0.95, ex + eyeR * 1.15, eyeY - eyeR * 0.05);
            ctx.stroke();
            ctx.lineWidth = Math.max(1.6, w * 0.012);
            ctx.beginPath();
            ctx.moveTo(ex + dir * eyeR * 0.72, eyeY + eyeR * 0.30);
            ctx.lineTo(ex + dir * eyeR * 1.08, eyeY + eyeR * 0.56);
            ctx.stroke();
            ctx.lineWidth = Math.max(2.8, w * 0.020);
        });
    } else {
        // Signature Glossy Dark Espresso Bead Eyes (faithful to Rosie Rabbit's sweet minimalist face!)
        const blinkSquash = (Math.sin(nowSec * 1.45) > 0.97) ? 0.18 : 1.0;
        [-1, 1].forEach(dir => {
            const ex = dir * eyeX;
            ctx.save();
            ctx.translate(ex, eyeY);
            ctx.scale(1, blinkSquash);

            ctx.fillStyle = '#231B17';
            ctx.beginPath();
            ctx.ellipse(0, 0, eyeR * 0.94, eyeR * 1.12, 0, 0, Math.PI * 2);
            ctx.fill();

            // Crisp twin gloss catchlights
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(-eyeR * 0.26, -eyeR * 0.34, eyeR * 0.32, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeR * 0.24, eyeR * 0.28, eyeR * 0.14, 0, Math.PI * 2); ctx.fill();

            if (style === 'king') {
                drawHeadgearSparkle(ctx, eyeR * 0.22, -eyeR * 0.18, eyeR * 0.42, '#FFE066', 'rgba(255,224,102,0.72)');
            }

            if (style === 'bow' || style === 'sakura') {
                ctx.strokeStyle = '#231B17';
                ctx.lineWidth = Math.max(1.8, w * 0.014);
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(dir * eyeR * 0.82, -eyeR * 0.44);
                ctx.lineTo(dir * eyeR * 1.32, -eyeR * 0.72);
                ctx.moveTo(dir * eyeR * 0.90, -eyeR * 0.06);
                ctx.lineTo(dir * eyeR * 1.34, -eyeR * 0.22);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    // 6. BESPOKE HIGH-CRAFT ACCESSORIES FOR ALL 7 STYLES!
    if (style === 'classic') {
        drawHeadgearSparkle(ctx, -bodyRx * 0.62, faceBaseY - h * 0.26, w * 0.085, '#FFFFFF', 'rgba(255, 224, 102, 0.90)');
        drawHeadgearSparkle(ctx, bodyRx * 0.66, faceBaseY - h * 0.14, w * 0.068, '#FFE066', 'rgba(244, 114, 182, 0.82)');
        // Tiny woven pink/cream "ROSIE ⭐" plush tag tucked on right hood seam
        ctx.save();
        ctx.translate(bodyRx * 0.72, -h * 0.56);
        ctx.rotate(0.32);
        ctx.fillStyle = '#FFE4F0';
        ctx.strokeStyle = '#E85A93';
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        ctx.beginPath(); ctx.roundRect(-w * 0.13, -h * 0.045, w * 0.26, h * 0.09, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#B8336A';
        ctx.font = `900 ${Math.max(8, Math.round(w * 0.058))}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ROSIE ★', 0, 0);
        ctx.restore();
    } else if (style === 'cool') {
        drawHeadgearSparkle(ctx, bodyRx * 0.54, eyeY - h * 0.18, w * 0.11, '#FFFFFF', 'rgba(250, 204, 21, 0.95)');
        drawHeadgearSparkle(ctx, -bodyRx * 0.58, faceBaseY - h * 0.22, w * 0.075, '#FACC15', 'rgba(250, 204, 21, 0.85)');
        // Gold star-bolt badge pinned on hood
        ctx.save();
        ctx.translate(bodyRx * 0.62, -h * 0.64);
        ctx.rotate(0.22);
        const bz = w * 0.15;
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#433226';
        ctx.lineWidth = Math.max(2, w * 0.015);
        ctx.beginPath();
        ctx.moveTo(bz * 0.1, -bz); ctx.lineTo(-bz * 0.55, bz * 0.12);
        ctx.lineTo(0, bz * 0.12); ctx.lineTo(-bz * 0.15, bz);
        ctx.lineTo(bz * 0.58, -bz * 0.15); ctx.lineTo(bz * 0.05, -bz * 0.15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    } else if (style === 'bow') {
        // Oversized Balletcore Glossy Satin Double-Bow pinned neatly beside left ear!
        ctx.save();
        ctx.translate(-bodyRx * 0.42, bodyCy - bodyRy * 0.82);
        ctx.rotate(-0.28 + Math.sin(nowSec * 3.4) * 0.05);
        const bs = w * 0.34;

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

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.lineWidth = Math.max(1.8, w * 0.012);
            ctx.beginPath();
            ctx.moveTo(dir * bs * 0.22, -bs * 0.04);
            ctx.quadraticCurveTo(dir * bs * 0.55, -bs * 0.18, dir * bs * 0.72, -bs * 0.04);
            ctx.stroke();
            ctx.strokeStyle = '#BE185D';
            ctx.lineWidth = Math.max(2, w * 0.014);
        });

        ctx.fillStyle = '#FF85C0';
        ctx.beginPath(); ctx.ellipse(0, bs * 0.02, bs * 0.22, bs * 0.20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(0, bs * 0.02, bs * 0.11, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        drawHeadgearSparkle(ctx, bodyRx * 0.62, faceBaseY - h * 0.22, w * 0.085, '#FFFFFF', 'rgba(255, 130, 198, 0.92)');
    } else if (style === 'king') {
        // 3D Bejeweled Star Princess Crown perched cleanly between Rosie's bunny ears!
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 0.98);
        ctx.rotate(-0.04 + Math.sin(nowSec * 2.5) * 0.025);
        const cw = w * 0.58, ch = h * 0.34;

        const vd = ctx.createRadialGradient(-cw * 0.08, -ch * 0.36, cw * 0.05, 0, -ch * 0.18, cw * 0.45);
        vd.addColorStop(0, '#F43F5E');
        vd.addColorStop(0.7, '#BE123C');
        vd.addColorStop(1, '#881337');
        ctx.fillStyle = vd;
        ctx.beginPath();
        ctx.ellipse(0, -ch * 0.14, cw * 0.42, ch * 0.38, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        const cg = ctx.createLinearGradient(-cw / 2, -ch * 0.5, cw / 2, ch * 0.5);
        cg.addColorStop(0, '#FEF08A');
        cg.addColorStop(0.35, '#FACC15');
        cg.addColorStop(0.7, '#EAB308');
        cg.addColorStop(1, '#FEF08A');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = Math.max(2.2, w * 0.016);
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

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#F9A8D4';
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        ctx.beginPath(); ctx.roundRect(-cw * 0.48, ch * 0.26, cw * 0.96, ch * 0.18, ch * 0.09); ctx.fill(); ctx.stroke();

        [[-cw * 0.56, -ch * 0.38], [0, -ch * 0.69], [cw * 0.56, -ch * 0.38]].forEach(([px, py]) => {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#CA8A04';
            ctx.lineWidth = Math.max(1.5, w * 0.011);
            ctx.beginPath(); ctx.arc(px, py, Math.max(4, w * 0.038), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        const drawGem = (gx, gy, gr, col) => {
            ctx.fillStyle = col;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.4, w * 0.010);
            ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            ctx.beginPath(); ctx.arc(gx - gr * 0.3, gy - gr * 0.3, gr * 0.32, 0, Math.PI * 2); ctx.fill();
        };
        drawGem(0, ch * 0.06, Math.max(4.5, w * 0.042), '#EC4899');
        drawGem(-cw * 0.28, ch * 0.12, Math.max(3.4, w * 0.031), '#F472B6');
        drawGem(cw * 0.28, ch * 0.12, Math.max(3.4, w * 0.031), '#F472B6');
        ctx.restore();

        drawHeadgearSparkle(ctx, -w * 0.44, bodyCy - bodyRy * 1.18, w * 0.09, '#FFFFFF', 'rgba(250, 204, 21, 0.95)');
        drawHeadgearSparkle(ctx, w * 0.46, bodyCy - bodyRy * 1.08, w * 0.075, '#FEF08A', 'rgba(250, 204, 21, 0.92)');
    } else if (style === 'sakura') {
        ctx.save();
        ctx.translate(-bodyRx * 0.44, bodyCy - bodyRy * 0.78);
        ctx.rotate(-0.18);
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
        // Tall Pleated French Pastry Chef Toque + Strawberry Shortcake Badge!
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 0.94);
        const tw = w * 0.58, th = h * 0.40;

        ctx.save();
        ctx.shadowColor = 'rgba(65, 34, 48, 0.20)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        const tg = ctx.createLinearGradient(-tw * 0.4, -th * 0.8, tw * 0.4, 0);
        tg.addColorStop(0, '#FFFFFF');
        tg.addColorStop(0.7, '#FFF9F5');
        tg.addColorStop(1, '#F3E8DC');
        ctx.fillStyle = tg;
        ctx.strokeStyle = '#9C7E69';
        ctx.lineWidth = Math.max(2.0, w * 0.015);
        ctx.beginPath();
        ctx.arc(-tw * 0.28, -th * 0.42, tw * 0.25, Math.PI * 0.65, Math.PI * 1.92);
        ctx.arc(0, -th * 0.60, tw * 0.29, Math.PI * 1.04, Math.PI * 1.96);
        ctx.arc(tw * 0.28, -th * 0.42, tw * 0.25, Math.PI * 1.08, Math.PI * 0.35);
        ctx.lineTo(tw * 0.37, 0);
        ctx.lineTo(-tw * 0.37, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = 'rgba(156, 126, 105, 0.45)';
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        ctx.lineCap = 'round';
        [-0.22, -0.08, 0.08, 0.22].forEach(px => {
            ctx.beginPath();
            ctx.moveTo(tw * px, -th * 0.36);
            ctx.lineTo(tw * px * 0.92, -th * 0.14);
            ctx.stroke();
        });

        // Strawberry-pink & cream pastry chef ribbon band
        ctx.fillStyle = '#E85A93';
        ctx.strokeStyle = '#9D2859';
        ctx.lineWidth = Math.max(1.8, w * 0.013);
        ctx.beginPath();
        ctx.roundRect(-tw * 0.39, -th * 0.16, tw * 0.78, th * 0.26, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.fillRect(-tw * 0.37, -th * 0.04, tw * 0.74, th * 0.06);

        // Mini Strawberry Emblem pinned center of chef band
        const sr = Math.max(7, w * 0.068);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = Math.max(1.8, w * 0.012);
        ctx.beginPath(); ctx.arc(0, -th * 0.03, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E11D48';
        ctx.beginPath();
        ctx.moveTo(0, -th * 0.03 + sr * 0.56);
        ctx.bezierCurveTo(-sr * 0.55, -th * 0.03 + sr * 0.12, -sr * 0.42, -th * 0.03 - sr * 0.42, 0, -th * 0.03 - sr * 0.38);
        ctx.bezierCurveTo(sr * 0.42, -th * 0.03 - sr * 0.42, sr * 0.55, -th * 0.03 + sr * 0.12, 0, -th * 0.03 + sr * 0.56);
        ctx.fill();
        ctx.fillStyle = '#16A34A';
        ctx.beginPath(); ctx.arc(0, -th * 0.03 - sr * 0.40, sr * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        drawHeadgearSparkle(ctx, bodyRx * 0.56, faceBaseY - h * 0.28, w * 0.085, '#FFFFFF', 'rgba(255, 224, 102, 0.92)');
    } else if (style === 'sleepy') {
        const pomBob = Math.sin(nowSec * 3.8) * h * 0.032;
        ctx.save();
        ctx.translate(bodyRx * 0.10, bodyCy - bodyRy * 0.90);
        ctx.rotate(0.24);
        const nw = w * 0.50, nh = h * 0.54;

        const ng = ctx.createLinearGradient(-nw * 0.5, -nh * 0.6, nw * 0.6, nh * 0.2);
        ng.addColorStop(0, '#8B5CF6');
        ng.addColorStop(0.55, '#6D28D9');
        ng.addColorStop(1, '#4C1D95');
        ctx.fillStyle = ng;
        ctx.strokeStyle = '#3B0764';
        ctx.lineWidth = Math.max(2.2, w * 0.016);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-nw * 0.56, nh * 0.10);
        ctx.bezierCurveTo(-nw * 0.22, -nh * 0.72, nw * 0.44, -nh * 0.58, nw * 0.78, nh * 0.04 + pomBob);
        ctx.quadraticCurveTo(nw * 0.28, nh * 0.18, -nw * 0.56, nh * 0.10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        drawHeadgearSparkle(ctx, -nw * 0.08, -nh * 0.24, w * 0.052, '#FEF08A', 'rgba(250, 204, 21, 0.7)');
        drawHeadgearSparkle(ctx, nw * 0.26, -nh * 0.18, w * 0.040, '#FFFFFF', 'rgba(254, 240, 138, 0.7)');

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#DDD6FE';
        ctx.lineWidth = Math.max(2, w * 0.014);
        ctx.beginPath();
        ctx.roundRect(-nw * 0.60, nh * 0.02, nw * 0.96, nh * 0.18, nh * 0.09);
        ctx.fill(); ctx.stroke();

        // Bouncing Golden Star Pom-Pom on Nightcap Tip!
        drawHeadgearPlushStar(
            ctx,
            nw * 0.82,
            nh * 0.06 + pomBob,
            Math.max(8, w * 0.092),
            Math.max(4.5, w * 0.048),
            '#FFFFFF',
            '#FEF08A',
            '#F59E0B',
            '#B45309',
            Math.max(1.6, w * 0.011)
        );
        ctx.restore();

        // Inflating Sleep Bubble beside Rosie's Forehead Smile
        const bScale = 0.82 + 0.34 * (0.5 + 0.5 * Math.sin(nowSec * 2.6));
        const br = Math.max(6, w * 0.068) * bScale;
        ctx.save();
        ctx.fillStyle = 'rgba(221, 214, 254, 0.72)';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.8, w * 0.012);
        ctx.beginPath(); ctx.arc(w * 0.11, mouthY + h * 0.01, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath(); ctx.arc(w * 0.11 - br * 0.32, mouthY + h * 0.01 - br * 0.32, br * 0.28, 0, Math.PI * 2); ctx.fill();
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
            ctx.strokeStyle = '#4C1D95';
            ctx.lineWidth = Math.max(2.6, w * 0.020);
            ctx.strokeText('Z', z.x, z.y + dy);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText('Z', z.x, z.y + dy);
            ctx.restore();
        });
    }

    ctx.restore();
}
