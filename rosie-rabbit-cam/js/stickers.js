// ==========================================
// LIVE & EDITOR ROSIE RABBIT STICKERS (34 VECTOR STICKERS, 25+ ANIMATED!)
// Featuring Rosie's Oat-Beige Plush Fur, Floppy Rounded Ears, Rosy Pink Nose,
// Rosy Pink Paw Pads & Signature Plush 5-Point Star Tail!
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
        'washi_tape', 'rosie_stamp', 'heart_rosie', 'santa_rosie', 'reindeer_rosie',
        'xmas_tree', 'snow_sparkle', 'snowman_rosie', 'gingerbread_rosie', 'stocking_rosie',
        'wreath_rosie', 'snowglobe_rosie', 'bauble_rosie', 'xmas_ho_rosie', 'cocoa_rosie',
        'rosie_cake', 'price_bolt', 'cute_crown', 'sparkles', 'pink_heart',
        'rosie_peace', 'rosie_camera', 'rosie_shy', 'rosie_starry', 'rosie_kiss',
        'rosie_love', 'rosie_party', 'rosie_coffee', 'rosie_sleepy', 'rosie_shock',
        'rosie_sit', 'rosie_star_tail'
    ];
    const scale = wideTypes.includes(type) ? 2.95 : 3.55;
    drawStickerVector(ctx, { type, x: 0.5, y: 0.5, scale, rot: 0 }, size, size, false, 0.72);
    const url = c.toDataURL('image/png');
    stickerPreviewCache[type] = url;
    return url;
}

function isAnimatedStickerType(type) {
    return [
        'santa_rosie', 'reindeer_rosie', 'xmas_tree', 'snow_sparkle', 'sparkles',
        'snowman_rosie', 'wreath_rosie', 'snowglobe_rosie', 'bauble_rosie', 'xmas_ho_rosie',
        'rosie_stamp', 'price_bolt', 'cute_crown', 'washi_tape', 'rosie_cake', 'pink_heart',
        'rosie_peace', 'rosie_camera', 'rosie_shy', 'rosie_starry', 'rosie_kiss',
        'rosie_love', 'rosie_party', 'rosie_coffee', 'rosie_sleepy', 'rosie_shock',
        'rosie_sit', 'rosie_star_tail'
    ].includes(type);
}

function drawGlitterStar(ctx, x, y, r, fill, glowColor, phaseOffset = 0, animPhase = 0.72) {
    const pulse = 0.68 + 0.32 * Math.sin(animPhase * 4.8 + phaseOffset);
    const rr = r * (0.78 + 0.34 * pulse);
    ctx.save();
    ctx.translate(x, y);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 1.9);
    rg.addColorStop(0, glowColor);
    rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = 0.45 + 0.50 * pulse;
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, rr * 1.9, 0, Math.PI * 2); ctx.fill();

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

function drawPlushStarTailShape(ctx, cx, cy, r, fill = '#DFCCB7', stroke = '#6B5344', lw = 2.6) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.48;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    if (stroke && lw > 0) ctx.stroke();
    ctx.restore();
}

function drawSnowflakeCrystal(ctx, x, y, r, color = '#FFFFFF', outline = '#F472B6', lineW = 2.2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const drawBranches = () => {
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const cos = Math.cos(a), sin = Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(cos * r, sin * r);
            const bx = cos * r * 0.62, by = sin * r * 0.62, cLen = r * 0.30;
            ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.85) * cLen, by + Math.sin(a + 0.85) * cLen);
            ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.85) * cLen, by + Math.sin(a - 0.85) * cLen);
            ctx.stroke();
        }
    };
    if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = lineW + 2.4; drawBranches(); }
    ctx.strokeStyle = color; ctx.lineWidth = lineW; drawBranches();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(0, 0, Math.max(1.8, r * 0.14), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function drawMiniHeartShape(ctx, cx, cy, r, fill, stroke = '#FFFFFF', lw = 2.4) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.78);
    ctx.bezierCurveTo(-r * 1.35, -r * 0.08, -r * 0.82, -r * 1.15, 0, -r * 0.34);
    ctx.bezierCurveTo(r * 0.82, -r * 1.15, r * 1.35, -r * 0.08, 0, r * 0.78);
    ctx.closePath();
    ctx.fill();
    if (stroke && lw > 0) ctx.stroke();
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
    if (ctrl) ctrl.classList.toggle('hidden', !selectedLiveStickerId);
    const clearBtn = document.getElementById('btnClearLiveStickers');
    if (clearBtn) clearBtn.classList.toggle('hidden', liveStickers.length === 0);
}

function addLiveSticker(type) {
    const id = 'lst_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const yBase = appMode === 'fourcut' ? 0.44 : 0.32;
    const ySpan = appMode === 'fourcut' ? 0.12 : 0.25;
    liveStickers.push({ id, type, x: 0.35 + Math.random() * 0.3, y: yBase + Math.random() * ySpan, scale: 1.0, rot: (Math.random() - 0.5) * 14 });
    selectedLiveStickerId = id;
    updateLiveStickerControlsUI();
    const item = STICKER_CATALOG.find(s => s.id === type);
    showToast(`已加入貼紙：${item ? item.emoji + ' ' + getStickerName(item) : ''}（可拖曳移位）`, '✨');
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

// ==========================================
// PURE CANVAS ROSIE RABBIT CHARACTER RENDERER
// ==========================================
function drawDieCutRosieBody(ctx, cx, cy, size, opts = {}) {
    const {
        armMode = 'normal',
        eyeMode = 'normal',
        mouthMode = 'smile',
        blushColor = 'rgba(255, 130, 175, 0.70)',
        furHi = '#F3E8DC',
        furMid = '#DFCCB7',
        furLo = '#C1A990',
        sitMode = false,
        animPhase = 0.72
    } = opts;

    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceOuter = () => {
        // Short rounded floppy ears
        ctx.save(); ctx.translate(-26, -64); ctx.rotate(-0.34);
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(26, -64); ctx.rotate(0.34);
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        // Big round head + chubby torso
        ctx.beginPath(); ctx.ellipse(0, -14, 52, 46, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 38, 38, 36, 0, 0, Math.PI * 2); ctx.stroke();
    };

    // White vinyl die-cut sticker halo
    ctx.save();
    ctx.shadowColor = 'rgba(74, 20, 44, 0.18)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    traceOuter();
    ctx.restore();

    const fg = ctx.createRadialGradient(-16, -26, 6, 0, 10, 76);
    fg.addColorStop(0, furHi);
    fg.addColorStop(0.62, furMid);
    fg.addColorStop(1, furLo);

    // Subtle peeking star tail on right hip
    drawPlushStarTailShape(ctx, 44, 48, 17, furMid, '#6B5344', 2.8);

    // Floppy Rounded Bunny Ears
    ctx.fillStyle = fg; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = 3.2;
    ctx.save(); ctx.translate(-26, -64); ctx.rotate(-0.34);
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#A68B73'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(2, 2, 7, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
    ctx.restore();

    ctx.save(); ctx.translate(26, -64); ctx.rotate(0.34);
    ctx.fillStyle = fg; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#A68B73'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-2, 2, 7, Math.PI * 1.2, Math.PI * 1.9); ctx.stroke();
    ctx.restore();

    // Chubby Torso
    ctx.fillStyle = fg; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 38, 38, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Arms according to pose
    const armBob = Math.sin(animPhase * 6.0) * 4;
    if (armMode === 'up') {
        ctx.save(); ctx.translate(-42, 16 + armBob * 0.5); ctx.rotate(-0.95);
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(42, 16 - armBob * 0.5); ctx.rotate(0.95);
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (armMode === 'cheek') {
        ctx.save(); ctx.translate(-34, 10); ctx.rotate(0.65);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(34, 10); ctx.rotate(-0.65);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (armMode === 'shock') {
        ctx.save(); ctx.translate(-40, 2); ctx.rotate(1.1);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(40, 2); ctx.rotate(-1.1);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (armMode === 'kiss') {
        ctx.save(); ctx.translate(-44, 34); ctx.rotate(-0.45);
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(38, 12 + armBob * 0.4); ctx.rotate(-0.45);
        ctx.beginPath(); ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (armMode === 'hug') {
        ctx.save(); ctx.translate(-30, 38); ctx.rotate(0.38);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(30, 38); ctx.rotate(-0.38);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else {
        ctx.save(); ctx.translate(-44, 32); ctx.rotate(-0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(44, 32); ctx.rotate(0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }

    // Sitting Rosy Pink Paw Pads (if sitMode!)
    if (sitMode) {
        const wiggle = Math.sin(animPhase * 5.2) * 3;
        [-22, 22].forEach((fx, i) => {
            ctx.save();
            ctx.translate(fx, 62 + (i === 0 ? wiggle : -wiggle));
            ctx.fillStyle = fg; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, 0, 16, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#EC7296';
            ctx.beginPath(); ctx.ellipse(0, 4, 10, 11.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });
    }

    // Round Plush Head
    ctx.fillStyle = fg; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, -14, 52, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Rosy Blush Cheeks
    ctx.fillStyle = blushColor;
    ctx.beginPath(); ctx.ellipse(-30, -4, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(30, -4, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();

    // Expressive Eyes
    if (eyeMode === 'wink') {
        ctx.fillStyle = '#231B17';
        ctx.beginPath(); ctx.arc(-16, -24, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-17.6, -25.8, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.moveTo(10, -29); ctx.lineTo(22, -24); ctx.lineTo(10, -19); ctx.stroke();
    } else if (eyeMode === 'happy') {
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.arc(-16, -20, 7.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(16, -20, 7.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (eyeMode === 'starry') {
        const sp = 1 + 0.14 * Math.sin(animPhase * 6.5);
        [-16, 16].forEach((ex, i) => {
            ctx.save(); ctx.translate(ex, -24); ctx.scale(sp, sp);
            ctx.rotate(Math.sin(animPhase * 3.5 + i) * 0.15);
            ctx.fillStyle = '#231B17'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FFE066';
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.quadraticCurveTo(0, 0, 8.5, 0);
            ctx.quadraticCurveTo(0, 0, 0, 10); ctx.quadraticCurveTo(0, 0, -8.5, 0);
            ctx.closePath(); ctx.fill();
            ctx.restore();
        });
    } else if (eyeMode === 'heart') {
        const hp = 1 + 0.15 * Math.sin(animPhase * 7.2);
        [-16, 16].forEach(ex => {
            ctx.save(); ctx.translate(ex, -23); ctx.scale(hp, hp);
            drawMiniHeartShape(ctx, 0, 0, 10, '#FF3B7F', '#FFFFFF', 1.8);
            ctx.restore();
        });
    } else if (eyeMode === 'sleepy') {
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.arc(-16, -25, 7, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
        ctx.beginPath(); ctx.arc(16, -25, 7, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
    } else if (eyeMode === 'shock') {
        [-16, 16].forEach(ex => {
            ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#231B17'; ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.arc(ex, -24, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#231B17';
            ctx.beginPath(); ctx.arc(ex, -24, 3.6, 0, Math.PI * 2); ctx.fill();
        });
    } else if (eyeMode === 'cool') {
        ctx.fillStyle = '#1E1B24'; ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-38, -34, 32, 19, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(6, -34, 32, 19, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, -25); ctx.lineTo(6, -25); ctx.stroke();
    } else if (eyeMode === 'chill') {
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(-16, -22, 6.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(16, -22, 6.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2.6;
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.arc(-17, -23, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(17, -23, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4, -23); ctx.lineTo(4, -23); ctx.stroke();
    } else {
        ctx.fillStyle = '#231B17';
        ctx.beginPath(); ctx.arc(-16, -24, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(16, -24, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-17.5, -25.6, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14.5, -25.6, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    // SIGNATURE PLUMP ROSY-PINK BUTTON NOSE!
    const ng = ctx.createRadialGradient(-3, -12, 1.5, 0, -9, 13);
    ng.addColorStop(0, '#FFB3C9');
    ng.addColorStop(0.55, '#F07A9E');
    ng.addColorStop(1, '#D45379');
    ctx.fillStyle = ng; ctx.strokeStyle = '#B84B6E'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, -9, 12.5, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath(); ctx.ellipse(-4, -12.5, 3.6, 2, -0.3, 0, Math.PI * 2); ctx.fill();

    // Expressive Mouth directly beneath pink nose
    if (mouthMode === 'shy') {
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-5.5, 6, 5.5, 0, Math.PI); ctx.arc(5.5, 6, 5.5, 0, Math.PI); ctx.stroke();
    } else if (mouthMode === 'kiss') {
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.arc(0, 4, 4.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.arc(0, 12, 4.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    } else if (mouthMode === 'o') {
        ctx.fillStyle = '#FF6B8B'; ctx.strokeStyle = '#231B17'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(0, 11, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mouthMode === 'big') {
        ctx.fillStyle = '#FF7597'; ctx.strokeStyle = '#231B17'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 5, 14, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
        ctx.strokeStyle = '#231B17'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-15, 5); ctx.quadraticCurveTo(0, 18, 15, 5); ctx.stroke();
    }
    ctx.restore();
}

function drawPureCanvasRosie(ctx, cx, cy, size, variant = 'normal') {
    drawDieCutRosieBody(ctx, cx, cy, size * 0.92, {
        eyeMode: variant === 'cool' ? 'cool' : 'normal',
        mouthMode: 'smile',
        sitMode: variant === 'sit'
    });
}

function drawStickerVector(ctx, sticker, canvasW, canvasH, isSelected, animPhase = 0.72) {
    const px = sticker.x * canvasW;
    const py = sticker.y * canvasH;
    const base = Math.min(canvasW, canvasH) * 0.18 * sticker.scale;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((sticker.rot * Math.PI) / 180);

    const t = sticker.type;
    if (t === 'peek_rosie') {
        drawPureCanvasRosie(ctx, 0, base * 0.04, base * 0.62, 'normal');
    } else if (t === 'cool_rosie') {
        drawPureCanvasRosie(ctx, 0, base * 0.04, base * 0.62, 'cool');
    } else if (t === 'heart_rosie') {
        drawDieCutRosieBody(ctx, 0, base * 0.06, base * 0.56, { armMode: 'hug', eyeMode: 'normal', mouthMode: 'smile', animPhase });
        drawMiniHeartShape(ctx, base * 0.34, -base * 0.34, base * 0.22, '#FF5A79', '#FFFFFF', 3);
    } else if (t === 'rosie_peace') {
        const sway = Math.sin(animPhase * 4.2) * 0.08;
        const hop = Math.abs(Math.sin(animPhase * 4.2)) * (-base * 0.045);
        ctx.save();
        ctx.translate(0, hop); ctx.rotate(sway);
        drawDieCutRosieBody(ctx, 0, base * 0.08, base * 0.56, { armMode: 'up', eyeMode: 'wink', mouthMode: 'big', animPhase });
        const drawV = (vx, vy, tilt, bg) => {
            ctx.save(); ctx.translate(vx, vy); ctx.rotate(tilt);
            ctx.fillStyle = bg; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.5, base * 0.032);
            ctx.beginPath(); ctx.arc(0, 0, base * 0.145, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#5C4033'; ctx.font = `900 ${Math.round(base * 0.18)}px Inter, sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('V', 0, base * 0.01);
            ctx.restore();
        };
        drawV(-base * 0.42, -base * 0.22 + Math.sin(animPhase * 6) * base * 0.03, -0.22, '#FFE066');
        drawV(base * 0.42, -base * 0.22 - Math.sin(animPhase * 6) * base * 0.03, 0.22, '#FFB3D4');
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.46, -base * 0.42, base * 0.12, '#FF4D9D', 'rgba(255,77,157,0.85)', 0.4, animPhase);
        drawGlitterStar(ctx, base * 0.46, base * 0.24, base * 0.11, '#FFE066', 'rgba(255,224,102,0.9)', 2.4, animPhase);
    } else if (t === 'rosie_camera') {
        const flashPulse = Math.pow(0.5 + 0.5 * Math.sin(animPhase * 4.8), 3);
        ctx.save();
        ctx.translate(0, flashPulse * base * 0.028);
        drawDieCutRosieBody(ctx, 0, base * 0.04, base * 0.54, { armMode: 'hug', eyeMode: 'wink', mouthMode: 'smile', animPhase });
        ctx.save();
        ctx.translate(0, base * 0.24);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.roundRect(-base * 0.30, -base * 0.18, base * 0.60, base * 0.36, base * 0.09); ctx.fill();
        ctx.fillStyle = '#E85A93'; ctx.strokeStyle = '#B8336A'; ctx.lineWidth = Math.max(2, base * 0.022);
        ctx.beginPath(); ctx.roundRect(-base * 0.26, -base * 0.14, base * 0.52, base * 0.28, base * 0.06); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF0A6';
        ctx.fillRect(-base * 0.26, -base * 0.03, base * 0.52, base * 0.06);
        ctx.fillStyle = '#231B17'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.2, base * 0.026);
        ctx.beginPath(); ctx.arc(0, 0, base * 0.105, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFB3D4';
        ctx.beginPath(); ctx.arc(-base * 0.03, -base * 0.03, base * 0.034, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.restore();
        drawGlitterStar(ctx, base * 0.22, base * 0.09, base * (0.14 + 0.13 * flashPulse), '#FFFFFF', 'rgba(255,240,166,0.98)', 0, animPhase);
    } else if (t === 'rosie_shy') {
        const rock = Math.sin(animPhase * 3.0) * 0.075;
        const blushA = 0.60 + 0.32 * Math.sin(animPhase * 4.5);
        ctx.save(); ctx.rotate(rock);
        drawDieCutRosieBody(ctx, 0, base * 0.08, base * 0.56, { armMode: 'cheek', eyeMode: 'happy', mouthMode: 'shy', blushColor: `rgba(255,105,165,${blushA.toFixed(2)})`, animPhase });
        ctx.restore();
        const floatY = Math.sin(animPhase * 4.2) * base * 0.04;
        drawMiniHeartShape(ctx, base * 0.36, -base * 0.34 + floatY, base * 0.13, '#FF69B4', '#FFFFFF', Math.max(2, base * 0.026));
        drawMiniHeartShape(ctx, -base * 0.38, -base * 0.26 - floatY * 0.8, base * 0.09, '#FFB3D9', '#FFFFFF', Math.max(1.8, base * 0.022));
    } else if (t === 'rosie_starry') {
        const bounce = Math.abs(Math.sin(animPhase * 5.2)) * (-base * 0.055);
        ctx.save(); ctx.translate(0, bounce);
        drawDieCutRosieBody(ctx, 0, base * 0.08, base * 0.56, { armMode: 'up', eyeMode: 'starry', mouthMode: 'big', animPhase });
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.46, -base * 0.32, base * 0.15, '#FFE066', 'rgba(255,224,102,0.95)', 0.0, animPhase);
        drawGlitterStar(ctx, base * 0.46, -base * 0.30, base * 0.14, '#FFFFFF', 'rgba(255,179,212,0.92)', 1.7, animPhase);
    } else if (t === 'rosie_kiss') {
        ctx.save(); ctx.rotate(Math.sin(animPhase * 3.2) * 0.05);
        drawDieCutRosieBody(ctx, -base * 0.06, base * 0.08, base * 0.54, { armMode: 'kiss', eyeMode: 'wink', mouthMode: 'kiss', animPhase });
        ctx.restore();
        const drift = (animPhase * 0.65) % 1;
        ctx.save(); ctx.globalAlpha = Math.sin(drift * Math.PI);
        drawMiniHeartShape(ctx, base * (0.26 + drift * 0.24), -base * (0.06 + drift * 0.26), base * (0.09 + Math.sin(drift * Math.PI) * 0.09), '#FF3B7F', '#FFFFFF', Math.max(2, base * 0.026));
        ctx.restore();
        drawMiniHeartShape(ctx, base * 0.34, -base * 0.18 + Math.sin(animPhase * 5) * base * 0.03, base * 0.13, '#FF4D9D', '#FFFFFF', Math.max(2, base * 0.026));
    } else if (t === 'rosie_love') {
        const pulse = 1 + 0.06 * Math.sin(animPhase * 6.5);
        ctx.save(); ctx.scale(pulse, 2 - pulse);
        drawDieCutRosieBody(ctx, 0, base * 0.04, base * 0.56, { armMode: 'hug', eyeMode: 'heart', mouthMode: 'big', animPhase });
        drawMiniHeartShape(ctx, 0, base * 0.26, base * 0.20, '#FF3B7F', '#FFFFFF', Math.max(2.6, base * 0.034));
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.44, -base * 0.34, base * 0.12, '#FF85C0', 'rgba(255,77,157,0.9)', 0.6, animPhase);
    } else if (t === 'rosie_party') {
        const hop = Math.abs(Math.sin(animPhase * 5.6)) * (-base * 0.06);
        ctx.save(); ctx.translate(0, hop); ctx.rotate(Math.sin(animPhase * 5.6) * 0.07);
        drawDieCutRosieBody(ctx, 0, base * 0.14, base * 0.52, { armMode: 'up', eyeMode: 'happy', mouthMode: 'big', animPhase });
        ctx.save(); ctx.translate(0, -base * 0.26); ctx.rotate(-0.10);
        ctx.fillStyle = '#FF4D9D'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.5, base * 0.03);
        ctx.beginPath(); ctx.moveTo(-base * 0.20, 0); ctx.lineTo(0, -base * 0.34); ctx.lineTo(base * 0.20, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFE066'; ctx.lineWidth = Math.max(3, base * 0.038);
        ctx.beginPath(); ctx.moveTo(-base * 0.12, -base * 0.11); ctx.lineTo(base * 0.14, -base * 0.06); ctx.stroke();
        ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(0, -base * 0.36, base * 0.07, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();
        [[-0.46, -0.34, '#FFE066'], [0.46, -0.36, '#7DD3FC'], [-0.48, 0.10, '#FF4D9D'], [0.48, 0.08, '#4ADE80']].forEach(([cx, cy, col], idx) => {
            ctx.save(); ctx.translate(cx * base, cy * base + Math.sin(animPhase * 4.5 + idx) * base * 0.04);
            ctx.rotate(animPhase * (idx % 2 === 0 ? 1.8 : -1.8));
            ctx.fillStyle = col; ctx.fillRect(-base * 0.05, -base * 0.025, base * 0.10, base * 0.05);
            ctx.restore();
        });
    } else if (t === 'rosie_coffee') {
        ctx.save(); ctx.rotate(Math.sin(animPhase * 2.4) * 0.045);
        drawDieCutRosieBody(ctx, -base * 0.04, base * 0.06, base * 0.54, { armMode: 'hug', eyeMode: 'chill', mouthMode: 'shy', animPhase });
        ctx.save(); ctx.translate(base * 0.28, base * 0.20); ctx.rotate(0.12);
        ctx.strokeStyle = '#E85A93'; ctx.lineWidth = Math.max(3, base * 0.036); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(base * 0.02, -base * 0.16); ctx.lineTo(base * 0.07, -base * 0.34); ctx.stroke();
        ctx.fillStyle = '#D99B66'; ctx.strokeStyle = '#6B5344'; ctx.lineWidth = Math.max(1.8, base * 0.022);
        ctx.beginPath(); ctx.moveTo(-base * 0.13, -base * 0.12); ctx.lineTo(base * 0.13, -base * 0.12); ctx.lineTo(base * 0.095, base * 0.16); ctx.lineTo(-base * 0.095, base * 0.16); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFBEB'; ctx.beginPath(); ctx.ellipse(0, -base * 0.13, base * 0.145, base * 0.045, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3B1D0A';
        [[-0.05, 0.11], [0, 0.12], [0.05, 0.11]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx * base, by * base, base * 0.023, 0, Math.PI * 2); ctx.fill(); });
        ctx.restore();
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.44, -base * 0.30, base * 0.11, '#FEF08A', 'rgba(250,204,21,0.85)', 0.5, animPhase);
    } else if (t === 'rosie_sleepy') {
        const breath = 0.85 + 0.30 * (0.5 + 0.5 * Math.sin(animPhase * 2.8));
        ctx.save(); ctx.rotate(-0.08 + Math.sin(animPhase * 2.2) * 0.03);
        drawDieCutRosieBody(ctx, -base * 0.04, base * 0.08, base * 0.54, { armMode: 'normal', eyeMode: 'sleepy', mouthMode: 'o', animPhase });
        const br = base * 0.10 * breath;
        ctx.fillStyle = 'rgba(251, 207, 232, 0.72)'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.arc(base * 0.08, base * 0.06, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        [{ x: 0.24, y: -0.22, sz: 0.15, ph: 0 }, { x: 0.36, y: -0.34, sz: 0.19, ph: 1.4 }, { x: 0.46, y: -0.46, sz: 0.23, ph: 2.8 }].forEach(z => {
            ctx.save(); ctx.translate(z.x * base, z.y * base + Math.sin(animPhase * 3.2 + z.ph) * base * 0.035);
            ctx.font = `900 ${Math.round(base * z.sz)}px Inter, sans-serif`; ctx.textAlign = 'center';
            ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(3, base * 0.045); ctx.strokeText('Z', 0, 0);
            ctx.fillStyle = '#E85A93'; ctx.fillText('Z', 0, 0);
            ctx.restore();
        });
    } else if (t === 'rosie_shock') {
        ctx.save(); ctx.translate(Math.sin(animPhase * 22) * base * 0.016, Math.cos(animPhase * 18) * base * 0.012);
        drawDieCutRosieBody(ctx, 0, base * 0.08, base * 0.56, { armMode: 'shock', eyeMode: 'shock', mouthMode: 'o', animPhase });
        ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(1.8, base * 0.022);
        ctx.beginPath(); ctx.moveTo(base * 0.20, -base * 0.26); ctx.quadraticCurveTo(base * 0.28, -base * 0.14, base * 0.20, -base * 0.12); ctx.quadraticCurveTo(base * 0.12, -base * 0.14, base * 0.20, -base * 0.26); ctx.fill(); ctx.stroke();
        ctx.restore();
        const pop = 1 + 0.14 * Math.sin(animPhase * 7.5);
        ctx.save(); ctx.translate(base * 0.40, -base * 0.34); ctx.rotate(0.18); ctx.scale(pop, pop);
        ctx.font = `900 ${Math.round(base * 0.28)}px Inter, sans-serif`; ctx.textAlign = 'center';
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(4, base * 0.055); ctx.strokeText('!?', 0, 0);
        ctx.fillStyle = '#E11D48'; ctx.fillText('!?', 0, 0);
        ctx.restore();
    } else if (t === 'rosie_sit') {
        // Signature Sitting Rosie showing off her wiggling Rosy Pink Paw Pads!
        const bob = Math.sin(animPhase * 3.6) * base * 0.025;
        ctx.save(); ctx.translate(0, bob);
        drawDieCutRosieBody(ctx, 0, base * 0.04, base * 0.55, { armMode: 'normal', eyeMode: 'happy', mouthMode: 'smile', sitMode: true, animPhase });
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.42, base * 0.34, base * 0.11, '#FF8EC2', 'rgba(255,142,194,0.9)', 0.4, animPhase);
        drawGlitterStar(ctx, base * 0.44, -base * 0.28, base * 0.11, '#FFE066', 'rgba(255,224,102,0.9)', 2.1, animPhase);
    } else if (t === 'rosie_star_tail') {
        // Adorable Plush Oat-Beige 5-Point Star Tail Sticker wiggling with golden shimmer!
        const wag = Math.sin(animPhase * 5.2) * 0.16;
        const pulse = 1 + 0.05 * Math.sin(animPhase * 5.2);
        ctx.save(); ctx.rotate(wag); ctx.scale(pulse, pulse);
        // White vinyl die-cut border
        drawPlushStarTailShape(ctx, 0, 0, base * 0.44, '#FFFFFF', '#FFFFFF', Math.max(8, base * 0.095));
        const sg = ctx.createRadialGradient(-base * 0.12, -base * 0.12, base * 0.04, 0, 0, base * 0.44);
        sg.addColorStop(0, '#F5ECE2'); sg.addColorStop(0.6, '#DFCCB7'); sg.addColorStop(1, '#BE9F83');
        drawPlushStarTailShape(ctx, 0, 0, base * 0.40, sg, '#6B5344', Math.max(2.6, base * 0.032));
        // Cute tiny blush & happy sparkle face on the plush star!
        ctx.fillStyle = '#231B17';
        ctx.beginPath(); ctx.arc(-base * 0.09, -base * 0.02, base * 0.032, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(base * 0.09, -base * 0.02, base * 0.032, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F07A9E';
        ctx.beginPath(); ctx.arc(0, base * 0.04, base * 0.045, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.44, -base * 0.34, base * 0.12, '#FFE066', 'rgba(255,224,102,0.92)', 0.2, animPhase);
        drawGlitterStar(ctx, base * 0.44, base * 0.30, base * 0.11, '#FF8EC2', 'rgba(255,142,194,0.92)', 2.4, animPhase);
    } else if (t === 'rosie_cake') {
        // Glossy Y2K Strawberry Shortcake Treat Sticker!
        const bob = Math.sin(animPhase * 3.4) * base * 0.028;
        ctx.save(); ctx.translate(0, bob);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#E85A93'; ctx.lineWidth = Math.max(2.6, base * 0.032);
        ctx.beginPath(); ctx.ellipse(0, base * 0.24, base * 0.44, base * 0.14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF8E7'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = Math.max(2, base * 0.026);
        ctx.beginPath(); ctx.roundRect(-base * 0.28, -base * 0.06, base * 0.56, base * 0.28, base * 0.06); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FDA4AF'; ctx.fillRect(-base * 0.26, base * 0.06, base * 0.52, base * 0.06);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-base * 0.18, -base * 0.06, base * 0.10, Math.PI, 0); ctx.arc(0, -base * 0.08, base * 0.12, Math.PI, 0); ctx.arc(base * 0.18, -base * 0.06, base * 0.10, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#E11D48'; ctx.strokeStyle = '#9F1239'; ctx.lineWidth = Math.max(1.8, base * 0.02);
        ctx.beginPath(); ctx.moveTo(0, -base * 0.30); ctx.bezierCurveTo(-base * 0.14, -base * 0.26, -base * 0.12, -base * 0.08, 0, -base * 0.06); ctx.bezierCurveTo(base * 0.12, -base * 0.08, base * 0.14, -base * 0.26, 0, -base * 0.30); ctx.fill(); ctx.stroke();
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.44, -base * 0.26, base * 0.12, '#FFE066', 'rgba(255,224,102,0.9)', 0.5, animPhase);
        drawGlitterStar(ctx, base * 0.44, -base * 0.22, base * 0.11, '#FF8EC2', 'rgba(255,142,194,0.9)', 2.5, animPhase);
    } else if (t === 'rosie_stamp') {
        const tilt = Math.sin(animPhase * 2.8) * 0.04;
        ctx.save(); ctx.rotate(tilt);
        const rw = base * 0.96, rh = base * 0.44;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.roundRect(-rw / 2 - 4, -rh / 2 - 4, rw + 8, rh + 8, rh * 0.55); ctx.fill();
        const sg = ctx.createLinearGradient(-rw / 2, 0, rw / 2, 0);
        sg.addColorStop(0, '#E85A93'); sg.addColorStop(0.5, '#F472B6'); sg.addColorStop(1, '#D946EF');
        ctx.fillStyle = sg; ctx.strokeStyle = '#FFE066'; ctx.lineWidth = Math.max(2.6, base * 0.032);
        ctx.beginPath(); ctx.roundRect(-rw / 2, -rh / 2, rw, rh, rh * 0.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(base * 0.17)}px "Noto Sans TC", Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⭐ ROSIE 認證 🐰', 0, base * 0.01);
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.46, -base * 0.28, base * 0.11, '#FFE066', 'rgba(255,224,102,0.92)', 0.4, animPhase);
        drawGlitterStar(ctx, base * 0.46, base * 0.26, base * 0.10, '#FFFFFF', 'rgba(255,179,212,0.92)', 2.7, animPhase);
    } else if (t === 'santa_rosie') {
        const sway = Math.sin(animPhase * 3.1) * 0.05;
        const pomBob = Math.sin(animPhase * 5.2) * (base * 0.028);
        ctx.save(); ctx.rotate(sway);
        drawDieCutRosieBody(ctx, 0, base * 0.12, base * 0.54, { eyeMode: 'happy', mouthMode: 'big', animPhase });
        ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#991B1B'; ctx.lineWidth = Math.max(2, base * 0.022);
        ctx.beginPath(); ctx.moveTo(-base * 0.26, -base * 0.22); ctx.quadraticCurveTo(0, -base * 0.66, base * 0.34, -base * 0.30 + pomBob); ctx.quadraticCurveTo(base * 0.14, -base * 0.24, base * 0.26, -base * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#E2E8F0';
        ctx.beginPath(); ctx.roundRect(-base * 0.30, -base * 0.28, base * 0.60, base * 0.12, base * 0.06); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(base * 0.35, -base * 0.28 + pomBob, base * 0.085, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.44, -base * 0.34, base * 0.12, '#FEF08A', 'rgba(250,204,21,0.9)', 0, animPhase);
    } else if (t === 'reindeer_rosie') {
        const nosePulse = 0.65 + 0.35 * Math.sin(animPhase * 5.6);
        ctx.save(); ctx.translate(0, Math.sin(animPhase * 2.8) * base * 0.02);
        ctx.strokeStyle = '#92400E'; ctx.lineWidth = Math.max(3.2, base * 0.055); ctx.lineCap = 'round';
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.moveTo(dir * base * 0.16, -base * 0.24); ctx.quadraticCurveTo(dir * base * 0.30, -base * 0.48, dir * base * 0.44, -base * 0.52);
            ctx.moveTo(dir * base * 0.28, -base * 0.38); ctx.lineTo(dir * base * 0.20, -base * 0.54);
            ctx.stroke();
        });
        drawDieCutRosieBody(ctx, 0, base * 0.10, base * 0.54, { eyeMode: 'normal', mouthMode: 'smile', animPhase });
        const glow = ctx.createRadialGradient(0, base * 0.05, 0, 0, base * 0.05, base * 0.22 * (1 + nosePulse * 0.4));
        glow.addColorStop(0, `rgba(255,60,80,${0.55 + 0.35 * nosePulse})`); glow.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, base * 0.05, base * 0.22 * (1 + nosePulse * 0.4), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(0, base * 0.05, base * 0.085, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGlitterStar(ctx, base * 0.46, -base * 0.24, base * 0.11, '#FEF08A', 'rgba(250,204,21,0.9)', 1.8, animPhase);
    } else if (t === 'xmas_tree') {
        ctx.fillStyle = '#92400E'; ctx.fillRect(-base * 0.08, base * 0.28, base * 0.16, base * 0.18);
        ctx.fillStyle = '#15803D'; ctx.strokeStyle = '#14532D'; ctx.lineWidth = Math.max(2, base * 0.026);
        [[0, -0.38, 0.24, -0.10], [0, -0.22, 0.34, 0.10], [0, -0.02, 0.44, 0.30]].forEach(([tx, ty, w, by]) => {
            ctx.beginPath(); ctx.moveTo(tx * base, ty * base); ctx.lineTo(w * base, by * base); ctx.lineTo(-w * base, by * base); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        drawGlitterStar(ctx, 0, -base * 0.42, base * 0.15, '#FACC15', 'rgba(250,204,21,0.95)', 0, animPhase);
        [[-0.12, -0.02, '#EF4444'], [0.14, 0.04, '#FACC15'], [-0.18, 0.20, '#FF8EC2'], [0.16, 0.22, '#38BDF8']].forEach(([bx, by, col], i) => {
            ctx.fillStyle = col; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(animPhase * 5 + i);
            ctx.beginPath(); ctx.arc(bx * base, by * base, base * 0.045, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
    } else if (t === 'snow_sparkle') {
        ctx.save(); ctx.rotate(animPhase * 0.35);
        drawSnowflakeCrystal(ctx, 0, 0, base * 0.40, '#FFFFFF', '#F472B6', Math.max(2.5, base * 0.032));
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.36, -base * 0.34, base * 0.12, '#FEF08A', 'rgba(250,204,21,0.9)', 0.5, animPhase);
        drawGlitterStar(ctx, base * 0.38, base * 0.32, base * 0.11, '#FFFFFF', 'rgba(244,114,182,0.9)', 2.4, animPhase);
    } else if (t === 'snowman_rosie') {
        ctx.save(); ctx.rotate(Math.sin(animPhase * 3.0) * 0.05);
        drawDieCutRosieBody(ctx, 0, base * 0.06, base * 0.54, { furHi: '#FFFFFF', furMid: '#F8FAFC', furLo: '#E2E8F0', eyeMode: 'happy', animPhase });
        ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.roundRect(-base * 0.22, base * 0.12, base * 0.44, base * 0.09, base * 0.04); ctx.fill();
        ctx.restore();
        drawGlitterStar(ctx, base * 0.42, -base * 0.32, base * 0.12, '#FFFFFF', 'rgba(125,211,252,0.9)', 0.6, animPhase);
    } else if (t === 'gingerbread_rosie') {
        drawDieCutRosieBody(ctx, 0, base * 0.06, base * 0.54, { furHi: '#D99B66', furMid: '#B47240', furLo: '#854D27', eyeMode: 'normal', animPhase });
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, base * 0.20, base * 0.035, 0, Math.PI * 2); ctx.arc(0, base * 0.30, base * 0.035, 0, Math.PI * 2); ctx.fill();
    } else if (t === 'stocking_rosie') {
        drawDieCutRosieBody(ctx, 0, -base * 0.10, base * 0.42, { eyeMode: 'happy', animPhase });
        ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#991B1B'; ctx.lineWidth = Math.max(2, base * 0.025);
        ctx.beginPath(); ctx.roundRect(-base * 0.24, base * 0.02, base * 0.46, base * 0.42, base * 0.14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-base * 0.27, -base * 0.03, base * 0.52, base * 0.12, base * 0.06); ctx.fill(); ctx.stroke();
    } else if (t === 'wreath_rosie') {
        ctx.strokeStyle = '#15803D'; ctx.lineWidth = Math.max(10, base * 0.14);
        ctx.beginPath(); ctx.arc(0, base * 0.02, base * 0.36, 0, Math.PI * 2); ctx.stroke();
        drawDieCutRosieBody(ctx, 0, base * 0.08, base * 0.38, { eyeMode: 'happy', animPhase });
        drawMiniHeartShape(ctx, 0, -base * 0.34, base * 0.11, '#EF4444', '#FFFFFF', 2);
        drawGlitterStar(ctx, base * 0.40, -base * 0.28, base * 0.11, '#FACC15', 'rgba(250,204,21,0.9)', 1.2, animPhase);
    } else if (t === 'snowglobe_rosie') {
        ctx.fillStyle = 'rgba(224,242,254,0.62)'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.5, base * 0.03);
        ctx.beginPath(); ctx.arc(0, -base * 0.04, base * 0.40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawDieCutRosieBody(ctx, 0, base * 0.02, base * 0.36, { eyeMode: 'happy', animPhase });
        ctx.fillStyle = '#B8336A'; ctx.beginPath(); ctx.roundRect(-base * 0.30, base * 0.28, base * 0.60, base * 0.14, base * 0.05); ctx.fill();
        drawGlitterStar(ctx, -base * 0.20, -base * 0.24, base * 0.09, '#FFFFFF', 'rgba(255,255,255,0.95)', 0.8, animPhase);
    } else if (t === 'bauble_rosie') {
        ctx.save(); ctx.rotate(Math.sin(animPhase * 2.8) * 0.09);
        ctx.fillStyle = '#FACC15'; ctx.fillRect(-base * 0.08, -base * 0.44, base * 0.16, base * 0.10);
        const bg = ctx.createRadialGradient(-base * 0.10, -base * 0.12, base * 0.04, 0, 0, base * 0.38);
        bg.addColorStop(0, '#FFB3D4'); bg.addColorStop(0.55, '#E85A93'); bg.addColorStop(1, '#9D174D');
        ctx.fillStyle = bg; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.2, base * 0.028);
        ctx.beginPath(); ctx.arc(0, 0, base * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawPlushStarTailShape(ctx, 0, 0, base * 0.18, '#FFE066', '#FFFFFF', 2);
        ctx.restore();
    } else if (t === 'xmas_ho_rosie') {
        ctx.save(); ctx.rotate(Math.sin(animPhase * 4.2) * 0.05);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#E85A93'; ctx.lineWidth = Math.max(2.6, base * 0.032);
        ctx.beginPath(); ctx.roundRect(-base * 0.48, -base * 0.26, base * 0.96, base * 0.52, base * 0.16); ctx.fill(); ctx.stroke();
        ctx.font = `900 ${Math.round(base * 0.20)}px Inter, sans-serif`; ctx.textAlign = 'center';
        ctx.fillStyle = '#DC2626'; ctx.fillText('HO! HO!', 0, -base * 0.03);
        ctx.fillStyle = '#15803D'; ctx.fillText('ROSIE 🐰', 0, base * 0.18);
        ctx.restore();
        drawGlitterStar(ctx, base * 0.46, -base * 0.28, base * 0.11, '#FACC15', 'rgba(250,204,21,0.9)', 0.5, animPhase);
    } else if (t === 'cocoa_rosie') {
        drawDieCutRosieBody(ctx, 0, -base * 0.12, base * 0.38, { eyeMode: 'happy', animPhase });
        ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2.2, base * 0.028);
        ctx.beginPath(); ctx.roundRect(-base * 0.28, 0, base * 0.56, base * 0.38, [base * 0.04, base * 0.04, base * 0.14, base * 0.14]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#DC2626'; ctx.lineWidth = Math.max(4, base * 0.055);
        ctx.beginPath(); ctx.arc(base * 0.28, base * 0.18, base * 0.12, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    } else if (t === 'pink_heart') {
        const beat = 1 + 0.08 * Math.sin(animPhase * 6.0);
        ctx.save(); ctx.scale(beat, beat);
        // Cute angel wings flanking heart
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = Math.max(2, base * 0.024);
        [-1, 1].forEach(dir => {
            ctx.beginPath();
            ctx.ellipse(dir * base * 0.38, -base * 0.04, base * 0.20, base * 0.11, dir * -0.35, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        });
        drawMiniHeartShape(ctx, 0, 0, base * 0.34, '#FF4D9D', '#FFFFFF', Math.max(3, base * 0.04));
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.ellipse(-base * 0.11, -base * 0.10, base * 0.07, base * 0.036, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGlitterStar(ctx, base * 0.40, -base * 0.32, base * 0.11, '#FFE066', 'rgba(255,224,102,0.9)', 0.5, animPhase);
    } else if (t === 'price_bolt') {
        ctx.save(); ctx.scale(1 + 0.06 * Math.sin(animPhase * 5.8), 1 + 0.06 * Math.sin(animPhase * 5.8));
        ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#E85A93'; ctx.lineWidth = Math.max(3, base * 0.036); ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(base * 0.08, -base * 0.44); ctx.lineTo(-base * 0.26, base * 0.04); ctx.lineTo(0, base * 0.04);
        ctx.lineTo(-base * 0.10, base * 0.44); ctx.lineTo(base * 0.28, -base * 0.06); ctx.lineTo(base * 0.02, -base * 0.06);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        drawGlitterStar(ctx, -base * 0.34, -base * 0.26, base * 0.11, '#FFFFFF', 'rgba(255,224,102,0.95)', 1.2, animPhase);
    } else if (t === 'cute_crown') {
        ctx.save(); ctx.translate(0, Math.sin(animPhase * 3.8) * base * 0.025);
        ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#E85A93'; ctx.lineWidth = Math.max(2.6, base * 0.032); ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-base * 0.34, base * 0.22); ctx.lineTo(-base * 0.40, -base * 0.18); ctx.lineTo(-base * 0.14, 0);
        ctx.lineTo(0, -base * 0.32); ctx.lineTo(base * 0.14, 0); ctx.lineTo(base * 0.40, -base * 0.18); ctx.lineTo(base * 0.34, base * 0.22);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FF4D9D'; ctx.beginPath(); ctx.arc(0, base * 0.08, base * 0.065, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGlitterStar(ctx, 0, -base * 0.40, base * 0.11, '#FFFFFF', 'rgba(255,224,102,0.95)', 0.4, animPhase);
    } else if (t === 'washi_tape') {
        ctx.save(); ctx.rotate(-0.08 + Math.sin(animPhase * 2.6) * 0.03);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.90)'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, base * 0.024);
        ctx.beginPath(); ctx.roundRect(-base * 0.50, -base * 0.18, base * 1.00, base * 0.36, base * 0.05); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#B8336A'; ctx.font = `900 ${Math.round(base * 0.16)}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★ ROSIE TAPE ★', 0, base * 0.01);
        ctx.restore();
    } else if (t === 'sparkles') {
        drawGlitterStar(ctx, -base * 0.16, -base * 0.10, base * 0.28, '#FFFFFF', 'rgba(255,77,157,0.80)', 0.0, animPhase);
        drawGlitterStar(ctx, base * 0.24, -base * 0.20, base * 0.18, '#FFE066', 'rgba(255,224,102,0.88)', 1.9, animPhase);
        drawGlitterStar(ctx, base * 0.16, base * 0.22, base * 0.22, '#FFB3D4', 'rgba(255,142,194,0.88)', 3.7, animPhase);
    }

    if (isSelected) {
        const box = base * 0.78;
        ctx.strokeStyle = '#E85A93'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.strokeRect(-box, -box, box * 2, box * 2);
        ctx.setLineDash([]);
    }
    ctx.restore();
}

function syncStickerCategoryUI() {
    ['all', 'rosie', 'xmas', 'y2k'].forEach(cat => {
        const btn = document.getElementById(`stickerCatBtn-${cat}`);
        if (!btn) return;
        const active = activeStickerCategory === cat;
        btn.className = active
            ? 'shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black bg-rosiePink text-white shadow-sm transition-all'
            : 'shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black bg-white/85 text-rosieMocha border border-rosiePink/20 hover:bg-white transition-all';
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
                    ? 'bg-gradient-to-b from-amber-50/90 via-rose-50/75 to-pink-50/80 border border-pink-300/60 shadow-sm'
                    : 'bg-pink-50/65 border border-rosiePink/15 shadow-sm'
            } hover:bg-white/95 flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform">
                ${isAnim ? '<span class="absolute top-1 right-1 text-[9px] leading-none xmas-sparkle-badge">✨</span>' : ''}
                <img src="${getStickerPreviewDataURL(s.id)}" alt="${sname}" class="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_2px_4px_rgba(184,51,106,0.22)] pointer-events-none ${isAnim ? 'xmas-sticker-float' : ''}">
                <span class="text-[10px] font-black text-rosieMocha/90 truncate w-full text-center leading-tight">${sname}</span>
            </button>
        `;
    }).join('');
}

function addSticker(type) {
    pushStickerUndo();
    const id = 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    let spawnY = 0.45;
    const dock = document.getElementById('editorBottomDock');
    const canvas = document.getElementById('editorCanvas');
    if (canvas) {
        const cRect = canvas.getBoundingClientRect();
        const dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight;
        if (cRect.height > 0) {
            const visibleMidY = (56 + dockTop) / 2;
            const relY = (visibleMidY - cRect.top) / cRect.height;
            spawnY = Math.max(0.08, Math.min(0.92, relY + (Math.random() - 0.5) * 0.06));
        }
    }
    editorStickers.push({ id, type, x: 0.38 + Math.random() * 0.24, y: spawnY, scale: 1.0, rot: (Math.random() - 0.5) * 14 });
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
    editorStickers.push({ ...st, id, x: Math.min(0.92, st.x + 0.045), y: Math.min(0.92, st.y + 0.035) });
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
        return { nx: (cx - rect.left) / rect.width, ny: (cy - rect.top) / rect.height, rect };
    };
    const getTouchMetrics = touches => {
        const dx = touches[1].clientX - touches[0].clientX;
        const dy = touches[1].clientY - touches[0].clientY;
        return { dist: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
    };

    const onDown = e => {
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
            if (Math.hypot((nx - st.x) * rect.width, (ny - st.y) * rect.height) < minDim * 0.14 * st.scale) { hit = st; break; }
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
            if (fallbackPinch && fallbackPinch.onMove) fallbackPinch.onMove(fallbackPinchState.val0 * (m.dist / fallbackPinchState.dist0));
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
            if (fallbackPinchState && fallbackPinch && fallbackPinch.onEnd) fallbackPinch.onEnd();
            pinchState = null; fallbackPinchState = null;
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
        null, 'pan-y'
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
            isActive: () => rosieHeadgearEnabled,
            getStartValue: () => headgearScale,
            onMove: next => setHeadgearScaleValue(next),
            onEnd: () => showToast(t('toastPinchScale', { pct: Math.round(headgearScale * 100) }), '🐰')
        }
    );
}
