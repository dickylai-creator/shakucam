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

    document.getElementById('poseHintText').textContent = `${getPoseName(pose)} · ${getPoseCue(pose)}`;
    document.getElementById('drawerSpeechText').textContent = getPoseDisplaySpeech(pose);
    document.getElementById('drawerStepsList').innerHTML = getPoseSteps(pose).map(s => `<div class="bg-white/10 rounded-lg px-2.5 py-1">${s}</div>`).join('');

    renderDrawerPoseStrip();
    renderCenterOverlay();

    if (shouldSpeak && voiceEnabled) {
        unlockSpeechEngine();
        const spokenName = getPoseSpokenName(pose);
        const spokenTip = getPoseSpeech(pose);
        speakCoach(
            voiceLang === 'en' ? `${spokenName}! ${spokenTip}` : `${spokenName}！${spokenTip}`,
            false,
            null,
            { clipKey: `pose_${pose.id}` }
        );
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
                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded-full ${active ? 'bg-ikeaBlue text-ikeaYellow' : 'bg-white/15 text-blue-100'}">${getPoseTag(p)}</span>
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
        speakCoachCommand('randomPose', { poseId: next.id, pose: getPoseSpokenName(next), speech: getPoseSpeech(next) });
    }
    showToast(t('toastRandomPose', { emoji: next.emoji, name: getPoseName(next) }), '🎲');
}

function getHeroY2KSharkSVG(poseId) {
    // Adorable Chubby Horizontal Plush BLÅHAJ Baby Shark matching the Y2K Purikura Hero Reference — WITH clean, non-overlapping animated multi-poses!
    let bodyTransform = '';
    // Left (far-side) flipper is drawn BEHIND the body on the lower-left edge; Right (near-side) flipper attaches below the gills on the lower-right torso.
    let leftFarFin = 'M90 124 Q64 134 68 147 Q84 148 100 134 Z';
    let rightNearFin = 'M152 126 Q178 148 192 140 Q192 124 168 118 Z';
    let eyes = `
        <circle cx="94" cy="96" r="7.5" fill="#1E293B"/>
        <circle cx="91.5" cy="93.2" r="2.7" fill="#FFFFFF"/>
        <circle cx="96.5" cy="98.2" r="1.2" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="150" cy="98" r="7.8" fill="#1E293B"/>
        <circle cx="147.5" cy="95.2" r="2.8" fill="#FFFFFF"/>
        <circle cx="152.5" cy="100.2" r="1.2" fill="#FFFFFF" opacity="0.7"/>
    `;
    let mouth = `
        <path d="M104 109 Q122 112 136 109 Q129 130 118 130 Q107 130 104 109 Z" fill="#F47292" stroke="#284B6E" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M111 122 Q120 116 129 122 Q124 128 118 128 Q113 128 111 122 Z" fill="#FDA4AF"/>
    `;
    let poseProps = '';

    if (poseId === 'cheek') {
        // Cute tilted cheek-rest pose — both little fins tucked below cheeks, zero overlap with eyes!
        bodyTransform = 'rotate(6 148 106)';
        leftFarFin = 'M86 128 Q64 120 70 110 Q82 112 94 126 Z';
        rightNearFin = 'M156 128 Q174 116 168 108 Q154 110 148 126 Z';
        eyes = `
            <path d="M86 96 Q94 87 102 96" stroke="#1E293B" stroke-width="4.2" fill="none" stroke-linecap="round"/>
            <path d="M142 98 Q150 89 158 98" stroke="#1E293B" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        `;
        poseProps = `
            <path d="M52 76 C46 67 35 74 52 87 C69 74 58 67 52 76 Z" fill="#FF69B4" stroke="#FFFFFF" stroke-width="2"/>
            <path d="M236 68 C231 61 223 66 236 76 C249 66 241 61 236 68 Z" fill="#FF9ECE" stroke="#FFFFFF" stroke-width="1.8"/>
        `;
    } else if (poseId === 'peace') {
        // Playful Wink + Dual Y2K Peace-Sign Badges waving cleanly outside both sides of the face!
        bodyTransform = 'rotate(-4 148 106)';
        leftFarFin = 'M84 116 Q52 96 58 82 Q72 84 88 108 Z';
        rightNearFin = 'M162 122 Q196 106 198 90 Q182 90 164 110 Z';
        eyes = `
            <circle cx="94" cy="96" r="7.5" fill="#1E293B"/>
            <circle cx="91.5" cy="93.2" r="2.7" fill="#FFFFFF"/>
            <path d="M142 92 L156 98 L142 104" stroke="#1E293B" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        `;
        poseProps = `
            <g transform="translate(50, 68) rotate(-14)">
                <circle cx="0" cy="0" r="14" fill="#FFE44D" stroke="#FFFFFF" stroke-width="2.5"/>
                <text x="0" y="6" text-anchor="middle" font-size="16">✌️</text>
            </g>
            <g transform="translate(206, 74) rotate(14)">
                <circle cx="0" cy="0" r="14" fill="#FF85C0" stroke="#FFFFFF" stroke-width="2.5"/>
                <text x="0" y="6" text-anchor="middle" font-size="16">✌️</text>
            </g>
        `;
    } else if (poseId === 'heart') {
        // Overhead Big Heart Pose — fins arch gracefully outside the head up to the heart!
        leftFarFin = 'M82 108 Q48 64 96 44 Q94 60 86 98 Z';
        rightNearFin = 'M166 114 Q202 66 154 44 Q156 60 162 100 Z';
        poseProps = `
            <path d="M125 38 C111 20 88 38 125 66 C162 38 139 20 125 38 Z" fill="#FF4D9D" stroke="#FFFFFF" stroke-width="3"/>
            <ellipse cx="115" cy="40" rx="5" ry="2.6" transform="rotate(-28 115 40)" fill="#FFFFFF" opacity="0.72"/>
        `;
    } else if (poseId === 'party') {
        // Celebratory Party Hat + Both Fins Raised Cleanly Outside the Head + Confetti!
        bodyTransform = 'rotate(-5 148 106)';
        leftFarFin = 'M84 114 Q48 88 58 74 Q74 80 88 106 Z';
        rightNearFin = 'M162 120 Q200 98 202 82 Q184 84 164 108 Z';
        poseProps = `
            <g transform="translate(122, 54) rotate(-16)">
                <polygon points="-18,8 0,-30 18,8" fill="#FF4D9D" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
                <line x1="-11" y1="-4" x2="12" y2="-1" stroke="#FFE44D" stroke-width="4"/>
                <circle cx="0" cy="-32" r="6" fill="#FFE44D" stroke="#FFFFFF" stroke-width="1.8"/>
            </g>
            <rect x="44" y="54" width="10" height="5" rx="2" transform="rotate(28 44 54)" fill="#FFE44D"/>
            <rect x="234" y="54" width="10" height="5" rx="2" transform="rotate(-32 234 54)" fill="#7DD3FC"/>
            <circle cx="244" cy="118" r="4.5" fill="#FF79B7"/>
            <circle cx="42" cy="122" r="4.5" fill="#4ADE80"/>
        `;
    } else {
        // Default / 'glance': Iconic Reference Swimming Smile Pose with Golden Sparkles!
        bodyTransform = 'rotate(-2 148 106)';
    }

    return `
        <svg viewBox="20 16 256 168" class="w-full h-full animate-shark-lively drop-shadow-[0_12px_22px_rgba(0,32,74,0.36)]">
            <defs>
                <radialGradient id="heroShakuBody" cx="38%" cy="28%" r="72%">
                    <stop offset="0%" stop-color="#9BD0EE"/>
                    <stop offset="48%" stop-color="#6FA9CF"/>
                    <stop offset="100%" stop-color="#4A82AA"/>
                </radialGradient>
                <linearGradient id="heroShakuBelly" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#FFFFFF"/>
                    <stop offset="100%" stop-color="#E6F2FA"/>
                </linearGradient>
                <radialGradient id="heroBlush" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FF7DA8" stop-opacity="0.88"/>
                    <stop offset="100%" stop-color="#FF7DA8" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <!-- Orbiting Y2K Yellow & White 4-Point Sparkles (just like reference image!) -->
            <path d="M58 46 Q58 54 66 56 Q58 58 58 66 Q58 58 50 56 Q58 54 58 46 Z" fill="#FFE866"/>
            <path d="M214 26 Q214 38 226 40 Q214 42 214 54 Q214 42 202 40 Q214 38 214 26 Z" fill="#FFE866" stroke="#FFFFFF" stroke-width="1"/>
            <path d="M236 52 Q236 58 242 60 Q236 62 236 68 Q236 62 230 60 Q236 58 236 52 Z" fill="#FFFFFF"/>
            <path d="M54 114 Q54 120 60 122 Q54 124 54 130 Q54 124 48 122 Q54 120 54 114 Z" fill="#FFFFFF"/>
            <path d="M226 144 Q226 154 236 156 Q226 158 226 168 Q226 158 216 156 Q226 154 226 144 Z" fill="#FFE866"/>

            <g transform="${bodyTransform}">
                <!-- Tail Fin (curving playfully up-right) -->
                <path d="M204 106 Q234 94 252 68 Q258 64 255 76 Q248 100 238 112 Q248 124 252 138 Q252 146 242 142 Q222 132 204 124 Z" fill="url(#heroShakuBody)" stroke="#2C5175" stroke-width="3.6" stroke-linejoin="round"/>
                <!-- Far-Side Left Flipper (ALWAYS drawn BEHIND body so it never blocks the left eye!) -->
                <path d="${leftFarFin}" fill="#5A92BA" stroke="#2C5175" stroke-width="3.5" stroke-linejoin="round"/>
                <!-- Cute Curved Dorsal Fin on Top -->
                <path d="M148 56 Q168 30 186 28 Q192 28 190 38 Q186 54 188 68 Z" fill="url(#heroShakuBody)" stroke="#2C5175" stroke-width="3.6" stroke-linejoin="round"/>
                <!-- Chubby Horizontal Plush Shark Body -->
                <path d="M74 102 C74 62 118 46 164 56 C198 64 218 88 224 108 C218 128 196 146 154 148 C108 150 74 132 74 102 Z" fill="url(#heroShakuBody)" stroke="#2C5175" stroke-width="3.8" stroke-linejoin="round"/>
                <!-- Soft Plush White Belly Curve -->
                <path d="M78 106 C92 94 114 90 132 98 C150 106 168 124 184 142 C164 148 124 150 96 138 C82 130 76 118 78 106 Z" fill="url(#heroShakuBelly)"/>
                <!-- Re-stroke lower body contour cleanly over belly -->
                <path d="M74 102 C74 132 108 150 154 148 C178 147 196 140 208 130" fill="none" stroke="#2C5175" stroke-width="3.8" stroke-linecap="round"/>
                <!-- Glossy Velvet Top Highlight -->
                <ellipse cx="120" cy="68" rx="28" ry="8" transform="rotate(-12 120 68)" fill="#FFFFFF" opacity="0.34"/>
                <!-- 3 Cute Curved Gill Slits -->
                <path d="M174 96 Q178 106 174 116 M183 98 Q187 107 183 116 M192 100 Q195 108 192 115" stroke="#2C5175" stroke-width="2.6" fill="none" stroke-linecap="round"/>
                <!-- Airbrushed Rosy Cheeks + Kawaii /// Blush Lines -->
                <ellipse cx="84" cy="110" rx="13" ry="8.5" fill="url(#heroBlush)"/>
                <ellipse cx="158" cy="112" rx="14" ry="9" fill="url(#heroBlush)"/>
                <path d="M80 112 L83 107 M85 112 L88 107 M153 114 L156 109 M158 114 L161 109 M163 114 L166 109" stroke="#F43F5E" stroke-width="1.5" opacity="0.55" stroke-linecap="round"/>
                <!-- Cute Glossy Eyes & Happy Smile -->
                ${eyes}
                ${mouth}
                <!-- Near-Side Right Flipper (attached below the right cheek/gills, waving cleanly outward!) -->
                <path d="${rightNearFin}" fill="url(#heroShakuBody)" stroke="#2C5175" stroke-width="3.5" stroke-linejoin="round"/>
                ${poseProps}
            </g>
        </svg>
    `;
}

function getSharkPoseSVG(poseId, compact = false, animate = true) {
    if (compact === 'hero') return getHeroY2KSharkSVG(poseId);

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
    unlockSpeechEngine();
    keepSharkInPhoto = !keepSharkInPhoto;
    const btn = document.getElementById('btnKeepShark');
    btn.className = keepSharkInPhoto
        ? 'bg-coralAccent text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 shadow active:scale-95 transition-all'
        : 'glass-pill text-white px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black flex items-center gap-1 active:scale-95 transition-all';
    if (keepSharkInPhoto && voiceEnabled) {
        speakCoachCommand('keepSharkOn');
    }
    showToast(keepSharkInPhoto ? t('toastKeepSharkOn') : t('toastKeepSharkOff'), '🦈');
}

function speakCurrentTip() {
    unlockSpeechEngine();
    const pose = POSES.find(p => p.id === currentPoseId) || POSES[0];
    const spokenName = getPoseSpokenName(pose);
    const spokenTip = getPoseSpeech(pose);
    speakCoach(
        voiceLang === 'en' ? `${spokenName}! ${spokenTip}` : `${spokenName}！${spokenTip}`,
        true,
        null,
        { clipKey: `pose_${pose.id}` }
    );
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
