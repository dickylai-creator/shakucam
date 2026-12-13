// ==========================================
// LIVE & EDITOR SHARK STICKERS
// ==========================================
const stickerPreviewCache = {};

function getStickerPreviewDataURL(type) {
    if (stickerPreviewCache[type]) return stickerPreviewCache[type];
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const wideTypes = [
        'washi_tape', 'shark_stamp', 'heart_shark', 'santa_shark', 'reindeer_shark',
        'xmas_tree', 'snow_sparkle', 'snowman_shark', 'gingerbread_shark', 'stocking_shark',
        'wreath_shark', 'snowglobe_shark', 'bauble_shark', 'xmas_ho_shark', 'cocoa_shark',
        'frakta_bag', 'price_bolt', 'cute_crown', 'sparkles', 'meatballs', 'pink_heart'
    ];
    const scale = wideTypes.includes(type) ? 2.95 : 3.65;
    drawStickerVector(ctx, { type, x: 0.5, y: 0.5, scale, rot: 0 }, size, size, false, 0.72);
    const url = c.toDataURL('image/png');
    stickerPreviewCache[type] = url;
    return url;
}

function isAnimatedStickerType(type) {
    return [
        'santa_shark', 'reindeer_shark', 'xmas_tree', 'snow_sparkle', 'sparkles',
        'snowman_shark', 'wreath_shark', 'snowglobe_shark', 'bauble_shark', 'xmas_ho_shark',
        'frakta_bag', 'shark_stamp', 'price_bolt', 'cute_crown', 'washi_tape', 'meatballs', 'pink_heart'
    ].includes(type);
}

function drawGlitterStar(ctx, x, y, r, fill, glowColor, phaseOffset = 0, animPhase = 0.72) {
    const pulse = 0.68 + 0.32 * Math.sin(animPhase * 4.8 + phaseOffset);
    const rr = r * (0.78 + 0.34 * pulse);
    ctx.save();
    ctx.translate(x, y);
    // Soft glowing halo
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 1.9);
    rg.addColorStop(0, glowColor);
    rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = 0.45 + 0.50 * pulse;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 4-point star
    ctx.globalAlpha = 0.72 + 0.28 * pulse;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -rr);
    ctx.quadraticCurveTo(0, 0, rr * 0.85, 0);
    ctx.quadraticCurveTo(0, 0, 0, rr);
    ctx.quadraticCurveTo(0, 0, -rr * 0.85, 0);
    ctx.quadraticCurveTo(0, 0, 0, -rr);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawSnowflakeCrystal(ctx, x, y, r, color = '#FFFFFF', outline = '#38BDF8', lineW = 2.2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawBranches = () => {
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const cos = Math.cos(a), sin = Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(cos * r, sin * r);
            // Side chevrons at 62% out
            const bx = cos * r * 0.62, by = sin * r * 0.62;
            const cLen = r * 0.30;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a + 0.85) * cLen, by + Math.sin(a + 0.85) * cLen);
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a - 0.85) * cLen, by + Math.sin(a - 0.85) * cLen);
            ctx.stroke();
        }
    };

    if (outline) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = lineW + 2.4;
        drawBranches();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    drawBranches();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.8, r * 0.14), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function renderDrawerLiveStickerStrip() {
    const el = document.getElementById('drawerLiveStickerStrip');
    if (!el) return;
    el.innerHTML = STICKER_CATALOG.map(s => {
        const sname = getStickerName(s);
        return `
            <button onclick="addLiveSticker('${s.id}')" class="shrink-0 px-2 py-1 rounded-full text-[11px] font-black bg-white/15 hover:bg-white/25 text-white border border-white/20 active:scale-95 transition-all flex items-center gap-1">
                <img src="${getStickerPreviewDataURL(s.id)}" alt="${sname}" class="w-5 h-5 object-contain pointer-events-none">
                <span>${sname}</span>
            </button>
        `;
    }).join('');
}

function updateLiveStickerControlsUI() {
    const ctrl = document.getElementById('liveStickerControls');
    if (ctrl) {
        ctrl.classList.toggle('hidden', !selectedLiveStickerId);
    }
    const clearBtn = document.getElementById('btnClearLiveStickers');
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', liveStickers.length === 0);
    }
}

function addLiveSticker(type) {
    const id = 'lst_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const yBase = appMode === 'fourcut' ? 0.44 : 0.32;
    const ySpan = appMode === 'fourcut' ? 0.12 : 0.25;
    liveStickers.push({
        id,
        type,
        x: 0.35 + Math.random() * 0.3,
        y: yBase + Math.random() * ySpan,
        scale: 1.0,
        rot: (Math.random() - 0.5) * 14
    });
    selectedLiveStickerId = id;
    updateLiveStickerControlsUI();
    const item = STICKER_CATALOG.find(s => s.id === type);
    showToast(`已加入貼紙：${item ? item.emoji + ' ' + item.name : ''}（可拖曳移位）`, '✨');
}

function modifySelectedLiveSticker(prop, delta) {
    const st = liveStickers.find(s => s.id === selectedLiveStickerId);
    if (!st) return;
    if (prop === 'scale') st.scale = Math.max(0.4, Math.min(2.4, st.scale + delta));
    if (prop === 'rot') st.rot += delta;
}

function deleteSelectedLiveSticker() {
    liveStickers = liveStickers.filter(s => s.id !== selectedLiveStickerId);
    selectedLiveStickerId = null;
    updateLiveStickerControlsUI();
}

function clearLiveStickers() {
    liveStickers = [];
    selectedLiveStickerId = null;
    updateLiveStickerControlsUI();
    showToast('已清空螢幕貼紙', '🗑️');
}

function deselectLiveSticker() {
    selectedLiveStickerId = null;
    updateLiveStickerControlsUI();
}

function drawPureCanvasShark(ctx, cx, cy, size, variant = 'normal') {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);

    ctx.fillStyle = '#2F556D';
    ctx.beginPath(); ctx.moveTo(0, 65); ctx.quadraticCurveTo(40, 85, 65, 65); ctx.quadraticCurveTo(45, 48, 20, 48); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#4A7C9B'; ctx.strokeStyle = '#2F556D'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, -56); ctx.quadraticCurveTo(2, -88, 18, -56); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath(); ctx.ellipse(0, 0, 58, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath(); ctx.ellipse(0, 22, 38, 42, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#4A7C9B';
    ctx.beginPath(); ctx.ellipse(-56, 12, 22, 11, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(56, 12, 22, 11, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (variant === 'cool') {
        ctx.fillStyle = '#111827'; ctx.strokeStyle = '#FFDB00'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-42, -32, 34, 20, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(8, -32, 34, 20, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, -22); ctx.lineTo(8, -22); ctx.stroke();
    } else {
        ctx.fillStyle = '#111827';
        ctx.beginPath(); ctx.arc(-24, -22, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(24, -22, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-26, -24, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(22, -24, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 143, 163, 0.65)';
    ctx.beginPath(); ctx.arc(-36, -6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(36, -6, 7, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#FF8FA3'; ctx.strokeStyle = '#111827'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -4, 16, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
}

function drawStickerVector(ctx, sticker, canvasW, canvasH, isSelected, animPhase = 0.72) {
    const px = sticker.x * canvasW;
    const py = sticker.y * canvasH;
    const base = Math.min(canvasW, canvasH) * 0.18 * sticker.scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((sticker.rot * Math.PI) / 180);

    const t = sticker.type;
    if (t === 'peek_shark') drawPureCanvasShark(ctx, 0, 0, base * 0.65, 'normal');
    else if (t === 'cool_shark') drawPureCanvasShark(ctx, 0, 0, base * 0.65, 'cool');
    else if (t === 'heart_shark') {
        drawPureCanvasShark(ctx, 0, base * 0.08, base * 0.58, 'normal');
        ctx.fillStyle = '#FF5A5F'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
        const hr = base * 0.24;
        ctx.save();
        ctx.translate(base * 0.34, -base * 0.36);
        ctx.rotate(0.18);
        ctx.beginPath();
        ctx.moveTo(0, hr * 0.8);
        ctx.bezierCurveTo(-hr * 1.4, -hr * 0.1, -hr * 0.8, -hr * 1.2, 0, -hr * 0.35);
        ctx.bezierCurveTo(hr * 0.8, -hr * 1.2, hr * 1.4, -hr * 0.1, 0, hr * 0.8);
        ctx.fill(); ctx.stroke();
        ctx.restore();
    } else if (t === 'santa_shark') {
        // Festive Santa Shark with plush bouncing pom-pom hat, winter scarf & twinkling golden stars!
        const sway = Math.sin(animPhase * 3.1) * 0.045;
        const pomBob = Math.sin(animPhase * 5.2) * (base * 0.028);
        ctx.save();
        ctx.rotate(sway);
        drawPureCanvasShark(ctx, 0, base * 0.12, base * 0.56, 'normal');

        // Festive red-and-gold knit scarf around neck
        ctx.save();
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(1.8, base * 0.022);
        ctx.beginPath();
        ctx.roundRect(-base * 0.28, base * 0.22, base * 0.56, base * 0.12, base * 0.06);
        ctx.fill(); ctx.stroke();
        // Scarf dangling tail with gold trim
        ctx.beginPath();
        ctx.roundRect(base * 0.10, base * 0.28, base * 0.14, base * 0.22, base * 0.05);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(base * 0.10, base * 0.42, base * 0.14, base * 0.035);
        ctx.restore();

        // Plush tilted Santa Hat
        ctx.save();
        ctx.translate(-base * 0.02, -base * 0.22);
        ctx.rotate(-0.14);
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath();
        ctx.moveTo(-base * 0.30, 0);
        ctx.quadraticCurveTo(-base * 0.04, -base * 0.54, base * 0.34, -base * 0.14 + pomBob);
        ctx.quadraticCurveTo(base * 0.18, -base * 0.10, base * 0.28, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Fluffy white brim
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = Math.max(1.8, base * 0.02);
        ctx.beginPath();
        ctx.roundRect(-base * 0.34, -base * 0.06, base * 0.66, base * 0.14, base * 0.07);
        ctx.fill(); ctx.stroke();
        // Bouncing pom-pom
        ctx.beginPath();
        ctx.arc(base * 0.35, -base * 0.12 + pomBob, base * 0.095, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Twinkling golden holiday sparkles
        drawGlitterStar(ctx, -base * 0.46, -base * 0.34, base * 0.13, '#FEF08A', 'rgba(250, 204, 21, 0.9)', 0.0, animPhase);
        drawGlitterStar(ctx, base * 0.46, -base * 0.04, base * 0.11, '#FFFFFF', 'rgba(250, 204, 21, 0.85)', 2.1, animPhase);
        drawGlitterStar(ctx, -base * 0.38, base * 0.34, base * 0.09, '#FACC15', 'rgba(254, 240, 138, 0.85)', 4.2, animPhase);
    } else if (t === 'reindeer_shark') {
        // Reindeer Shark with warm antlers, holly berries & GLOWING pulsing Rudolph red nose!
        const nosePulse = 0.65 + 0.35 * Math.sin(animPhase * 5.6);
        const bob = Math.sin(animPhase * 2.8) * (base * 0.02);
        ctx.save();
        ctx.translate(0, bob);

        // Branched reindeer antlers behind head
        ctx.save();
        ctx.strokeStyle = '#92400E';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(3.5, base * 0.062);
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(dir * base * 0.16, -base * 0.18);
            ctx.quadraticCurveTo(dir * base * 0.28, -base * 0.44, dir * base * 0.42, -base * 0.52);
            ctx.moveTo(dir * base * 0.26, -base * 0.36);
            ctx.lineTo(dir * base * 0.18, -base * 0.52);
            ctx.moveTo(dir * base * 0.33, -base * 0.42);
            ctx.lineTo(dir * base * 0.46, -base * 0.36);
            ctx.stroke();
        });
        ctx.restore();

        drawPureCanvasShark(ctx, 0, base * 0.12, base * 0.56, 'normal');

        // Cute green holly leaves + red berries on forehead
        ctx.fillStyle = '#16A34A';
        ctx.beginPath(); ctx.ellipse(-base * 0.09, -base * 0.21, base * 0.09, base * 0.045, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(base * 0.09, -base * 0.21, base * 0.09, base * 0.045, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.arc(0, -base * 0.20, base * 0.045, 0, Math.PI * 2); ctx.fill();

        // Glowing Pulsing Rudolph Red Nose!
        const nx = 0, ny = base * 0.015;
        const nr = base * 0.085;
        const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr * (2.6 + nosePulse * 1.1));
        glow.addColorStop(0, `rgba(255, 70, 70, ${0.55 + 0.35 * nosePulse})`);
        glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(nx, ny, nr * (2.6 + nosePulse * 1.1), 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(1.5, base * 0.018);
        ctx.beginPath(); ctx.arc(nx, ny, nr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(nx - nr * 0.3, ny - nr * 0.3, nr * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        drawGlitterStar(ctx, -base * 0.48, -base * 0.28, base * 0.12, '#FEF08A', 'rgba(250, 204, 21, 0.9)', 0.8, animPhase);
        drawGlitterStar(ctx, base * 0.48, -base * 0.26, base * 0.11, '#FFFFFF', 'rgba(252, 165, 165, 0.9)', 3.1, animPhase);
    } else if (t === 'xmas_tree') {
        // Twinkling Nordic Christmas Tree with glowing star topper & alternating fairy light bulbs!
        // Wood trunk
        ctx.fillStyle = '#92400E';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = Math.max(2, base * 0.02);
        ctx.beginPath();
        ctx.roundRect(-base * 0.10, base * 0.34, base * 0.20, base * 0.18, base * 0.04);
        ctx.fill(); ctx.stroke();

        // 3 lush layered pine tiers
        const tiers = [
            { yTop: -base * 0.12, yBot: base * 0.38, halfW: base * 0.46, fill: '#15803D' },
            { yTop: -base * 0.30, yBot: base * 0.16, halfW: base * 0.38, fill: '#16A34A' },
            { yTop: -base * 0.44, yBot: -base * 0.06, halfW: base * 0.27, fill: '#22C55E' }
        ];
        tiers.forEach(tr => {
            ctx.fillStyle = tr.fill;
            ctx.strokeStyle = '#14532D';
            ctx.lineWidth = Math.max(2, base * 0.024);
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(0, tr.yTop);
            ctx.lineTo(tr.halfW, tr.yBot);
            ctx.quadraticCurveTo(0, tr.yBot + base * 0.07, -tr.halfW, tr.yBot);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        });

        // Subtle golden garland swags
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.lineWidth = Math.max(2, base * 0.022);
        ctx.beginPath();
        ctx.moveTo(-base * 0.20, -base * 0.06); ctx.quadraticCurveTo(0, base * 0.05, base * 0.22, -base * 0.04);
        ctx.moveTo(-base * 0.32, base * 0.17); ctx.quadraticCurveTo(0, base * 0.28, base * 0.34, base * 0.19);
        ctx.stroke();

        // Animated alternating twinkling fairy light ornaments!
        const bulbs = [
            [-0.10, -0.14, '#EF4444', 0.0],
            [0.12, -0.08, '#FACC15', 1.4],
            [-0.20, 0.09, '#38BDF8', 2.8],
            [0.02, 0.06, '#FF4D9D', 4.1],
            [0.24, 0.12, '#EF4444', 5.2],
            [-0.26, 0.29, '#FACC15', 0.9],
            [0.0, 0.26, '#38BDF8', 2.2],
            [0.26, 0.29, '#FF4D9D', 3.7]
        ];
        bulbs.forEach(([bx, by, col, ph]) => {
            const p = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(animPhase * 5.5 + ph));
            const x = bx * base, y = by * base, br = base * 0.055;
            const g = ctx.createRadialGradient(x, y, 0, x, y, br * 2.8);
            g.addColorStop(0, col);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.save();
            ctx.globalAlpha = p;
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(x, y, br * 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.7 + 0.3 * p;
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(x, y, br, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(x - br * 0.28, y - br * 0.28, br * 0.32, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });

        // Glowing golden star topper
        drawGlitterStar(ctx, 0, -base * 0.48, base * 0.19, '#FFDB00', 'rgba(255, 219, 0, 0.95)', 0.4, animPhase);
    } else if (t === 'snow_sparkle') {
        // Rotating icy-crystalline snowflakes + twinkling holiday glitter stars!
        ctx.save();
        ctx.rotate(animPhase * 0.38);
        drawSnowflakeCrystal(ctx, 0, 0, base * 0.38, '#FFFFFF', '#38BDF8', Math.max(2.2, base * 0.032));
        ctx.restore();

        ctx.save();
        ctx.translate(-base * 0.36, -base * 0.28);
        ctx.rotate(-animPhase * 0.52);
        drawSnowflakeCrystal(ctx, 0, 0, base * 0.18, '#E0F2FE', '#0284C7', Math.max(1.6, base * 0.022));
        ctx.restore();

        ctx.save();
        ctx.translate(base * 0.36, base * 0.26);
        ctx.rotate(animPhase * 0.45);
        drawSnowflakeCrystal(ctx, 0, 0, base * 0.16, '#FFFFFF', '#60A5FA', Math.max(1.5, base * 0.02));
        ctx.restore();

        drawGlitterStar(ctx, base * 0.36, -base * 0.32, base * 0.15, '#FEF08A', 'rgba(250, 204, 21, 0.95)', 0.5, animPhase);
        drawGlitterStar(ctx, -base * 0.36, base * 0.30, base * 0.13, '#FFFFFF', 'rgba(125, 211, 252, 0.95)', 2.4, animPhase);
        drawGlitterStar(ctx, base * 0.04, -base * 0.46, base * 0.10, '#FFDB00', 'rgba(255, 219, 0, 0.9)', 4.1, animPhase);
    } else if (t === 'snowman_shark') {
        // Fluffy hand-drawn Snowman Shaku with snowy dorsal fin, scarf & falling glitter snow!
        const bob = Math.sin(animPhase * 2.8) * (base * 0.02);
        ctx.save();
        ctx.translate(0, bob);

        // Chubby snowman belly (soft chalk-white + icy outline)
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.ellipse(0, base * 0.24, base * 0.33, base * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Two stick-branch flippers + buttons
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = Math.max(2.2, base * 0.025);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-base * 0.30, base * 0.16); ctx.lineTo(-base * 0.48, base * 0.04); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(base * 0.30, base * 0.16); ctx.lineTo(base * 0.48, base * 0.04); ctx.stroke();
        ctx.fillStyle = '#1E293B';
        ctx.beginPath(); ctx.arc(0, base * 0.20, base * 0.032, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, base * 0.32, base * 0.032, 0, Math.PI * 2); ctx.fill();

        // Snow-white dorsal fin on top of head!
        ctx.fillStyle = '#F8FAFC';
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath();
        ctx.moveTo(-base * 0.09, -base * 0.30);
        ctx.quadraticCurveTo(base * 0.02, -base * 0.56, base * 0.14, -base * 0.28);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Snowman Shaku Head
        ctx.beginPath(); ctx.ellipse(0, -base * 0.12, base * 0.27, base * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Cute coral cheeks, eyes & tiny carrot nose + shark smile
        ctx.fillStyle = '#1E293B';
        ctx.beginPath(); ctx.arc(-base * 0.10, -base * 0.17, base * 0.035, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(base * 0.10, -base * 0.17, base * 0.035, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FB923C';
        ctx.beginPath(); ctx.moveTo(0, -base * 0.14); ctx.lineTo(base * 0.12, -base * 0.11); ctx.lineTo(0, -base * 0.09); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = Math.max(1.8, base * 0.02);
        ctx.beginPath(); ctx.arc(0, -base * 0.07, base * 0.09, 0.15, Math.PI - 0.15); ctx.stroke();

        // Cozy red knit scarf around neck
        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = Math.max(1.8, base * 0.02);
        ctx.beginPath(); ctx.roundRect(-base * 0.24, base * 0.04, base * 0.48, base * 0.10, base * 0.05); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(base * 0.08, base * 0.10, base * 0.12, base * 0.20, base * 0.04); ctx.fill(); ctx.stroke();
        ctx.restore();

        drawGlitterStar(ctx, -base * 0.42, -base * 0.34, base * 0.11, '#E0F2FE', 'rgba(125, 211, 252, 0.9)', 0.4, animPhase);
        drawGlitterStar(ctx, base * 0.42, -base * 0.30, base * 0.10, '#FFFFFF', 'rgba(250, 204, 21, 0.9)', 2.5, animPhase);
    } else if (t === 'gingerbread_shark') {
        // Warm spiced Gingerbread Cookie shaped like chubby Shaku with royal icing teeth & dorsal fin!
        ctx.save();
        ctx.fillStyle = '#B47245';
        ctx.strokeStyle = '#7C4A26';
        ctx.lineWidth = Math.max(2.4, base * 0.028);

        // Cookie dorsal fin + chubby tail + body + side cookie flippers
        ctx.beginPath();
        ctx.moveTo(-base * 0.08, -base * 0.28);
        ctx.quadraticCurveTo(base * 0.03, -base * 0.54, base * 0.15, -base * 0.26);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(-base * 0.34, base * 0.05, base * 0.15, base * 0.09, -0.45, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(base * 0.34, base * 0.05, base * 0.15, base * 0.09, 0.45, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.beginPath(); ctx.ellipse(0, base * 0.04, base * 0.33, base * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // White royal-icing squiggly trim around belly & flippers
        ctx.strokeStyle = '#FFFDF9';
        ctx.lineWidth = Math.max(2, base * 0.026);
        ctx.setLineDash([base * 0.06, base * 0.04]);
        ctx.beginPath(); ctx.arc(0, base * 0.04, base * 0.26, 0.35, Math.PI - 0.35); ctx.stroke();
        ctx.setLineDash([]);

        // Icing eyes, rosy frosting cheeks & iconic shark-tooth cookie grin!
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-base * 0.12, -base * 0.12, base * 0.042, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(base * 0.12, -base * 0.12, base * 0.042, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F472B6';
        ctx.beginPath(); ctx.arc(-base * 0.19, -base * 0.04, base * 0.042, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(base * 0.19, -base * 0.04, base * 0.042, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-base * 0.13, 0);
        ctx.quadraticCurveTo(0, base * 0.13, base * 0.13, 0);
        ctx.closePath();
        ctx.fill();

        // Cute pink & mint sugar-drop buttons
        ['#F472B6', '#34D399', '#FACC15'].forEach((col, bi) => {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(0, base * (0.17 + bi * 0.095), base * 0.042, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
    } else if (t === 'stocking_shark') {
        // Cozy Fluffy Red Christmas Stocking with a cute Shaku peeking out of the top!
        ctx.save();
        // Cute mini Shaku peeking out above stocking cuff
        drawPureCanvasShark(ctx, 0, -base * 0.20, base * 0.38, 'normal');

        // Stocking hanging loop
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = Math.max(2.5, base * 0.032);
        ctx.beginPath(); ctx.arc(base * 0.18, -base * 0.10, base * 0.09, Math.PI, 0); ctx.stroke();

        // Cozy red stocking sock shape
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(2.2, base * 0.025);
        ctx.beginPath();
        ctx.moveTo(-base * 0.20, -base * 0.02);
        ctx.lineTo(base * 0.22, -base * 0.02);
        ctx.lineTo(base * 0.22, base * 0.26);
        ctx.quadraticCurveTo(base * 0.24, base * 0.44, base * 0.04, base * 0.45);
        ctx.lineTo(-base * 0.24, base * 0.45);
        ctx.quadraticCurveTo(-base * 0.38, base * 0.45, -base * 0.36, base * 0.31);
        ctx.quadraticCurveTo(-base * 0.34, base * 0.20, -base * 0.20, base * 0.18);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Gold shark-fin emblem patch on the sock!
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(-base * 0.06, base * 0.28);
        ctx.quadraticCurveTo(base * 0.02, base * 0.14, base * 0.10, base * 0.28);
        ctx.closePath();
        ctx.fill();

        // Fluffy white wool cuff
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = Math.max(2, base * 0.022);
        ctx.beginPath();
        ctx.roundRect(-base * 0.25, -base * 0.10, base * 0.52, base * 0.14, base * 0.07);
        ctx.fill(); ctx.stroke();
        ctx.restore();
    } else if (t === 'wreath_shark') {
        // Evergreen Christmas Wreath with coral bow, twinkling berries & Shaku peeking through center!
        ctx.save();
        // Green wreath ring
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = base * 0.20;
        ctx.beginPath(); ctx.arc(0, base * 0.04, base * 0.32, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = base * 0.10;
        ctx.setLineDash([base * 0.08, base * 0.09]);
        ctx.beginPath(); ctx.arc(0, base * 0.04, base * 0.33, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        // Shaku head happily peeking right out of the wreath center!
        drawPureCanvasShark(ctx, 0, base * 0.06, base * 0.38, 'normal');

        // Festive red bow at top of wreath
        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.8, base * 0.02);
        ctx.beginPath(); ctx.ellipse(-base * 0.11, -base * 0.30, base * 0.11, base * 0.065, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(base * 0.11, -base * 0.30, base * 0.11, base * 0.065, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -base * 0.29, base * 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Twinkling berries around the wreath
        [[-0.31, -0.06, 0.0], [0.31, -0.06, 1.8], [-0.24, 0.26, 3.2], [0.24, 0.26, 4.7]].forEach(([bx, by, ph]) => {
            const p = 0.5 + 0.5 * Math.sin(animPhase * 4.5 + ph);
            ctx.fillStyle = p > 0.5 ? '#EF4444' : '#FACC15';
            ctx.beginPath(); ctx.arc(bx * base, by * base, base * 0.048, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
    } else if (t === 'snowglobe_shark') {
        // Glass Christmas Snowglobe with swimming Shaku + mini pine tree + animated swirling snow!
        ctx.save();
        // Warm wooden base
        ctx.fillStyle = '#92400E';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath();
        ctx.roundRect(-base * 0.30, base * 0.30, base * 0.60, base * 0.15, base * 0.06);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.roundRect(-base * 0.14, base * 0.35, base * 0.28, base * 0.05, 3); ctx.fill();

        // Glass dome interior (night teal sky)
        const domeR = base * 0.40;
        const domeY = -base * 0.02;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, domeY, domeR, 0, Math.PI * 2); ctx.clip();
        const sg = ctx.createLinearGradient(0, domeY - domeR, 0, domeY + domeR);
        sg.addColorStop(0, '#0F172A');
        sg.addColorStop(1, '#1E3A8A');
        ctx.fillStyle = sg;
        ctx.fillRect(-domeR, domeY - domeR, domeR * 2, domeR * 2);

        // Snowy floor inside dome
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath(); ctx.ellipse(0, domeY + domeR * 0.84, domeR * 0.95, domeR * 0.26, 0, 0, Math.PI * 2); ctx.fill();

        // Mini Christmas tree + cute Shaku inside dome!
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.moveTo(base * 0.15, domeY - base * 0.20);
        ctx.lineTo(base * 0.30, domeY + base * 0.20);
        ctx.lineTo(0, domeY + base * 0.20);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(base * 0.15, domeY - base * 0.21, base * 0.04, 0, Math.PI * 2); ctx.fill();

        drawPureCanvasShark(ctx, -base * 0.11, domeY + base * 0.05, base * 0.28, 'normal');

        // Animated falling snowflakes inside the globe!
        [[-0.24, -0.22, 0.0], [0.02, -0.28, 1.3], [0.24, -0.18, 2.6], [-0.18, 0.06, 3.8], [0.22, 0.08, 5.0]].forEach(([sx, sy, ph]) => {
            const fy = sy * base + ((animPhase * base * 0.14 + ph * 12) % (base * 0.22));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath(); ctx.arc(sx * base, domeY + fy * 0.6, base * 0.022, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();

        // Crisp frosted glass dome rim & curved specular highlight
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
        ctx.lineWidth = Math.max(2.4, base * 0.028);
        ctx.beginPath(); ctx.arc(0, domeY, domeR, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.arc(0, domeY, domeR * 0.84, Math.PI * 1.12, Math.PI * 1.44); ctx.stroke();
        ctx.restore();
    } else if (t === 'bauble_shark') {
        // Teal-Blue Ornament Bauble stamped with cute white Shaku + animated twinkling star!
        ctx.save();
        // Hanging loop + gold cap
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.arc(0, -base * 0.42, base * 0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.roundRect(-base * 0.09, -base * 0.35, base * 0.18, base * 0.09, 3); ctx.fill();

        // Teal glass bauble sphere
        const r = base * 0.36;
        const rg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, base * 0.08, r);
        rg.addColorStop(0, '#5EEAD4');
        rg.addColorStop(0.45, '#0F766E');
        rg.addColorStop(1, '#134E4A');
        ctx.fillStyle = rg;
        ctx.strokeStyle = '#99F6E4';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.arc(0, base * 0.08, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // White Scandinavian Shark icon stamped on center + twinkling star!
        drawGlitterStar(ctx, 0, base * 0.04, base * 0.24, '#FFFFFF', 'rgba(255, 255, 255, 0.8)', 0.5, animPhase);
        ctx.fillStyle = '#0F766E';
        ctx.beginPath();
        ctx.moveTo(-base * 0.05, base * 0.08);
        ctx.quadraticCurveTo(base * 0.01, -base * 0.05, base * 0.06, base * 0.08);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    } else if (t === 'xmas_ho_shark') {
        // Playful hand-lettered "HO! HO! SHAKU!" holiday sticker with Santa-hat shark fin!
        const pulse = Math.sin(animPhase * 4.2) * 0.04;
        ctx.save();
        ctx.rotate(-0.08 + pulse);
        // Subtle dark pill/outline glow so lettering pops on light AND dark photos
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(4, base * 0.065);

        ctx.font = `900 ${Math.round(base * 0.26)}px Inter, "Noto Sans TC", sans-serif`;
        ctx.strokeText('HO! HO!', -base * 0.06, -base * 0.14);
        ctx.fillStyle = '#EA580C';
        ctx.fillText('HO! HO!', -base * 0.06, -base * 0.14);

        ctx.font = `900 ${Math.round(base * 0.27)}px Inter, "Noto Sans TC", sans-serif`;
        ctx.strokeText('SHAKU!', base * 0.04, base * 0.18);
        ctx.fillStyle = '#15803D';
        ctx.fillText('SHAKU!', base * 0.04, base * 0.18);

        // Cute tiny shark-fin in Santa hat next to text
        drawPureCanvasShark(ctx, base * 0.34, -base * 0.24, base * 0.22, 'normal');
        drawGlitterStar(ctx, -base * 0.38, base * 0.16, base * 0.11, '#FACC15', 'rgba(250, 204, 21, 0.9)', 1.2, animPhase);
        ctx.restore();
    } else if (t === 'cocoa_shark') {
        // Cozy Holiday Red Cocoa Mug with striped candy cane & marshmallow Shaku relaxing inside!
        ctx.save();
        // Mug handle
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = Math.max(4, base * 0.06);
        ctx.beginPath(); ctx.arc(base * 0.28, base * 0.14, base * 0.14, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();

        // Red striped mug body
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = Math.max(2, base * 0.025);
        ctx.beginPath();
        ctx.roundRect(-base * 0.28, -base * 0.02, base * 0.56, base * 0.42, [4, 4, base * 0.14, base * 0.14]);
        ctx.fill(); ctx.stroke();

        // Rich hot cocoa + marshmallow Shaku peeking out!
        ctx.fillStyle = '#78350F';
        ctx.beginPath(); ctx.ellipse(0, -base * 0.02, base * 0.26, base * 0.08, 0, 0, Math.PI * 2); ctx.fill();

        // Candy cane sticking out on left
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(3.5, base * 0.055);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-base * 0.14, -base * 0.02); ctx.lineTo(-base * 0.22, -base * 0.30); ctx.arc(-base * 0.15, -base * 0.30, base * 0.07, Math.PI, 0); ctx.stroke();
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = Math.max(2.5, base * 0.04);
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Marshmallow Shaku floating in cocoa!
        drawPureCanvasShark(ctx, base * 0.06, -base * 0.14, base * 0.28, 'normal');

        // Whipped cream swirl puff
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath(); ctx.arc(-base * 0.12, -base * 0.06, base * 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(base * 0.16, -base * 0.05, base * 0.07, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    } else if (t === 'bubbles') {
        [[-0.24, 0.16, 0.24], [0.22, -0.14, 0.20], [-0.04, -0.34, 0.13], [0.30, 0.24, 0.11]].forEach(([bx, by, br]) => {
            const x = bx * base, y = by * base, r = br * base;
            ctx.fillStyle = 'rgba(125, 211, 252, 0.36)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = Math.max(2, base * 0.025);
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.24, 0, Math.PI * 2); ctx.fill();
        });
    } else if (t === 'frakta_bag') {
        // Y2K Glossy Mini IKEA FRAKTA Tote with Peeking Shaku Plushie & Pink Heart Keychain (animated sway!)
        const sway = Math.sin(animPhase * 3.4) * 0.05;
        const bob = Math.sin(animPhase * 5.2) * (base * 0.025);
        ctx.save();
        ctx.rotate(sway);

        // Peeking mini Shaku happily popping out of the top of the FRAKTA bag!
        drawPureCanvasShark(ctx, base * 0.03, -base * 0.16 + bob, base * 0.34, 'normal');

        // Back yellow strap
        ctx.strokeStyle = '#EAB308';
        ctx.lineWidth = Math.max(3, base * 0.048);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, -base * 0.08, base * 0.24, Math.PI, 0); ctx.stroke();

        // Trapezoidal glossy IKEA Royal Blue tote with thick crisp white die-cut sticker outline
        const traceTote = () => {
            ctx.beginPath();
            ctx.moveTo(-base * 0.44, -base * 0.08);
            ctx.lineTo(base * 0.44, -base * 0.08);
            ctx.lineTo(base * 0.36, base * 0.42);
            ctx.quadraticCurveTo(0, base * 0.47, -base * 0.36, base * 0.42);
            ctx.closePath();
        };
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(6, base * 0.10);
        traceTote();
        ctx.stroke();

        const bg = ctx.createLinearGradient(-base * 0.44, -base * 0.08, base * 0.44, base * 0.45);
        bg.addColorStop(0, '#0B74DE');
        bg.addColorStop(0.55, '#0058A3');
        bg.addColorStop(1, '#003C73');
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#002F5C';
        ctx.lineWidth = Math.max(2, base * 0.024);
        traceTote();
        ctx.fill(); ctx.stroke();

        // Glossy Y2K crinkle shine stripe
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.moveTo(-base * 0.34, -base * 0.04);
        ctx.lineTo(-base * 0.16, -base * 0.04);
        ctx.lineTo(-base * 0.26, base * 0.38);
        ctx.lineTo(-base * 0.32, base * 0.38);
        ctx.closePath();
        ctx.fill();

        // Front IKEA yellow strap + yellow stitched webbing bands
        ctx.strokeStyle = '#FFDB00';
        ctx.lineWidth = Math.max(3.5, base * 0.056);
        ctx.beginPath(); ctx.arc(0, -base * 0.04, base * 0.20, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(-base * 0.22, -base * 0.06, base * 0.055, base * 0.47);
        ctx.fillRect(base * 0.165, -base * 0.06, base * 0.055, base * 0.47);

        // Bold yellow FRAKTA emblem pill in center
        ctx.fillStyle = '#FFDB00';
        ctx.beginPath(); ctx.roundRect(-base * 0.28, base * 0.11, base * 0.56, base * 0.19, base * 0.06); ctx.fill();
        ctx.fillStyle = '#0058A3';
        ctx.font = `900 ${Math.round(base * 0.135)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('FRAKTA', 0, base * 0.25);

        // Dangling Y2K hot-pink heart keychain on right handle!
        ctx.save();
        ctx.translate(base * 0.34, base * 0.08);
        ctx.rotate(Math.sin(animPhase * 4.6) * 0.18);
        ctx.fillStyle = '#FF4D9D';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.8, base * 0.022);
        const hr = base * 0.10;
        ctx.beginPath();
        ctx.moveTo(0, hr * 0.8);
        ctx.bezierCurveTo(-hr * 1.4, -hr * 0.1, -hr * 0.8, -hr * 1.2, 0, -hr * 0.35);
        ctx.bezierCurveTo(hr * 0.8, -hr * 1.2, hr * 1.4, -hr * 0.1, 0, hr * 0.8);
        ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        drawGlitterStar(ctx, -base * 0.44, -base * 0.28, base * 0.11, '#FFDB00', 'rgba(255, 219, 0, 0.9)', 0.3, animPhase);
        drawGlitterStar(ctx, base * 0.46, -base * 0.22, base * 0.10, '#FF4D9D', 'rgba(255, 77, 157, 0.9)', 2.4, animPhase);
    } else if (t === 'meatballs') {
        // Steaming IKEA Swedish Meatballs Plate with Creamy Gravy, Lingonberry Jam, Mini Swedish Flag & Rising Steam!
        const flagWave = Math.sin(animPhase * 4.5) * 0.08;
        ctx.save();

        // Crisp white die-cut sticker plate base + IKEA-blue porcelain rim
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.20)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(6, base * 0.09);
        ctx.beginPath(); ctx.ellipse(0, base * 0.16, base * 0.50, base * 0.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#F8FAFC';
        ctx.strokeStyle = '#0058A3';
        ctx.lineWidth = Math.max(2.2, base * 0.028);
        ctx.beginPath(); ctx.ellipse(0, base * 0.16, base * 0.47, base * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#93C5FD';
        ctx.lineWidth = Math.max(1.2, base * 0.015);
        ctx.beginPath(); ctx.ellipse(0, base * 0.16, base * 0.39, base * 0.17, 0, 0, Math.PI * 2); ctx.stroke();

        // Creamy mashed potato swirl on left + warm creamy gravy pool
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath(); ctx.ellipse(-base * 0.24, base * 0.14, base * 0.15, base * 0.10, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D97706';
        ctx.globalAlpha = 0.32;
        ctx.beginPath(); ctx.ellipse(base * 0.02, base * 0.17, base * 0.28, base * 0.13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;

        // 5 plump glossy 3D Swedish meatballs
        const balls = [
            [-0.14, 0.04, 0.115],
            [0.06, -0.02, 0.12],
            [0.20, 0.06, 0.11],
            [-0.06, 0.15, 0.115],
            [0.12, 0.16, 0.115]
        ];
        balls.forEach(([bx, by, br]) => {
            const x = bx * base, y = by * base, r = br * base;
            const mg = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.1, x, y, r);
            mg.addColorStop(0, '#B45309');
            mg.addColorStop(0.55, '#78350F');
            mg.addColorStop(1, '#451A03');
            ctx.fillStyle = mg;
            ctx.strokeStyle = '#451A03';
            ctx.lineWidth = Math.max(1.4, base * 0.016);
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Creamy gravy glaze highlight
            ctx.fillStyle = 'rgba(254, 243, 199, 0.55)';
            ctx.beginPath(); ctx.ellipse(x - r * 0.24, y - r * 0.28, r * 0.32, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
        });

        // Fresh green Swedish peas + bright ruby lingonberry jam!
        ctx.fillStyle = '#22C55E';
        [[-0.28, 0.22], [-0.21, 0.25], [-0.15, 0.24]].forEach(([px, py]) => {
            ctx.beginPath(); ctx.arc(px * base, py * base, base * 0.036, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#E11D48';
        ctx.strokeStyle = '#9F1239';
        ctx.lineWidth = Math.max(1.2, base * 0.015);
        ctx.beginPath(); ctx.ellipse(base * 0.28, base * 0.20, base * 0.095, base * 0.065, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.arc(base * 0.25, base * 0.18, base * 0.024, 0, Math.PI * 2); ctx.fill();

        // Cute mini Swedish flag toothpick planted in the top meatball!
        ctx.save();
        ctx.translate(base * 0.06, -base * 0.08);
        ctx.rotate(0.14 + flagWave);
        ctx.strokeStyle = '#D97706';
        ctx.lineWidth = Math.max(2, base * 0.026);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -base * 0.34); ctx.stroke();
        // Blue & yellow Swedish flag
        const fw = base * 0.26, fh = base * 0.17;
        ctx.fillStyle = '#0058A3';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.5, base * 0.018);
        ctx.fillRect(0, -base * 0.34, fw, fh);
        ctx.strokeRect(0, -base * 0.34, fw, fh);
        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(fw * 0.30, -base * 0.34, fw * 0.16, fh);
        ctx.fillRect(0, -base * 0.34 + fh * 0.42, fw, fh * 0.20);
        ctx.restore();

        // Animated rising warm steam wisps!
        [-0.20, -0.05, 0.24].forEach((sx, idx) => {
            const lift = ((animPhase * 0.45 + idx * 0.35) % 1);
            const alpha = Math.sin(lift * Math.PI) * 0.78;
            ctx.save();
            ctx.globalAlpha = Math.max(0.25, alpha);
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(2.2, base * 0.028);
            ctx.lineCap = 'round';
            const x0 = sx * base;
            const y0 = -base * 0.12 - lift * base * 0.14;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(x0 - base * 0.05, y0 - base * 0.08, x0 + base * 0.03, y0 - base * 0.16);
            ctx.stroke();
            ctx.restore();
        });
        ctx.restore();

        drawGlitterStar(ctx, -base * 0.42, -base * 0.22, base * 0.10, '#FFDB00', 'rgba(255, 219, 0, 0.9)', 0.6, animPhase);
    } else if (t === 'shark_stamp') {
        // Y2K Glossy Holographic Scalloped Sticker Seal ("鯊魚認證 · SHAKU OK!") with animated sheen!
        const pulse = 1 + Math.sin(animPhase * 3.8) * 0.035;
        ctx.save();
        ctx.scale(pulse, pulse);

        const rOuter = base * 0.48;
        const rInner = base * 0.41;
        const scallops = 16;
        const traceScallop = (r1, r2) => {
            ctx.beginPath();
            for (let i = 0; i < scallops * 2; i++) {
                const a = (i * Math.PI) / scallops + animPhase * 0.18;
                const rr = i % 2 === 0 ? r1 : r2;
                const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.closePath();
        };

        // White die-cut sticker border
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(5, base * 0.08);
        ctx.lineJoin = 'round';
        traceScallop(rOuter, rInner);
        ctx.stroke();

        // Holographic Y2K pink -> gold -> cyan gradient badge rim
        const hg = ctx.createLinearGradient(-rOuter, -rOuter, rOuter, rOuter);
        hg.addColorStop(0, '#FF4D9D');
        hg.addColorStop(0.45, '#FFDB00');
        hg.addColorStop(1, '#38BDF8');
        ctx.fillStyle = hg;
        traceScallop(rOuter, rInner);
        ctx.fill();

        // Crisp Royal IKEA Blue inner circle seal
        ctx.fillStyle = '#0058A3';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.arc(0, 0, base * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Cute mini shark + bold handwritten-vibe "鯊魚認證!"
        drawPureCanvasShark(ctx, 0, -base * 0.10, base * 0.24, 'normal');
        ctx.fillStyle = '#FFDB00';
        ctx.font = `900 ${Math.round(base * 0.145)}px "Zen Maru Gothic", "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('鯊魚認證!', 0, base * 0.21);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(base * 0.085)}px Inter, sans-serif`;
        ctx.fillText('★ 100% CUTE ★', 0, base * 0.31);

        // Animated diagonal glossy holographic sheen sweep inside circle
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, base * 0.35, 0, Math.PI * 2); ctx.clip();
        const sweep = ((animPhase * 0.75) % 2.2) - 1.1;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.moveTo(sweep * base - base * 0.16, -base * 0.42);
        ctx.lineTo(sweep * base + base * 0.02, -base * 0.42);
        ctx.lineTo(sweep * base - base * 0.26, base * 0.42);
        ctx.lineTo(sweep * base - base * 0.44, base * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.restore();

        drawGlitterStar(ctx, -base * 0.42, -base * 0.36, base * 0.12, '#FFFFFF', 'rgba(255, 77, 157, 0.9)', 0.4, animPhase);
        drawGlitterStar(ctx, base * 0.44, base * 0.30, base * 0.11, '#FFDB00', 'rgba(56, 189, 248, 0.9)', 2.8, animPhase);
    } else if (t === 'pink_heart') {
        // Y2K Glossy 3D Bubble-Jelly Heart with Fluttering White Angel Wings & Sparkling Halo!
        const beat = 1 + Math.sin(animPhase * 4.6) * 0.055;
        const wingFlap = Math.sin(animPhase * 6.0) * 0.16;
        ctx.save();

        // Fluttering Y2K white feathered angel wings on left & right
        [-1, 1].forEach(dir => {
            ctx.save();
            ctx.translate(dir * base * 0.24, -base * 0.02);
            ctx.scale(dir, 1);
            ctx.rotate(-0.14 + wingFlap);
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#F472B6';
            ctx.lineWidth = Math.max(2, base * 0.024);
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(base * 0.18, -base * 0.34, base * 0.42, -base * 0.24, base * 0.34, -base * 0.04);
            ctx.bezierCurveTo(base * 0.42, base * 0.04, base * 0.30, base * 0.16, base * 0.22, base * 0.10);
            ctx.bezierCurveTo(base * 0.24, base * 0.22, base * 0.10, base * 0.22, 0, base * 0.12);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        });

        // Plump 3D Glossy Jelly Heart with crisp white die-cut outline
        ctx.save();
        ctx.scale(beat, beat);
        const r = base * 0.40;
        const traceHeart = () => {
            ctx.beginPath();
            ctx.moveTo(0, r * 0.85);
            ctx.bezierCurveTo(-r * 1.42, -r * 0.05, -r * 0.88, -r * 1.24, 0, -r * 0.34);
            ctx.bezierCurveTo(r * 0.88, -r * 1.24, r * 1.42, -r * 0.05, 0, r * 0.85);
            ctx.closePath();
        };

        ctx.save();
        ctx.shadowColor = 'rgba(255, 77, 157, 0.55)';
        ctx.shadowBlur = base * 0.18;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(6, base * 0.10);
        ctx.lineJoin = 'round';
        traceHeart();
        ctx.stroke();
        ctx.restore();

        const hg = ctx.createRadialGradient(-r * 0.32, -r * 0.42, r * 0.08, 0, 0, r * 1.25);
        hg.addColorStop(0, '#FFE4F0');
        hg.addColorStop(0.26, '#FF79B7');
        hg.addColorStop(0.68, '#FF4D9D');
        hg.addColorStop(1, '#BE185D');
        ctx.fillStyle = hg;
        ctx.strokeStyle = '#DB2777';
        ctx.lineWidth = Math.max(2, base * 0.025);
        traceHeart();
        ctx.fill(); ctx.stroke();

        // Glossy curved jelly-drop specular highlight on upper-left lobe
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.42, -r * 0.34, r * 0.22, r * 0.12, -0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-r * 0.20, -r * 0.15, r * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();

        // Floating golden Y2K halo sparkles
        drawGlitterStar(ctx, 0, -base * 0.42, base * 0.13, '#FEF08A', 'rgba(250, 204, 21, 0.95)', 0.4, animPhase);
        drawGlitterStar(ctx, -base * 0.42, base * 0.28, base * 0.10, '#FFFFFF', 'rgba(255, 77, 157, 0.9)', 2.3, animPhase);
        drawGlitterStar(ctx, base * 0.42, base * 0.26, base * 0.10, '#FFDB00', 'rgba(255, 219, 0, 0.9)', 4.1, animPhase);
    } else if (t === 'price_bolt') {
        // Y2K Neon Chrome-Pink/Gold Cyber Lightning Bolt with glossy jelly shine & orbiting sparks!
        const zScale = 1 + Math.sin(animPhase * 6.0) * 0.05;
        const r = base * 0.48;
        ctx.save();
        ctx.scale(zScale, zScale);

        const traceBolt = () => {
            ctx.beginPath();
            ctx.moveTo(r * 0.20, -r * 0.96);
            ctx.lineTo(-r * 0.62, r * 0.06);
            ctx.lineTo(-r * 0.06, r * 0.06);
            ctx.lineTo(-r * 0.24, r * 0.96);
            ctx.lineTo(r * 0.64, -r * 0.10);
            ctx.lineTo(r * 0.08, -r * 0.10);
            ctx.closePath();
        };

        // Neon glow + crisp white die-cut sticker border
        ctx.save();
        ctx.shadowColor = 'rgba(255, 77, 157, 0.65)';
        ctx.shadowBlur = base * 0.18;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(6, base * 0.11);
        ctx.lineJoin = 'round';
        traceBolt();
        ctx.stroke();
        ctx.restore();

        // Electric Y2K Yellow -> Hot Pink -> Violet glossy gradient
        const lg = ctx.createLinearGradient(-r * 0.4, -r, r * 0.5, r);
        lg.addColorStop(0, '#FEF08A');
        lg.addColorStop(0.42, '#FFDB00');
        lg.addColorStop(0.75, '#FF4D9D');
        lg.addColorStop(1, '#9333EA');
        ctx.fillStyle = lg;
        ctx.strokeStyle = '#0058A3';
        ctx.lineWidth = Math.max(2.2, base * 0.028);
        ctx.lineJoin = 'round';
        traceBolt();
        ctx.fill(); ctx.stroke();

        // Glossy white jelly specular highlight streak
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = Math.max(2.5, base * 0.036);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r * 0.04, -r * 0.66);
        ctx.lineTo(-r * 0.34, -r * 0.14);
        ctx.stroke();
        ctx.restore();

        // Orbiting cyan & gold electric sparks!
        drawGlitterStar(ctx, -base * 0.40, -base * 0.28, base * 0.14, '#38BDF8', 'rgba(56, 189, 248, 0.95)', 0.0, animPhase);
        drawGlitterStar(ctx, base * 0.42, base * 0.26, base * 0.13, '#FFDB00', 'rgba(255, 219, 0, 0.95)', 2.1, animPhase);
        drawGlitterStar(ctx, base * 0.36, -base * 0.38, base * 0.09, '#FF4D9D', 'rgba(255, 77, 157, 0.95)', 4.2, animPhase);
    } else if (t === 'cute_crown') {
        // Y2K Juicy Bejeweled Princess Tiara Crown with Glowing Pink Heart Gem & Pearl Tips!
        const bob = Math.sin(animPhase * 3.2) * (base * 0.025);
        const tilt = Math.sin(animPhase * 2.4) * 0.045;
        ctx.save();
        ctx.translate(0, bob);
        ctx.rotate(tilt);

        const w = base * 0.86, h = base * 0.56;
        const traceCrown = () => {
            ctx.beginPath();
            ctx.moveTo(-w * 0.44, h * 0.48);
            ctx.quadraticCurveTo(-w * 0.52, -h * 0.08, -w * 0.46, -h * 0.28);
            ctx.quadraticCurveTo(-w * 0.26, h * 0.10, -w * 0.16, h * 0.04);
            ctx.quadraticCurveTo(-w * 0.04, -h * 0.36, 0, -h * 0.50);
            ctx.quadraticCurveTo(w * 0.04, -h * 0.36, w * 0.16, h * 0.04);
            ctx.quadraticCurveTo(w * 0.26, h * 0.10, w * 0.46, -h * 0.28);
            ctx.quadraticCurveTo(w * 0.52, -h * 0.08, w * 0.44, h * 0.48);
            ctx.quadraticCurveTo(0, h * 0.58, -w * 0.44, h * 0.48);
            ctx.closePath();
        };

        // Crisp white die-cut outline
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(6, base * 0.10);
        ctx.lineJoin = 'round';
        traceCrown();
        ctx.stroke();

        // Rich glossy champagne-to-gold gradient fill
        const cg = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.55);
        cg.addColorStop(0, '#FEF08A');
        cg.addColorStop(0.5, '#FACC15');
        cg.addColorStop(1, '#EAB308');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = Math.max(2, base * 0.025);
        traceCrown();
        ctx.fill(); ctx.stroke();

        // Soft pink velvet base band + gloss
        ctx.fillStyle = '#FF4D9D';
        ctx.beginPath();
        ctx.roundRect(-w * 0.42, h * 0.28, w * 0.84, h * 0.17, h * 0.08);
        ctx.fill();

        // Glossy pearl tips on all 3 crown peaks
        [[-w * 0.46, -h * 0.30, 0.068, '#FFFFFF'], [0, -h * 0.52, 0.085, '#FFF1F2'], [w * 0.46, -h * 0.30, 0.068, '#FFFFFF']].forEach(([px, py, pr, col]) => {
            ctx.fillStyle = col;
            ctx.strokeStyle = '#F472B6';
            ctx.lineWidth = Math.max(1.8, base * 0.02);
            ctx.beginPath(); ctx.arc(px, py, base * pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Glowing center hot-pink heart jewel + side cyan gems!
        const hr = base * 0.11;
        ctx.save();
        ctx.translate(0, h * 0.08);
        ctx.fillStyle = '#FF4D9D';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.8, base * 0.022);
        ctx.beginPath();
        ctx.moveTo(0, hr * 0.8);
        ctx.bezierCurveTo(-hr * 1.4, -hr * 0.1, -hr * 0.8, -hr * 1.2, 0, -hr * 0.35);
        ctx.bezierCurveTo(hr * 0.8, -hr * 1.2, hr * 1.4, -hr * 0.1, 0, hr * 0.8);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        [-w * 0.26, w * 0.26].forEach(gx => {
            ctx.fillStyle = '#38BDF8';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.5, base * 0.018);
            ctx.beginPath(); ctx.arc(gx, h * 0.36, base * 0.048, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();

        drawGlitterStar(ctx, 0, -h * 0.62, base * 0.13, '#FFFFFF', 'rgba(250, 204, 21, 0.95)', 0.5, animPhase);
        drawGlitterStar(ctx, -w * 0.48, -h * 0.44, base * 0.10, '#FF4D9D', 'rgba(255, 77, 157, 0.9)', 2.6, animPhase);
        drawGlitterStar(ctx, w * 0.50, -h * 0.42, base * 0.10, '#38BDF8', 'rgba(56, 189, 248, 0.9)', 4.3, animPhase);
    } else if (t === 'washi_tape') {
        // Torn-Edge Hand-Lettered Y2K Pastel Gingham Washi Tape ("♥ Shaku Cam ♥") with animated shimmer!
        const w = base * 1.06, h = base * 0.34;
        ctx.save();
        ctx.rotate(-0.07);

        // Zigzag torn-edge masking tape path
        const traceTornTape = () => {
            const teeth = 5;
            ctx.beginPath();
            ctx.moveTo(-w / 2, -h / 2);
            ctx.lineTo(w / 2, -h / 2);
            for (let i = 1; i <= teeth; i++) {
                const ty = -h / 2 + (h * i) / teeth;
                ctx.lineTo(w / 2 + (i % 2 === 1 ? base * 0.04 : -base * 0.03), ty);
            }
            ctx.lineTo(-w / 2, h / 2);
            for (let i = teeth - 1; i >= 0; i--) {
                const ty = -h / 2 + (h * i) / teeth;
                ctx.lineTo(-w / 2 + (i % 2 === 1 ? -base * 0.04 : base * 0.03), ty);
            }
            ctx.closePath();
        };

        ctx.save();
        ctx.shadowColor = 'rgba(0, 88, 163, 0.18)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        const tg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        tg.addColorStop(0, 'rgba(255, 224, 102, 0.92)');
        tg.addColorStop(0.5, 'rgba(255, 243, 176, 0.94)');
        tg.addColorStop(1, 'rgba(255, 209, 232, 0.92)');
        ctx.fillStyle = tg;
        traceTornTape();
        ctx.fill();
        ctx.restore();

        // Diagonal pastel candy stripes + shimmer sweep clipped inside tape
        ctx.save();
        traceTornTape();
        ctx.clip();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = base * 0.055;
        for (let sx = -w; sx < w; sx += base * 0.18) {
            ctx.beginPath(); ctx.moveTo(sx, -h); ctx.lineTo(sx + h, h); ctx.stroke();
        }
        const shimmerX = (((animPhase * 0.7) % 1.8) - 0.9) * w;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.fillRect(shimmerX, -h, base * 0.14, h * 2);
        ctx.restore();

        ctx.strokeStyle = 'rgba(0, 88, 163, 0.32)';
        ctx.lineWidth = Math.max(1.5, base * 0.018);
        traceTornTape();
        ctx.stroke();

        // Hand-lettered script text + cute pink heart accents
        ctx.fillStyle = '#0058A3';
        ctx.font = `italic 700 ${Math.round(base * 0.155)}px "Berkshire Swash", Georgia, "Noto Sans TC", serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♥ Shaku Cam ♥', 0, base * 0.055);
        ctx.restore();

        drawGlitterStar(ctx, -w * 0.48, -h * 0.62, base * 0.10, '#FF4D9D', 'rgba(255, 77, 157, 0.9)', 0.6, animPhase);
        drawGlitterStar(ctx, w * 0.48, h * 0.55, base * 0.10, '#0058A3', 'rgba(56, 189, 248, 0.9)', 3.1, animPhase);
    } else { // sparkles — Crisp Y2K Chrome-Outlined Holographic Starburst Cluster (pops on ANY background!)
        // Delicate tilted Y2K cyber-orbit halo ring
        ctx.save();
        ctx.rotate(-0.35 + Math.sin(animPhase * 2.2) * 0.08);
        ctx.strokeStyle = 'rgba(255, 77, 157, 0.55)';
        ctx.lineWidth = Math.max(2, base * 0.025);
        ctx.beginPath();
        ctx.ellipse(0, 0, base * 0.44, base * 0.17, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const drawY2KChromeStar = (sx, sy, sr, strokeCol, glowCol, ph) => {
            const p = 0.72 + 0.28 * Math.sin(animPhase * 5.0 + ph);
            const rr = sr * p;
            ctx.save();
            ctx.translate(sx, sy);
            const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 1.6);
            rg.addColorStop(0, glowCol);
            rg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = rg;
            ctx.beginPath(); ctx.arc(0, 0, rr * 1.6, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = Math.max(2.4, base * 0.032);
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(0, -rr);
            ctx.quadraticCurveTo(0, 0, rr * 0.78, 0);
            ctx.quadraticCurveTo(0, 0, 0, rr);
            ctx.quadraticCurveTo(0, 0, -rr * 0.78, 0);
            ctx.quadraticCurveTo(0, 0, 0, -rr);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();
        };

        drawY2KChromeStar(-base * 0.16, -base * 0.10, base * 0.30, '#FF4D9D', 'rgba(255, 77, 157, 0.65)', 0.0);
        drawY2KChromeStar(base * 0.24, -base * 0.20, base * 0.20, '#38BDF8', 'rgba(56, 189, 248, 0.70)', 1.9);
        drawY2KChromeStar(base * 0.16, base * 0.22, base * 0.24, '#EAB308', 'rgba(250, 204, 21, 0.75)', 3.7);
        drawGlitterStar(ctx, -base * 0.36, base * 0.24, base * 0.10, '#FFDB00', 'rgba(255, 219, 0, 0.9)', 5.1, animPhase);
    }

    if (isSelected) {
        const box = base * 0.78;
        ctx.strokeStyle = '#FF5A5F'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.strokeRect(-box, -box, box * 2, box * 2);
        ctx.setLineDash([]);
    }
    ctx.restore();
}

function syncStickerCategoryUI() {
    ['all', 'xmas', 'shark', 'y2k'].forEach(cat => {
        const btn = document.getElementById(`stickerCatBtn-${cat}`);
        if (!btn) return;
        const active = activeStickerCategory === cat;
        btn.className = active
            ? 'shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black bg-ikeaBlue text-ikeaYellow shadow-sm transition-all'
            : 'shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black bg-white/80 text-ikeaBlue/80 border border-ikeaBlue/15 hover:bg-white transition-all';
    });
}

function setStickerCategory(cat) {
    activeStickerCategory = cat || 'all';
    syncStickerCategoryUI();
    renderStickerPicker();
}

function pushStickerUndo() {
    stickerUndoStack.push(editorStickers.map(s => ({ ...s })));
    if (stickerUndoStack.length > 20) stickerUndoStack.shift();
    updateStickerUndoUI();
}

function updateStickerUndoUI() {
    const btn = document.getElementById('btnUndoEditorSticker');
    if (!btn) return;
    const onStickerTab = typeof activeEditorTab === 'undefined' || activeEditorTab === 'sticker';
    btn.classList.toggle('hidden', !onStickerTab || stickerUndoStack.length === 0);
}

function undoEditorSticker() {
    if (!stickerUndoStack.length) return;
    editorStickers = stickerUndoStack.pop();
    if (selectedStickerId && !editorStickers.some(s => s.id === selectedStickerId)) {
        selectedStickerId = null;
        const ctrl = document.getElementById('selectedStickerControls');
        if (ctrl) ctrl.classList.add('hidden');
    }
    updateStickerUndoUI();
    if (typeof triggerHaptic === 'function') triggerHaptic(8);
    renderEditorCanvas(true);
    if (typeof showToast === 'function' && typeof t === 'function') showToast(t('toastUndone'), '↩️');
}

function renderStickerPicker() {
    const el = document.getElementById('stickerPickerGrid');
    if (!el) return;
    syncStickerCategoryUI();
    const list = activeStickerCategory === 'all'
        ? STICKER_CATALOG
        : STICKER_CATALOG.filter(s => s.cat === activeStickerCategory);
    el.innerHTML = list.map(s => {
        const sname = getStickerName(s);
        const isAnim = Boolean(s.animated);
        return `
            <button onclick="addSticker('${s.id}')" title="${sname}" class="relative p-1.5 rounded-2xl ${
                isAnim
                    ? 'bg-gradient-to-b from-amber-50/90 via-rose-50/70 to-sky-50/80 border border-amber-300/60 shadow-sm'
                    : 'bg-sky-100/55 border border-ikeaBlue/10 shadow-sm'
            } hover:bg-white/95 flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform">
                ${isAnim ? '<span class="absolute top-1 right-1 text-[9px] leading-none xmas-sparkle-badge">✨</span>' : ''}
                <img src="${getStickerPreviewDataURL(s.id)}" alt="${sname}" class="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_2px_4px_rgba(0,88,163,0.22)] pointer-events-none ${isAnim ? 'xmas-sticker-float' : ''}">
                <span class="text-[10px] font-black text-ikeaBlue/90 truncate w-full text-center leading-tight">${sname}</span>
            </button>
        `;
    }).join('');
}

function addSticker(type) {
    pushStickerUndo();
    const id = 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    // Drop sticker right into the currently visible vertical center of the preview
    let spawnY = 0.45;
    const dock = document.getElementById('editorBottomDock');
    const canvas = document.getElementById('editorCanvas');
    if (canvas) {
        const cRect = canvas.getBoundingClientRect();
        const dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight;
        const headerBottom = 56;
        if (cRect.height > 0) {
            const visibleMidY = (headerBottom + dockTop) / 2;
            const relY = (visibleMidY - cRect.top) / cRect.height;
            spawnY = Math.max(0.08, Math.min(0.92, relY + (Math.random() - 0.5) * 0.06));
        }
    }
    editorStickers.push({
        id,
        type,
        x: 0.38 + Math.random() * 0.24,
        y: spawnY,
        scale: 1.0,
        rot: (Math.random() - 0.5) * 14
    });
    selectedStickerId = id;
    document.getElementById('selectedStickerControls').classList.remove('hidden');
    if (typeof triggerHaptic === 'function') triggerHaptic(8);
    renderEditorCanvas(true);
}

function duplicateSelectedSticker() {
    const st = editorStickers.find(s => s.id === selectedStickerId);
    if (!st) return;
    pushStickerUndo();
    const id = 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const clone = {
        ...st,
        id,
        x: Math.min(0.92, st.x + 0.045),
        y: Math.min(0.92, st.y + 0.035)
    };
    editorStickers.push(clone);
    selectedStickerId = id;
    if (typeof triggerHaptic === 'function') triggerHaptic(8);
    renderEditorCanvas(true);
    if (typeof showToast === 'function' && typeof t === 'function') showToast(t('toastDuplicated'), '⧉');
}

function bringSelectedStickerToFront() {
    const idx = editorStickers.findIndex(s => s.id === selectedStickerId);
    if (idx < 0 || idx === editorStickers.length - 1) return;
    pushStickerUndo();
    const [st] = editorStickers.splice(idx, 1);
    editorStickers.push(st);
    if (typeof triggerHaptic === 'function') triggerHaptic(8);
    renderEditorCanvas(true);
}

function modifySelectedSticker(prop, delta) {
    const st = editorStickers.find(s => s.id === selectedStickerId);
    if (!st) return;
    if (prop === 'scale') st.scale = Math.max(0.4, Math.min(2.4, st.scale + delta));
    if (prop === 'rot') st.rot += delta;
    renderEditorCanvas(true);
}

function deleteSelectedSticker() {
    if (!selectedStickerId) return;
    pushStickerUndo();
    editorStickers = editorStickers.filter(s => s.id !== selectedStickerId);
    selectedStickerId = null;
    document.getElementById('selectedStickerControls').classList.add('hidden');
    if (typeof triggerHaptic === 'function') triggerHaptic(8);
    renderEditorCanvas(true);
}

function clearAllStickers() {
    if (!editorStickers.length) return;
    pushStickerUndo();
    editorStickers = [];
    selectedStickerId = null;
    document.getElementById('selectedStickerControls').classList.add('hidden');
    renderEditorCanvas(true);
}

function deselectEditorSticker() {
    if (!selectedStickerId) return;
    selectedStickerId = null;
    document.getElementById('selectedStickerControls').classList.add('hidden');
    renderEditorCanvas(true);
}

function setupCanvasStickerDragging(canvas, getList, setList, getSelectedId, setSelectedId, onSelectChange, onMissTap, restoreTouchAction = '', fallbackPinch = null) {
    let dragging = false;
    let dragOff = { x: 0, y: 0 };
    let pinchState = null;
    let fallbackPinchState = null;

    const getPos = e => {
        const rect = canvas.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            nx: (cx - rect.left) / rect.width,
            ny: (cy - rect.top) / rect.height,
            rect
        };
    };

    const getTouchMetrics = touches => {
        const dx = touches[1].clientX - touches[0].clientX;
        const dy = touches[1].clientY - touches[0].clientY;
        return {
            dist: Math.hypot(dx, dy),
            angle: Math.atan2(dy, dx)
        };
    };

    const onDown = e => {
        // Two-finger pinch-to-zoom & rotate on selected sticker (or AR headgear fallback resize)
        if (e.touches && e.touches.length === 2) {
            const selId = getSelectedId();
            const st = selId ? getList().find(s => s.id === selId) : null;
            if (st) {
                e.preventDefault();
                if (restoreTouchAction) canvas.style.touchAction = 'none';
                dragging = false;
                const m = getTouchMetrics(e.touches);
                pinchState = { dist0: m.dist || 1, angle0: m.angle, scale0: st.scale, rot0: st.rot };
                return;
            }
            if (fallbackPinch && fallbackPinch.isActive && fallbackPinch.isActive()) {
                e.preventDefault();
                dragging = false;
                const m = getTouchMetrics(e.touches);
                fallbackPinchState = { dist0: m.dist || 1, val0: fallbackPinch.getStartValue() };
                return;
            }
        }

        const hadSelection = Boolean(getSelectedId());
        const { nx, ny, rect } = getPos(e);
        const minDim = Math.min(rect.width, rect.height);
        const list = getList();
        let hit = null;
        for (let i = list.length - 1; i >= 0; i--) {
            const st = list[i];
            const distPx = Math.hypot((nx - st.x) * rect.width, (ny - st.y) * rect.height);
            if (distPx < minDim * 0.14 * st.scale) { hit = st; break; }
        }
        if (hit) {
            e.preventDefault();
            if (restoreTouchAction) canvas.style.touchAction = 'none';
            setSelectedId(hit.id);
            dragging = true;
            dragOff = { x: nx - hit.x, y: ny - hit.y };
            setList(list.filter(s => s.id !== hit.id).concat(hit));
            onSelectChange();
        } else {
            if (restoreTouchAction) canvas.style.touchAction = restoreTouchAction;
            setSelectedId(null);
            if (onMissTap) onMissTap();
            if (hadSelection) onSelectChange();
        }
    };

    const onMove = e => {
        if (fallbackPinchState && e.touches && e.touches.length === 2) {
            e.preventDefault();
            const m = getTouchMetrics(e.touches);
            if (fallbackPinch && fallbackPinch.onMove) {
                fallbackPinch.onMove(fallbackPinchState.val0 * (m.dist / fallbackPinchState.dist0));
            }
            return;
        }

        const selId = getSelectedId();
        if (!selId) return;

        if (pinchState && e.touches && e.touches.length === 2) {
            e.preventDefault();
            const st = getList().find(s => s.id === selId);
            if (st) {
                const m = getTouchMetrics(e.touches);
                st.scale = Math.max(0.4, Math.min(2.4, pinchState.scale0 * (m.dist / pinchState.dist0)));
                st.rot = pinchState.rot0 + ((m.angle - pinchState.angle0) * 180) / Math.PI;
                onSelectChange();
            }
            return;
        }

        if (!dragging) return;
        e.preventDefault();
        const { nx, ny } = getPos(e);
        const st = getList().find(s => s.id === selId);
        if (st) {
            st.x = Math.max(0.05, Math.min(0.95, nx - dragOff.x));
            st.y = Math.max(0.05, Math.min(0.95, ny - dragOff.y));
            onSelectChange();
        }
    };

    const onUp = e => {
        if (!e.touches || e.touches.length < 2) {
            if (fallbackPinchState && fallbackPinch && fallbackPinch.onEnd) {
                fallbackPinch.onEnd();
            }
            pinchState = null;
            fallbackPinchState = null;
        }
        if (!e.touches || e.touches.length === 0) {
            dragging = false;
            if (restoreTouchAction) canvas.style.touchAction = restoreTouchAction;
        }
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    window.addEventListener('touchcancel', onUp);
}

function setupEditorCanvasDragging() {
    setupCanvasStickerDragging(
        document.getElementById('editorCanvas'),
        () => editorStickers,
        next => { editorStickers = next; },
        () => selectedStickerId,
        id => { selectedStickerId = id; },
        () => {
            document.getElementById('selectedStickerControls').classList.toggle('hidden', !selectedStickerId);
            renderEditorCanvas(true);
        },
        null,
        'pan-y'
    );
}

function setupCameraCanvasStickerDragging() {
    setupCanvasStickerDragging(
        document.getElementById('cameraCanvas'),
        () => liveStickers,
        next => { liveStickers = next; },
        () => selectedLiveStickerId,
        id => { selectedLiveStickerId = id; },
        updateLiveStickerControlsUI,
        () => { if (activeDrawerTab) closeDrawer(); },
        '',
        {
            isActive: () => sharkHeadgearEnabled,
            getStartValue: () => headgearScale,
            onMove: next => setHeadgearScaleValue(next),
            onEnd: () => showToast(t('toastPinchScale', { pct: Math.round(headgearScale * 100) }), '🦈')
        }
    );
}
