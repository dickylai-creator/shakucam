// ==========================================
// 8. FULL-SCREEN CAMERA CANVAS + AR BELLY-SHARK ENGINE
// ==========================================
function toggleSharkHeadgear() {
    sharkHeadgearEnabled = !sharkHeadgearEnabled;
    const btn = document.getElementById('btnARHeadgearToggle');
    const dot = document.getElementById('arStatusDot');
    const box = document.getElementById('arTuningBox');

    if (sharkHeadgearEnabled) {
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full text-xs font-black border-2 transition-all flex items-center gap-1.5 bg-ikeaBlue text-ikeaYellow border-ikeaYellow shadow';
        dot.className = 'w-2 h-2 rounded-full bg-green-400 animate-pulse';
        box.classList.remove('hidden');
        initFaceTrackers();
        showToast('🦈 Q 版肚腩鯊頭套 AR 已開啟！', '🦈');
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
        }">${s.label}</button>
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

async function initFaceTrackers() {
    if (mpFaceDetector || mpLoading || mpFailed) return;
    mpLoading = true;
    setARStatusText('⏳ 載入 AI 人臉追蹤引擎...');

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
                uploadedPhotoFaces = res.detections.map(det => {
                    const b = det.boundingBox;
                    return {
                        nx: (b.originX + b.width / 2) / img.width,
                        ny: (b.originY + b.height / 2) / img.height,
                        nw: b.width / img.width,
                        nh: b.height / img.height,
                        roll: 0
                    };
                });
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
        const posAlpha = moveDist < 4 ? 0.18 : (moveDist > 28 ? 0.55 : 0.35);

        prev.cx += (curr.cx - prev.cx) * posAlpha;
        prev.cy += (curr.cy - prev.cy) * posAlpha;
        prev.w += (curr.w - prev.w) * 0.25;
        prev.h += (curr.h - prev.h) * 0.25;
        prev.roll += (curr.roll - prev.roll) * 0.25;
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
                rawFaces = res.detections.map(det => {
                    const b = det.boundingBox;
                    let cx = dx + (b.originX + b.width / 2) * scale;
                    const cy = dy + (b.originY + b.height / 2) * scale;
                    let roll = 0;
                    if (det.keypoints && det.keypoints.length >= 2) {
                        const k0 = det.keypoints[0], k1 = det.keypoints[1];
                        const leftEye = k0.x <= k1.x ? k0 : k1;
                        const rightEye = k0.x <= k1.x ? k1 : k0;
                        const edx = (rightEye.x - leftEye.x) * vw;
                        const edy = (rightEye.y - leftEye.y) * vh;
                        if (edx > 4) roll = Math.max(-0.65, Math.min(0.65, Math.atan2(edy, edx)));
                    }
                    if (isMirrored) { cx = cw - cx; roll = -roll; }
                    return { cx, cy, w: b.width * scale, h: b.height * scale, roll };
                });
                setARStatusText(`✨ AI 追蹤中（${rawFaces.length} 張人臉）`);
            } else {
                setARStatusText('👀 搵緊你塊面...');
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
                setARStatusText(`✨ 原生追蹤中（${rawFaces.length} 張）`);
            }
        }
        updateTrackedFaces(rawFaces, now);
    } catch (e) {
    } finally {
        isDetectingFrame = false;
    }
}

/**
 * Pure Canvas 2D Q-Version Whole-Body Belly Shark Headgear
 * Cute shark head on top, transparent hollow belly opening for the user's face!
 */
function drawSharkHeadgear(ctx, face, style, scaleMult, offsetY) {
    const w = face.w * scaleMult;
    const h = face.h * scaleMult;

    ctx.save();
    ctx.translate(face.cx, face.cy + offsetY);
    ctx.rotate(face.roll || 0);

    const bellyCy = 0;
    const bellyRx = w * 0.56;
    const bellyRy = h * 0.60;
    const rimRx = bellyRx + w * 0.085;
    const rimRy = bellyRy + h * 0.085;

    const bodyCy = -h * 0.28;
    const bodyRx = w * 0.88;
    const bodyRy = h * 1.03;

    const paletteMap = {
        sakura: {
            outline: '#9D174D',
            body: '#F472B6',
            grad: ['#F9A8D4', '#F472B6', '#EC4899'],
            rim: '#FFF1F2'
        },
        king: {
            outline: '#1E3A8A',
            body: '#2563EB',
            grad: ['#3B82F6', '#1D4ED8', '#1E40AF'],
            rim: '#FEF9C3'
        },
        sleepy: {
            outline: '#312E81',
            body: '#6366F1',
            grad: ['#818CF8', '#6366F1', '#4F46E5'],
            rim: '#EEF2FF'
        }
    };
    const pal = paletteMap[style] || {
        outline: '#2F556D',
        body: '#4A7C9B',
        grad: ['#5A8CAE', '#4A7C9B', '#3B6682'],
        rim: '#F1F5F9'
    };

    const outlineColor = pal.outline;
    const bodyBlue = pal.body;
    const strokeW = Math.max(3, w * 0.024);

    // 1. Tail Fin
    ctx.fillStyle = outlineColor;
    ctx.beginPath();
    ctx.moveTo(w * 0.02, bodyCy + bodyRy * 0.90);
    ctx.quadraticCurveTo(w * 0.52, bodyCy + bodyRy * 1.24, w * 0.82, bodyCy + bodyRy * 0.96);
    ctx.quadraticCurveTo(w * 0.58, bodyCy + bodyRy * 0.74, w * 0.28, bodyCy + bodyRy * 0.78);
    ctx.closePath();
    ctx.fill();

    // 2. Dorsal Fin
    ctx.fillStyle = bodyBlue;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = strokeW;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.14, bodyCy - bodyRy * 0.96);
    ctx.quadraticCurveTo(w * 0.04, bodyCy - bodyRy * 1.38, w * 0.26, bodyCy - bodyRy * 0.94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Shark Body + White Plush Belly Rim (clipped strictly OUTSIDE face hole!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 3, -h * 3, w * 6, h * 6);
    ctx.moveTo(bellyRx, bellyCy);
    ctx.ellipse(0, bellyCy, bellyRx, bellyRy, 0, 0, Math.PI * 2);
    ctx.clip('evenodd');

    const grad = ctx.createLinearGradient(0, bodyCy - bodyRy, 0, bodyCy + bodyRy);
    grad.addColorStop(0, pal.grad[0]);
    grad.addColorStop(0.6, pal.grad[1]);
    grad.addColorStop(1, pal.grad[2]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean white plush belly ring around user's face
    ctx.fillStyle = pal.rim;
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = Math.max(2, w * 0.015);
    ctx.beginPath();
    ctx.ellipse(0, bellyCy, bellyRx + 1.5, bellyRy + 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Outer Body Outline
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Side Flippers
    ctx.fillStyle = bodyBlue;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.moveTo(-bodyRx * 0.88, -h * 0.14);
    ctx.quadraticCurveTo(-bodyRx * 1.24, h * 0.02, -bodyRx * 0.96, h * 0.24);
    ctx.quadraticCurveTo(-bodyRx * 0.72, h * 0.18, -bodyRx * 0.74, -h * 0.02);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(bodyRx * 0.88, -h * 0.14);
    ctx.quadraticCurveTo(bodyRx * 1.24, h * 0.02, bodyRx * 0.96, h * 0.24);
    ctx.quadraticCurveTo(bodyRx * 0.72, h * 0.18, bodyRx * 0.74, -h * 0.02);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 5. Cute Shark Face on Forehead
    const faceBaseY = -h * 0.94;
    const eyeY = faceBaseY - h * 0.07;
    const eyeX = w * 0.29;
    const eyeR = Math.max(6, w * 0.072);

    // Blush Cheeks
    ctx.fillStyle = 'rgba(255, 143, 163, 0.82)';
    ctx.beginPath(); ctx.arc(-eyeX * 1.48, eyeY + eyeR * 1.45, eyeR * 1.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(eyeX * 1.48, eyeY + eyeR * 1.45, eyeR * 1.15, 0, Math.PI * 2); ctx.fill();

    // Smiling Mouth & Teeth (peaceful smile for sleepy style)
    const mouthY = faceBaseY + h * 0.07;
    const mouthW = style === 'sleepy' ? w * 0.14 : w * 0.22;
    const mouthH = style === 'sleepy' ? h * 0.09 : h * 0.15;
    ctx.fillStyle = '#FF8FA3';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(2, w * 0.016);
    ctx.beginPath();
    ctx.moveTo(-mouthW, mouthY);
    ctx.quadraticCurveTo(0, mouthY + mouthH * 1.75, mouthW, mouthY);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (style !== 'sleepy') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        const steps = 6, stepW = (mouthW * 1.76) / steps, startX = -mouthW * 0.88;
        ctx.moveTo(startX, mouthY + 1);
        for (let i = 0; i < steps; i++) {
            ctx.lineTo(startX + i * stepW + stepW * 0.5, mouthY + mouthH * 0.44);
            ctx.lineTo(startX + (i + 1) * stepW, mouthY + 1);
        }
        ctx.closePath();
        ctx.fill();
    }

    // Eyes / Sunglasses / Sleepy Eyes
    if (style === 'cool') {
        ctx.fillStyle = '#111827';
        ctx.strokeStyle = '#FFDB00';
        ctx.lineWidth = Math.max(2.5, w * 0.02);
        const sgW = w * 0.34, sgH = h * 0.18;
        ctx.beginPath(); ctx.roundRect(-eyeX - sgW * 0.5, eyeY - sgH * 0.5, sgW, sgH, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(eyeX - sgW * 0.5, eyeY - sgH * 0.5, sgW, sgH, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-eyeX + sgW * 0.5, eyeY); ctx.lineTo(eyeX - sgW * 0.5, eyeY); ctx.stroke();
    } else if (style === 'sleepy') {
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = Math.max(3, w * 0.022);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeX - eyeR * 0.9, eyeY);
        ctx.quadraticCurveTo(-eyeX, eyeY + eyeR * 0.85, -eyeX + eyeR * 0.9, eyeY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(eyeX - eyeR * 0.9, eyeY);
        ctx.quadraticCurveTo(eyeX, eyeY + eyeR * 0.85, eyeX + eyeR * 0.9, eyeY);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(-eyeX, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-eyeX - eyeR * 0.32, eyeY - eyeR * 0.32, eyeR * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(eyeX - eyeR * 0.32, eyeY - eyeR * 0.32, eyeR * 0.34, 0, Math.PI * 2); ctx.fill();

        if (style === 'king') {
            ctx.fillStyle = '#FFDB00';
            const sr = eyeR * 0.36;
            [-eyeX + eyeR * 0.22, eyeX + eyeR * 0.22].forEach(sx => {
                const sy = eyeY + eyeR * 0.22;
                ctx.beginPath();
                ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
                ctx.fill();
            });
        }
    }

    // 6. Headgear Accessories
    if (style === 'bow') {
        ctx.save();
        ctx.translate(-bodyRx * 0.34, bodyCy - bodyRy * 0.86);
        ctx.rotate(-0.28);
        ctx.fillStyle = '#FFDB00'; ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(-18, 0, 18, 12, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(18, 0, 18, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0058A3';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    } else if (style === 'king') {
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 1.05);
        ctx.rotate(-0.08);
        const cw = w * 0.56, ch = h * 0.32;
        ctx.fillStyle = '#FFDB00';
        ctx.strokeStyle = '#0058A3';
        ctx.lineWidth = Math.max(2.5, w * 0.018);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-cw / 2, ch / 2);
        ctx.lineTo(-cw * 0.54, -ch * 0.35);
        ctx.lineTo(-cw * 0.22, ch * 0.05);
        ctx.lineTo(0, -ch * 0.65);
        ctx.lineTo(cw * 0.22, ch * 0.05);
        ctx.lineTo(cw * 0.54, -ch * 0.35);
        ctx.lineTo(cw / 2, ch / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FF5A5F';
        ctx.beginPath(); ctx.arc(0, ch * 0.16, Math.max(3.5, w * 0.032), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0058A3';
        ctx.beginPath(); ctx.arc(-cw * 0.28, ch * 0.22, Math.max(2.5, w * 0.024), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cw * 0.28, ch * 0.22, Math.max(2.5, w * 0.024), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    } else if (style === 'sakura') {
        ctx.save();
        ctx.translate(-bodyRx * 0.48, bodyCy - bodyRy * 0.78);
        ctx.rotate(-0.2);
        const pr = w * 0.13;
        ctx.fillStyle = '#FDF2F8';
        ctx.strokeStyle = '#DB2777';
        ctx.lineWidth = Math.max(2, w * 0.014);
        for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -pr * 0.85, pr * 0.52, pr * 0.82, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(0, 0, pr * 0.36, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Extra soft pink sparkles
        ctx.fillStyle = '#FFDB00';
        ctx.strokeStyle = '#DB2777';
        ctx.lineWidth = 1.5;
        [[bodyRx * 0.65, faceBaseY - h * 0.2, w * 0.06], [-bodyRx * 0.78, faceBaseY + h * 0.05, w * 0.045]].forEach(([sx, sy, sr]) => {
            ctx.beginPath();
            ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
            ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
            ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
            ctx.fill(); ctx.stroke();
        });
    } else if (style === 'chef') {
        ctx.save();
        ctx.translate(0, bodyCy - bodyRy * 0.98);
        const tw = w * 0.52, th = h * 0.34;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = Math.max(2.5, w * 0.018);
        // Puffy toque top
        ctx.beginPath();
        ctx.arc(-tw * 0.26, -th * 0.36, tw * 0.26, Math.PI * 0.7, Math.PI * 1.9);
        ctx.arc(0, -th * 0.54, tw * 0.3, Math.PI * 1.05, Math.PI * 1.95);
        ctx.arc(tw * 0.26, -th * 0.36, tw * 0.26, Math.PI * 1.1, Math.PI * 0.3);
        ctx.lineTo(tw * 0.36, 0);
        ctx.lineTo(-tw * 0.36, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // IKEA blue & yellow band
        ctx.fillStyle = '#0058A3';
        ctx.strokeStyle = '#003D73';
        ctx.beginPath();
        ctx.roundRect(-tw * 0.38, -th * 0.14, tw * 0.76, th * 0.26, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(-tw * 0.36, -th * 0.03, tw * 0.72, th * 0.06);
        ctx.restore();
    } else if (style === 'sleepy') {
        ctx.save();
        ctx.translate(bodyRx * 0.18, bodyCy - bodyRy * 0.92);
        ctx.rotate(0.28);
        const nw = w * 0.44, nh = h * 0.52;
        ctx.fillStyle = '#0058A3';
        ctx.strokeStyle = '#1E3A8A';
        ctx.lineWidth = Math.max(2.5, w * 0.018);
        ctx.beginPath();
        ctx.moveTo(-nw * 0.55, nh * 0.12);
        ctx.quadraticCurveTo(0, -nh * 0.78, nw * 0.76, nh * 0.02);
        ctx.quadraticCurveTo(nw * 0.25, nh * 0.15, -nw * 0.55, nh * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Yellow stripe & pom-pom
        ctx.fillStyle = '#FFDB00';
        ctx.beginPath();
        ctx.roundRect(-nw * 0.56, nh * 0.04, nw * 0.88, nh * 0.14, 6);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(nw * 0.80, nh * 0.04, Math.max(6, w * 0.065), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Floating Zzz
        ctx.save();
        ctx.font = `900 ${Math.round(Math.max(14, w * 0.16))}px Inter, sans-serif`;
        ctx.fillStyle = '#FFDB00';
        ctx.strokeStyle = '#1E3A8A';
        ctx.lineWidth = 3;
        ctx.strokeText('Zzz', -bodyRx * 0.88, faceBaseY - h * 0.28);
        ctx.fillText('Zzz', -bodyRx * 0.88, faceBaseY - h * 0.28);
        ctx.restore();
    }

    ctx.restore();
}
