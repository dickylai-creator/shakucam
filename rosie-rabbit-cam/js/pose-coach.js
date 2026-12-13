// ==========================================
// 5. ROSIE RABBIT POSE COACH, CENTER OVERLAY & 4-CUT SLOTS
// ==========================================
function selectPose(poseId, shouldSpeak = true) {
    const pose = POSES.find(p => p.id === poseId) || POSES[0];
    currentPoseId = pose.id;

    if (appMode === 'fourcut') {
        fourCutPoses[activeSlotIndex] = pose.id;
        renderFourCutMiniSlots();
    }

    document.getElementById('poseHintText').textContent = `${getPoseName(pose)} · ${getPoseCue(pose)}`;
    document.getElementById('drawerSpeechText').textContent = getPoseDisplaySpeech(pose);
    document.getElementById('drawerStepsList').innerHTML = getPoseSteps(pose).map(s => `<div class="bg-white/10 rounded-lg px-2.5 py-1">${s}</div>`).join('');

    renderDrawerPoseStrip();
    renderCenterOverlay();

    if (shouldSpeak && voiceEnabled) {
        speakCoach(`${getPoseSpokenName(pose)}！${getPoseSpeech(pose)}`);
    }
}

function renderDrawerPoseStrip() {
    const el = document.getElementById('drawerPoseStrip');
    if (!el) return;
    el.innerHTML = POSES.map(p => {
        const active = p.id === currentPoseId;
        return `
            <button onclick="selectPose('${p.id}', true)" class="snap-start shrink-0 w-24 p-2 rounded-xl border-2 text-left transition-all flex flex-col gap-0.5 ${
                active ? 'bg-rosiePink text-white border-white shadow' : 'bg-white/10 text-white border-white/15'
            }">
                <div class="flex items-center justify-between">
                    <span class="text-xl">${p.emoji}</span>
                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded-full ${active ? 'bg-rosieGold text-rosieMocha' : 'bg-white/15 text-pink-100'}">${getPoseTag(p)}</span>
                </div>
                <div class="font-black text-xs truncate">${getPoseName(p)}</div>
            </button>
        `;
    }).join('');
}

function pickRandomPose() {
    unlockSpeechEngine();
    const others = POSES.filter(p => p.id !== currentPoseId);
    const next = others[Math.floor(Math.random() * others.length)] || POSES[0];
    selectPose(next.id, false);
    if (voiceEnabled) {
        speakCoachCommand('randomPose', { pose: getPoseSpokenName(next), speech: getPoseSpeech(next) });
    }
    showToast(t('toastRandomPose', { emoji: next.emoji, name: getPoseName(next) }), '🎲');
}

function getRosiePoseSVG(poseId, compact = false, animate = true) {
    // Faithfully drawn plush oat-beige Rosie Rabbit with short rounded floppy ears,
    // signature big rosy-pink round button nose, tiny close-set bead eyes, sweet stitched smile,
    // plush 5-point Star Tail peeking behind & rosy pink paw pads!
    const isHero = compact === 'hero';
    let bodyTransform = '';
    let leftArm = 'M82 146 Q52 158 58 176 Q72 182 88 164 Z';
    let rightArm = 'M158 146 Q188 158 182 176 Q168 182 152 164 Z';
    let legsSVG = `
        <!-- Standing chubby oat-beige bunny legs with stitched toe lines -->
        <rect x="86" y="182" width="28" height="34" rx="13" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4"/>
        <rect x="126" y="182" width="28" height="34" rx="13" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4"/>
        <path d="M96 206 L96 214 M104 206 L104 214 M136 206 L136 214 M144 206 L144 214" stroke="#6B5344" stroke-width="2" stroke-linecap="round"/>
    `;
    let eyes = `
        <circle cx="105" cy="91" r="4.3" fill="#231B17"/>
        <circle cx="103.8" cy="89.6" r="1.4" fill="#FFFFFF"/>
        <circle cx="135" cy="91" r="4.3" fill="#231B17"/>
        <circle cx="133.8" cy="89.6" r="1.4" fill="#FFFFFF"/>
    `;
    let mouth = `<path d="M104 118 Q120 130 136 118" stroke="#231B17" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    let extraProps = '';
    let starTail = `
        <!-- Signature Plush 5-Point Star Tail peeking behind Rosie! -->
        <path d="M168 176 L174 164 L182 174 L195 174 L186 184 L190 196 L178 190 L166 196 L170 184 L161 174 Z" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3" stroke-linejoin="round"/>
    `;

    if (poseId === 'cheek') {
        bodyTransform = 'rotate(7 120 132)';
        leftArm = 'M82 146 Q56 122 76 112 Q92 116 92 142 Z';
        rightArm = 'M158 146 Q184 122 164 112 Q148 116 148 142 Z';
        eyes = `
            <path d="M98 92 Q105 84 112 92" stroke="#231B17" stroke-width="3.6" fill="none" stroke-linecap="round"/>
            <path d="M128 92 Q135 84 142 92" stroke="#231B17" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        `;
        extraProps = `
            <path d="M52 78 C46 69 35 76 52 89 C69 76 58 69 52 78 Z" fill="#FF69B4" stroke="#FFFFFF" stroke-width="2"/>
            <path d="M190 74 C185 66 176 72 190 83 C204 72 195 66 190 74 Z" fill="#FFA6D2" stroke="#FFFFFF" stroke-width="1.8"/>
        `;
    } else if (poseId === 'peace') {
        bodyTransform = 'rotate(-3 120 132)';
        leftArm = 'M82 144 Q42 110 54 94 Q72 102 90 132 Z';
        rightArm = 'M158 144 Q198 110 186 94 Q168 102 150 132 Z';
        eyes = `
            <circle cx="105" cy="91" r="4.5" fill="#231B17"/>
            <circle cx="103.8" cy="89.6" r="1.4" fill="#FFFFFF"/>
            <path d="M128 87 L141 92 L128 97" stroke="#231B17" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        `;
        extraProps = `
            <g transform="translate(46, 80) rotate(-14)">
                <circle cx="0" cy="0" r="15" fill="#FFE066" stroke="#FFFFFF" stroke-width="2.4"/>
                <text x="0" y="6" text-anchor="middle" font-size="16">✌️</text>
            </g>
            <g transform="translate(194, 80) rotate(14)">
                <circle cx="0" cy="0" r="15" fill="#FF8EC2" stroke="#FFFFFF" stroke-width="2.4"/>
                <text x="0" y="6" text-anchor="middle" font-size="16">✌️</text>
            </g>
        `;
    } else if (poseId === 'king') {
        leftArm = 'M84 148 Q106 164 128 148 Q112 174 84 164 Z';
        rightArm = 'M156 148 Q134 164 112 148 Q128 174 156 164 Z';
        eyes = `
            <rect x="82" y="81" width="32" height="19" rx="7" fill="#1E1B24" stroke="#FFE066" stroke-width="2.8"/>
            <rect x="126" y="81" width="32" height="19" rx="7" fill="#1E1B24" stroke="#FFE066" stroke-width="2.8"/>
            <line x1="114" y1="89" x2="126" y2="89" stroke="#FFE066" stroke-width="2.8"/>
        `;
        extraProps = `<text x="106" y="34" font-size="24">👑</text>`;
    } else if (poseId === 'heart') {
        leftArm = 'M84 136 Q48 70 104 48 Q98 76 92 130 Z';
        rightArm = 'M156 136 Q192 70 136 48 Q142 76 148 130 Z';
        extraProps = `
            <path d="M120 40 C106 22 84 40 120 68 C156 40 134 22 120 40 Z" fill="#FF4D9D" stroke="#FFFFFF" stroke-width="2.8"/>
            <ellipse cx="110" cy="42" rx="4.5" ry="2.2" transform="rotate(-26 110 42)" fill="#FFFFFF" opacity="0.72"/>
        `;
    } else if (poseId === 'sofa') {
        bodyTransform = 'rotate(-10 120 134)';
        leftArm = 'M84 146 Q68 122 86 114 Q98 124 94 146 Z';
        eyes = `
            <path d="M98 92 Q105 98 112 92" stroke="#231B17" stroke-width="3.4" fill="none" stroke-linecap="round"/>
            <path d="M128 92 Q135 98 142 92" stroke="#231B17" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        `;
        extraProps = `<text x="168" y="64" font-size="22" font-weight="900" fill="#FFE066" stroke="#B8336A" stroke-width="1">Zzz</text>`;
    } else if (poseId === 'glance') {
        // Signature Sitting Rosie showing off her adorable Rosy Pink Oval Paw Pads + Star Tail!
        legsSVG = `
            <ellipse cx="94" cy="196" rx="18" ry="21" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4"/>
            <ellipse cx="94" cy="201" rx="11" ry="13" fill="#EC7296"/>
            <path d="M88 180 L89 186 M99 180 L98 186" stroke="#6B5344" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="146" cy="196" rx="18" ry="21" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4"/>
            <ellipse cx="146" cy="201" rx="11" ry="13" fill="#EC7296"/>
            <path d="M141 180 L142 186 M152 180 L151 186" stroke="#6B5344" stroke-width="2" stroke-linecap="round"/>
        `;
        extraProps = `
            <path d="M50 56 Q50 64 58 66 Q50 68 50 76 Q50 68 42 66 Q50 64 50 56 Z" fill="#FFE066"/>
            <path d="M192 48 Q192 58 202 60 Q192 62 192 72 Q192 62 182 60 Q192 58 192 48 Z" fill="#FFFFFF"/>
        `;
    } else { // party
        bodyTransform = 'rotate(-4 120 132)';
        leftArm = 'M84 138 Q42 94 56 76 Q76 92 92 132 Z';
        rightArm = 'M156 138 Q198 94 184 76 Q164 92 148 132 Z';
        extraProps = `
            <g transform="translate(120, 56) rotate(-10)">
                <polygon points="-16,8 0,-28 16,8" fill="#FF4D9D" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
                <line x1="-10" y1="-4" x2="11" y2="-1" stroke="#FFE066" stroke-width="3.8"/>
                <circle cx="0" cy="-30" r="5.5" fill="#FFE066" stroke="#FFFFFF" stroke-width="1.6"/>
            </g>
            <rect x="40" y="54" width="10" height="5" rx="2" transform="rotate(24 40 54)" fill="#FFE066"/>
            <rect x="192" y="54" width="10" height="5" rx="2" transform="rotate(-28 192 54)" fill="#7DD3FC"/>
            <circle cx="196" cy="116" r="4.5" fill="#FF8EC2"/>
            <circle cx="44" cy="118" r="4.5" fill="#4ADE80"/>
        `;
    }

    const sizeCls = isHero ? 'w-full h-full' : (compact ? 'w-28 h-28' : 'w-52 h-52 sm:w-64 sm:h-64');
    const animCls = isHero ? 'animate-rosie-hop ' : (animate ? 'animate-rosie-float ' : '');
    const viewBox = isHero ? '26 18 188 206' : '16 14 208 214';

    return `
        <svg viewBox="${viewBox}" class="${sizeCls} ${animCls}drop-shadow-[0_12px_22px_rgba(74,20,44,0.34)]">
            <defs>
                <radialGradient id="rosieFur" cx="38%" cy="30%" r="72%">
                    <stop offset="0%" stop-color="#F3E8DC"/>
                    <stop offset="58%" stop-color="#DFCCB7"/>
                    <stop offset="100%" stop-color="#C1A990"/>
                </radialGradient>
                <radialGradient id="rosieNose" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stop-color="#FFB3C9"/>
                    <stop offset="55%" stop-color="#F07A9E"/>
                    <stop offset="100%" stop-color="#D45379"/>
                </radialGradient>
                <radialGradient id="rosieBlush" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FF85B3" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="#FF85B3" stop-opacity="0"/>
                </radialGradient>
            </defs>
            ${isHero ? `
                <path d="M46 46 Q46 54 54 56 Q46 58 46 66 Q46 58 38 56 Q46 54 46 46 Z" fill="#FFE066"/>
                <path d="M196 36 Q196 46 206 48 Q196 50 196 60 Q196 50 186 48 Q196 46 196 36 Z" fill="#FFFFFF"/>
                <path d="M200 156 Q200 164 208 166 Q200 168 200 176 Q200 168 192 166 Q200 164 200 156 Z" fill="#FFE066"/>
            ` : ''}
            <g transform="${bodyTransform}">
                ${starTail}
                <!-- Plump Short Rounded Floppy Bunny Ears (Iconic Rosie Rabbit silhouette!) -->
                <path d="M98 64 C84 36 74 28 96 28 C114 28 118 46 112 64 Z" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4" stroke-linejoin="round"/>
                <path d="M142 64 C156 36 166 28 144 28 C126 28 122 46 128 64 Z" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4" stroke-linejoin="round"/>
                <!-- Subtle folded ear inner crease -->
                <path d="M90 42 Q100 36 108 46" fill="none" stroke="#A68B73" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M150 42 Q140 36 132 46" fill="none" stroke="#A68B73" stroke-width="2.2" stroke-linecap="round"/>

                <!-- Chubby Plush Torso -->
                <ellipse cx="120" cy="164" rx="40" ry="40" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.6"/>
                <!-- Arms -->
                <path d="${leftArm}" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4" stroke-linejoin="round"/>
                <path d="${rightArm}" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.4" stroke-linejoin="round"/>
                <!-- Legs / Sitting Pink Paw Pads -->
                ${legsSVG}

                <!-- Big Round Plush Head -->
                <ellipse cx="120" cy="100" rx="50" ry="44" fill="url(#rosieFur)" stroke="#6B5344" stroke-width="3.6"/>
                <!-- Soft Top Plush Highlight -->
                <ellipse cx="106" cy="72" rx="20" ry="7" transform="rotate(-12 106 72)" fill="#FFFFFF" opacity="0.32"/>
                <!-- Soft Airbrushed Blush -->
                <ellipse cx="88" cy="108" rx="12" ry="7.5" fill="url(#rosieBlush)"/>
                <ellipse cx="152" cy="108" rx="12" ry="7.5" fill="url(#rosieBlush)"/>
                <!-- Minimalist Sweet Bead Eyes -->
                ${eyes}
                <!-- Signature Plump Rosy Pink Button Nose! -->
                <ellipse cx="120" cy="104" rx="12.5" ry="10.2" fill="url(#rosieNose)" stroke="#B84B6E" stroke-width="1.8"/>
                <ellipse cx="116" cy="100.5" rx="3.8" ry="2.2" fill="#FFFFFF" opacity="0.62"/>
                <!-- Sweet Stitched Curved Smile -->
                ${mouth}
                ${extraProps}
            </g>
        </svg>
    `;
}

function getHumanOutlineSVG(poseId) {
    let headCx = 200, headCy = 92;
    let armsPath = '';
    if (poseId === 'cheek') {
        headCx = 208;
        armsPath = `
            <path d="M134 215 Q122 162 162 124" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q278 162 246 124" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="162" cy="124" r="9" fill="#FFB3D4"/><circle cx="246" cy="124" r="9" fill="#FFB3D4"/>
        `;
    } else if (poseId === 'peace') {
        armsPath = `
            <path d="M134 215 Q102 170 126 112" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q298 170 274 112" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <text x="112" y="108" font-size="26">✌️</text><text x="262" y="108" font-size="26">✌️</text>
        `;
    } else if (poseId === 'king') {
        headCy = 86;
        armsPath = `
            <path d="M132 195 Q150 232 246 212" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M268 195 Q250 232 154 212" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else if (poseId === 'heart') {
        headCy = 112;
        armsPath = `
            <path d="M134 215 Q92 120 156 48 Q182 32 200 62" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q308 120 244 48 Q218 32 200 62" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="200" cy="62" r="9" fill="#FF5A79"/>
        `;
    } else if (poseId === 'sofa') {
        headCx = 184; headCy = 104;
        armsPath = `
            <path d="M134 220 Q118 168 156 138" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 220 Q296 244 306 276" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else if (poseId === 'glance') {
        headCx = 216;
        armsPath = `
            <path d="M148 212 Q128 248 136 286" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M254 212 Q284 168 258 118" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else {
        armsPath = `
            <path d="M134 210 Q84 134 94 56" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 210 Q316 134 306 56" stroke="#FFB3D4" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="94" cy="56" r="9" fill="#FFB3D4"/><circle cx="306" cy="56" r="9" fill="#FFB3D4"/>
        `;
    }
    return `
        <svg viewBox="0 0 400 300" class="w-full h-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
            <ellipse cx="${headCx}" cy="${headCy}" rx="42" ry="50" fill="rgba(255,179,212,0.10)" stroke="#FFB3D4" stroke-width="5" stroke-dasharray="10 7"/>
            <line x1="${headCx - 24}" y1="${headCy - 4}" x2="${headCx + 24}" y2="${headCy - 4}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 4" opacity="0.75"/>
            <path d="M116 296 Q120 182 200 176 Q280 182 284 296" fill="rgba(232,90,147,0.10)" stroke="#FFB3D4" stroke-width="5" stroke-dasharray="12 8" stroke-linecap="round"/>
            ${armsPath}
        </svg>
    `;
}

function renderCenterOverlay() {
    const inner = document.getElementById('centerOverlayInner');
    if (!inner) return;
    inner.style.opacity = overlayOpacity;
    inner.style.transform = `scale(${overlayScale})`;

    if (overlayMode === 'none') {
        inner.innerHTML = '';
    } else if (overlayMode === 'rosie') {
        inner.innerHTML = getRosiePoseSVG(currentPoseId, false);
    } else if (overlayMode === 'outline') {
        inner.innerHTML = getHumanOutlineSVG(currentPoseId);
    } else if (overlayMode === 'combo') {
        inner.innerHTML = `
            <div class="relative w-full h-full flex items-center justify-center">
                ${getHumanOutlineSVG(currentPoseId)}
                <div class="absolute top-0 right-0">${getRosiePoseSVG(currentPoseId, true)}</div>
            </div>
        `;
    }
}

function setOverlayMode(mode) {
    overlayMode = mode;
    ['rosie', 'outline', 'combo', 'none'].forEach(m => {
        const btn = document.getElementById(`ovBtn-${m}`);
        if (!btn) return;
        btn.className = m === mode
            ? 'py-1.5 px-1 rounded-xl text-[11px] font-black bg-rosiePink text-white shadow'
            : 'py-1.5 px-1 rounded-xl text-[11px] font-black bg-white/15 text-white';
    });
    renderCenterOverlay();
}

function updateOverlaySettings() {
    const op = Number(document.getElementById('ovOpacitySlider').value);
    const sc = Number(document.getElementById('ovScaleSlider').value);
    overlayOpacity = op / 100;
    overlayScale = sc / 100;
    document.getElementById('ovOpacityLabel').textContent = `${op}%`;
    document.getElementById('ovScaleLabel').textContent = `${sc}%`;
    renderCenterOverlay();
}

function toggleKeepMascot() {
    unlockSpeechEngine();
    keepMascotInPhoto = !keepMascotInPhoto;
    const btn = document.getElementById('btnKeepMascot');
    btn.className = keepMascotInPhoto
        ? 'bg-rosiePink text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 shadow active:scale-95 transition-all'
        : 'glass-pill text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 active:scale-95 transition-all';
    if (keepMascotInPhoto && voiceEnabled) speakCoachCommand('keepMascotOn');
    showToast(keepMascotInPhoto ? t('toastKeepMascotOn') : t('toastKeepMascotOff'), '🐰');
}

function speakCurrentTip() {
    unlockSpeechEngine();
    const pose = POSES.find(p => p.id === currentPoseId) || POSES[0];
    speakCoach(`${getPoseSpokenName(pose)}！${getPoseSpeech(pose)}`, true);
}

// ==========================================
// 6. 4-CUT FLOATING MINI SLOTS
// ==========================================
function selectSlot(idx) {
    activeSlotIndex = idx;
    selectPose(fourCutPoses[idx], false);
    renderFourCutMiniSlots();
}

function toggleFourCutLayout() {
    setFourCutLayout(fourCutLayout === '1x4' ? '2x2' : '1x4');
}

function setFourCutLayout(layout) {
    fourCutLayout = layout;
    updateLayoutButtonsUI();
    if (!document.getElementById('editorScreen').classList.contains('hidden')) renderEditorCanvas(true);
}

function updateLayoutButtonsUI() {
    const miniBtn = document.getElementById('btnMiniLayoutToggle');
    if (miniBtn) miniBtn.textContent = fourCutLayout === '1x4' ? '1×4' : '2×2';
    const b1 = document.getElementById('edLay1x4');
    const b2 = document.getElementById('edLay2x2');
    if (b1 && b2) {
        b1.className = fourCutLayout === '1x4'
            ? 'px-3 py-1 rounded-full text-xs font-black bg-rosiePink text-white shadow-sm'
            : 'px-3 py-1 rounded-full text-xs font-black text-rosieMocha/75 bg-white/75';
        b2.className = fourCutLayout === '2x2'
            ? 'px-3 py-1 rounded-full text-xs font-black bg-rosiePink text-white shadow-sm'
            : 'px-3 py-1 rounded-full text-xs font-black text-rosieMocha/75 bg-white/75';
    }
}

function renderFourCutMiniSlots() {
    const container = document.getElementById('fourCutMiniSlots');
    if (!container) return;
    container.innerHTML = [0, 1, 2, 3].map(idx => {
        const shot = capturedCanvases[idx];
        const pose = POSES.find(p => p.id === fourCutPoses[idx]) || POSES[0];
        const isCurrent = idx === activeSlotIndex;
        const thumb = shot ? shot.toDataURL('image/jpeg', 0.55) : '';
        return `
            <button onclick="selectSlot(${idx})" class="relative h-9 flex-1 min-w-0 rounded-xl overflow-hidden border-2 transition-all flex items-center justify-center ${
                isCurrent ? 'border-rosieGold bg-rosiePink/80 scale-[1.03] shadow' : (shot ? 'border-emerald-400 bg-black/50' : 'border-white/25 bg-black/45')
            }">
                ${shot
                    ? `<img src="${thumb}" class="w-full h-full object-cover" alt="第${idx + 1}格">`
                    : `<span class="text-xs font-black text-white/95 truncate px-1">${idx + 1}${pose.emoji}</span>`
                }
                <span class="absolute top-0 left-0 bg-black/65 text-rosieGold text-[9px] font-black px-1 rounded-br">${idx + 1}</span>
            </button>
        `;
    }).join('');

    const allDone = capturedCanvases.every(c => c !== null);
    const finishBtn = document.getElementById('btnMiniFinish4Cut');
    if (finishBtn) finishBtn.classList.toggle('hidden', !allDone);
}
