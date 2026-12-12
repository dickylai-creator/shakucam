// ==========================================
// 5. POSE COACH, CENTER OVERLAY & VOICE
// ==========================================
function selectPose(poseId, shouldSpeak = true) {
    const pose = POSES.find(p => p.id === poseId) || POSES[0];
    currentPoseId = pose.id;

    if (appMode === 'fourcut') {
        fourCutPoses[activeSlotIndex] = pose.id;
        renderFourCutMiniSlots();
    }

    document.getElementById('poseHintText').textContent = `${pose.name} · ${pose.cue}`;
    document.getElementById('drawerSpeechText').textContent = pose.speech;
    document.getElementById('drawerStepsList').innerHTML = pose.steps.map(s => `<div class="bg-white/10 rounded-lg px-2.5 py-1">${s}</div>`).join('');

    renderDrawerPoseStrip();
    renderCenterOverlay();

    if (shouldSpeak && voiceEnabled) {
        speakCantonese(`${pose.name}！${pose.speech}`);
    }
}

function renderDrawerPoseStrip() {
    const el = document.getElementById('drawerPoseStrip');
    if (!el) return;
    el.innerHTML = POSES.map(p => {
        const active = p.id === currentPoseId;
        return `
            <button onclick="selectPose('${p.id}', true)" class="snap-start shrink-0 w-24 p-2 rounded-xl border-2 text-left transition-all flex flex-col gap-0.5 ${
                active ? 'bg-ikeaYellow text-ikeaBlue border-white shadow' : 'bg-white/10 text-white border-white/15'
            }">
                <div class="flex items-center justify-between">
                    <span class="text-xl">${p.emoji}</span>
                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded-full ${active ? 'bg-ikeaBlue text-ikeaYellow' : 'bg-white/15 text-blue-100'}">${p.tag}</span>
                </div>
                <div class="font-black text-xs truncate">${p.name}</div>
            </button>
        `;
    }).join('');
}

function pickRandomPose() {
    const others = POSES.filter(p => p.id !== currentPoseId);
    const next = others[Math.floor(Math.random() * others.length)] || POSES[0];
    selectPose(next.id, true);
    showToast(`隨機 Pose：${next.emoji} ${next.name}`, '🎲');
}

function getSharkPoseSVG(poseId, compact = false, animate = true) {
    let bodyTransform = '';
    let leftFin = 'M72 136 Q38 148 44 166 Q66 164 82 152 Z';
    let rightFin = 'M168 136 Q202 148 196 166 Q174 164 158 152 Z';
    let extraProps = '';
    let eyes = `
        <circle cx="96" cy="96" r="7" fill="#111827"/>
        <circle cx="93.5" cy="93.5" r="2.4" fill="#FFFFFF"/>
        <circle cx="144" cy="96" r="7" fill="#111827"/>
        <circle cx="141.5" cy="93.5" r="2.4" fill="#FFFFFF"/>
    `;

    if (poseId === 'cheek') {
        bodyTransform = 'rotate(10 120 125)';
        leftFin = 'M74 134 Q58 112 78 106 Q92 114 86 138 Z';
        rightFin = 'M166 134 Q182 112 162 106 Q148 114 154 138 Z';
        extraProps = `<circle cx="80" cy="112" r="8" fill="#FF8FA3" opacity="0.8"/><circle cx="160" cy="112" r="8" fill="#FF8FA3" opacity="0.8"/>`;
    } else if (poseId === 'peace') {
        leftFin = 'M74 132 Q42 98 54 84 Q70 96 84 126 Z';
        rightFin = 'M166 132 Q198 98 186 84 Q170 96 156 126 Z';
        eyes = `
            <circle cx="96" cy="96" r="7" fill="#111827"/>
            <circle cx="93.5" cy="93.5" r="2.4" fill="#FFFFFF"/>
            <path d="M134 96 Q144 86 154 96" stroke="#111827" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        `;
        extraProps = `<text x="36" y="82" font-size="26">✌️</text><text x="176" y="82" font-size="26">✌️</text>`;
    } else if (poseId === 'king') {
        leftFin = 'M76 138 Q104 152 126 136 Q110 162 78 154 Z';
        rightFin = 'M164 138 Q136 152 114 136 Q130 162 162 154 Z';
        eyes = `
            <rect x="74" y="84" width="40" height="22" rx="6" fill="#111827" stroke="#FFDB00" stroke-width="3"/>
            <rect x="126" y="84" width="40" height="22" rx="6" fill="#111827" stroke="#FFDB00" stroke-width="3"/>
            <line x1="114" y1="94" x2="126" y2="94" stroke="#FFDB00" stroke-width="3"/>
        `;
        extraProps = `<text x="104" y="34" font-size="24">👑</text>`;
    } else if (poseId === 'heart') {
        leftFin = 'M76 126 Q56 54 108 42 Q96 70 88 124 Z';
        rightFin = 'M164 126 Q184 54 132 42 Q144 70 152 124 Z';
        extraProps = `<path d="M120 56 C106 38 84 56 120 82 C156 56 134 38 120 56 Z" fill="#FF5A5F" stroke="#FFFFFF" stroke-width="2.5"/>`;
    } else if (poseId === 'sofa') {
        bodyTransform = 'rotate(-14 120 130)';
        leftFin = 'M76 136 Q66 112 86 108 Q96 120 88 140 Z';
        eyes = `
            <path d="M88 96 Q96 90 104 96" stroke="#111827" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M136 96 Q144 90 152 96" stroke="#111827" stroke-width="4" fill="none" stroke-linecap="round"/>
        `;
        extraProps = `<text x="166" y="64" font-size="22" font-weight="900" fill="#FFDB00" stroke="#0058A3" stroke-width="1">Zzz</text>`;
    } else if (poseId === 'glance') {
        bodyTransform = 'rotate(8 120 125)';
        rightFin = 'M166 134 Q190 106 174 94 Q158 108 156 132 Z';
        extraProps = `<text x="172" y="76" font-size="22">✨</text><text x="42" y="96" font-size="18">✨</text>`;
    } else { // party
        leftFin = 'M76 126 Q34 78 50 58 Q74 80 86 122 Z';
        rightFin = 'M164 126 Q206 78 190 58 Q166 80 154 122 Z';
        extraProps = `<text x="32" y="56" font-size="24">🎉</text><text x="180" y="56" font-size="24">🎊</text>`;
    }

    const sizeCls = compact === 'hero'
        ? 'w-full h-full'
        : (compact ? 'w-28 h-28' : 'w-52 h-52 sm:w-64 sm:h-64');
    const animCls = compact === 'hero'
        ? 'animate-shark-lively '
        : (animate ? 'animate-shark-float ' : '');

    const viewBox = compact === 'hero' ? '22 18 196 196' : '0 0 240 240';

    return `
        <svg viewBox="${viewBox}" class="${sizeCls} ${animCls}drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]">
            <g transform="${bodyTransform}">
                <path d="M120 188 Q160 212 184 190 Q164 170 140 172 Z" fill="#2F556D"/>
                <path d="M110 56 Q124 22 140 58 Z" fill="#4A7C9B" stroke="#2F556D" stroke-width="3.5" stroke-linejoin="round"/>
                <ellipse cx="120" cy="122" rx="58" ry="68" fill="#4A7C9B" stroke="#2F556D" stroke-width="4"/>
                <ellipse cx="120" cy="144" rx="38" ry="42" fill="#F1F5F9"/>
                <path d="${leftFin}" fill="#4A7C9B" stroke="#2F556D" stroke-width="3.5" stroke-linejoin="round"/>
                <path d="${rightFin}" fill="#4A7C9B" stroke="#2F556D" stroke-width="3.5" stroke-linejoin="round"/>
                <path d="M72 114 L78 122 M68 122 L74 130" stroke="#2F556D" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M168 114 L162 122 M172 122 L166 130" stroke="#2F556D" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M102 114 Q120 136 138 114 Z" fill="#FF8FA3" stroke="#111827" stroke-width="2.5"/>
                <path d="M107 115 L111 121 L115 115 L120 121 L125 115 L129 121 L133 115" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
                ${eyes}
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
            <path d="M134 215 Q122 162 162 124" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q278 162 246 124" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="162" cy="124" r="9" fill="#FFDB00"/><circle cx="246" cy="124" r="9" fill="#FFDB00"/>
        `;
    } else if (poseId === 'peace') {
        armsPath = `
            <path d="M134 215 Q102 170 126 112" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q298 170 274 112" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <text x="112" y="108" font-size="26">✌️</text><text x="262" y="108" font-size="26">✌️</text>
        `;
    } else if (poseId === 'king') {
        headCy = 86;
        armsPath = `
            <path d="M132 195 Q150 232 246 212" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M268 195 Q250 232 154 212" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else if (poseId === 'heart') {
        headCy = 112;
        armsPath = `
            <path d="M134 215 Q92 120 156 48 Q182 32 200 62" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 215 Q308 120 244 48 Q218 32 200 62" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="200" cy="62" r="9" fill="#FF5A5F"/>
        `;
    } else if (poseId === 'sofa') {
        headCx = 184; headCy = 104;
        armsPath = `
            <path d="M134 220 Q118 168 156 138" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 220 Q296 244 306 276" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else if (poseId === 'glance') {
        headCx = 216;
        armsPath = `
            <path d="M148 212 Q128 248 136 286" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M254 212 Q284 168 258 118" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
        `;
    } else {
        armsPath = `
            <path d="M134 210 Q84 134 94 56" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <path d="M266 210 Q316 134 306 56" stroke="#FFDB00" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
            <circle cx="94" cy="56" r="9" fill="#FFDB00"/><circle cx="306" cy="56" r="9" fill="#FFDB00"/>
        `;
    }

    return `
        <svg viewBox="0 0 400 300" class="w-full h-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
            <ellipse cx="${headCx}" cy="${headCy}" rx="42" ry="50" fill="rgba(255,219,0,0.08)" stroke="#FFDB00" stroke-width="5" stroke-dasharray="10 7"/>
            <line x1="${headCx - 24}" y1="${headCy - 4}" x2="${headCx + 24}" y2="${headCy - 4}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 4" opacity="0.75"/>
            <path d="M116 296 Q120 182 200 176 Q280 182 284 296" fill="rgba(0,88,163,0.10)" stroke="#FFDB00" stroke-width="5" stroke-dasharray="12 8" stroke-linecap="round"/>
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
    } else if (overlayMode === 'shark') {
        inner.innerHTML = getSharkPoseSVG(currentPoseId, false);
    } else if (overlayMode === 'outline') {
        inner.innerHTML = getHumanOutlineSVG(currentPoseId);
    } else if (overlayMode === 'combo') {
        inner.innerHTML = `
            <div class="relative w-full h-full flex items-center justify-center">
                ${getHumanOutlineSVG(currentPoseId)}
                <div class="absolute top-0 right-0">${getSharkPoseSVG(currentPoseId, true)}</div>
            </div>
        `;
    }
}

function setOverlayMode(mode) {
    overlayMode = mode;
    ['shark', 'outline', 'combo', 'none'].forEach(m => {
        const btn = document.getElementById(`ovBtn-${m}`);
        if (!btn) return;
        btn.className = m === mode
            ? 'py-1.5 px-1 rounded-xl text-[11px] font-black bg-ikeaYellow text-ikeaBlue shadow'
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

function toggleKeepShark() {
    keepSharkInPhoto = !keepSharkInPhoto;
    const btn = document.getElementById('btnKeepShark');
    btn.className = keepSharkInPhoto
        ? 'bg-coralAccent text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 shadow active:scale-95 transition-all'
        : 'glass-pill text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 active:scale-95 transition-all';
    showToast(keepSharkInPhoto ? '📸 合照模式 ON：影相會保留隻鯊魚！' : '已關閉合照模式', '🦈');
}

function toggleVoiceCoach() {
    voiceEnabled = !voiceEnabled;
    document.querySelectorAll('.voice-icon').forEach(el => el.textContent = voiceEnabled ? '🔊' : '🔇');
    if (!voiceEnabled && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    showToast(voiceEnabled ? '已開啟廣東話語音指導' : '已靜音語音指導', voiceEnabled ? '🔊' : '🔇');
}

function speakCurrentTip() {
    const pose = POSES.find(p => p.id === currentPoseId) || POSES[0];
    speakCantonese(`${pose.name}！${pose.speech}`, true);
}

function speakCantonese(text, force = false) {
    if (!force && !voiceEnabled) return;
    if (!('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-HK';
        u.rate = 1.05;
        u.pitch = 1.06;
        const voices = window.speechSynthesis.getVoices();
        const hk = voices.find(v => v.lang && (v.lang.toLowerCase().includes('zh-hk') || v.lang.toLowerCase().includes('yue')))
            || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('zh'));
        if (hk) u.voice = hk;
        window.speechSynthesis.speak(u);
    } catch (e) {}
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
    if (!document.getElementById('editorScreen').classList.contains('hidden')) {
        renderEditorCanvas(true);
    }
}

function updateLayoutButtonsUI() {
    const miniBtn = document.getElementById('btnMiniLayoutToggle');
    if (miniBtn) miniBtn.textContent = fourCutLayout === '1x4' ? '1×4' : '2×2';
    const b1 = document.getElementById('edLay1x4');
    const b2 = document.getElementById('edLay2x2');
    if (b1 && b2) {
        b1.className = fourCutLayout === '1x4' ? 'px-3 py-1 rounded-full text-xs font-black bg-ikeaBlue text-ikeaYellow shadow-sm' : 'px-3 py-1 rounded-full text-xs font-black text-ikeaBlue/75 bg-white/70';
        b2.className = fourCutLayout === '2x2' ? 'px-3 py-1 rounded-full text-xs font-black bg-ikeaBlue text-ikeaYellow shadow-sm' : 'px-3 py-1 rounded-full text-xs font-black text-ikeaBlue/75 bg-white/70';
    }
}

function renderFourCutMiniSlots() {
    const container = document.getElementById('fourCutMiniSlots');
    if (!container) return;
    let allDone = true;
    container.innerHTML = fourCutPoses.map((pid, i) => {
        const pose = POSES.find(p => p.id === pid) || POSES[0];
        const cap = capturedCanvases[i];
        if (!cap) allDone = false;
        const active = i === activeSlotIndex;
        return `
            <button onclick="selectSlot(${i})" class="h-10 flex-1 rounded-xl overflow-hidden border-2 flex items-center justify-center relative transition-all ${
                active ? 'border-ikeaYellow bg-ikeaBlue/85 scale-[1.03]' : 'border-white/30 bg-black/50'
            }">
                ${cap
                    ? `<img src="${cap.toDataURL('image/jpeg', 0.5)}" class="w-full h-full object-cover">`
                    : `<span class="text-base">${pose.emoji}</span>`
                }
                <span class="absolute top-0.5 left-1 text-[9px] font-black text-white drop-shadow">#${i + 1}</span>
                ${cap ? `<span class="absolute bottom-0.5 right-1 text-[9px]">✅</span>` : ''}
            </button>
        `;
    }).join('');

    document.getElementById('btnMiniFinish4Cut').classList.toggle('hidden', !allDone);
}
