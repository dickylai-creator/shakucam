// ==========================================
// 12. PHOTO EDITOR & EXPORT
// ==========================================
const EDITOR_DOCK_COMPACT_H = 166;
let editorDrawerHeight = EDITOR_DOCK_COMPACT_H;
let editorDrawerExpanded = false;
let lastActiveEditorTab = 'sticker';
let editorDockJustDragged = false;

function getEditorDockExpandedH() {
    const vh = typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 760;
    return Math.max(270, Math.min(370, Math.round(vh * 0.45)));
}

function updateExpandButtonLabel() {
    const btn = document.getElementById('btnExpandEditorDrawer');
    if (btn) btn.textContent = editorDrawerExpanded ? t('shrinkBtn') : t('expandBtn');
}

function setEditorDrawerHeight(px, animate = true) {
    const drawer = document.getElementById('editorToolDrawer');
    if (!drawer) return;
    drawer.style.transition = animate ? 'height 0.24s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    drawer.style.height = `${Math.max(0, Math.round(px))}px`;
}

function toggleEditorDrawerSize() {
    if (editorDockJustDragged) return;
    if (!activeEditorTab) {
        editorDrawerExpanded = false;
        editorDrawerHeight = EDITOR_DOCK_COMPACT_H;
        switchEditorTab(lastActiveEditorTab || 'sticker', true);
        return;
    }
    editorDrawerExpanded = !editorDrawerExpanded;
    editorDrawerHeight = editorDrawerExpanded ? getEditorDockExpandedH() : EDITOR_DOCK_COMPACT_H;
    setEditorDrawerHeight(editorDrawerHeight, true);
    updateExpandButtonLabel();
}

function setupEditorDockDragging() {
    const header = document.getElementById('editorDockHeader');
    const drawer = document.getElementById('editorToolDrawer');
    if (!header || !drawer) return;

    let dragging = false;
    let moved = false;
    let startY = 0;
    let startH = 0;
    let currentH = 0;

    function getClientY(e) {
        return e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
    }

    function onStart(e) {
        if (e.touches && e.touches.length > 1) return;
        dragging = true;
        moved = false;
        startY = getClientY(e);
        startH = activeEditorTab ? (drawer.getBoundingClientRect().height || editorDrawerHeight) : 0;
        currentH = startH;
    }

    function onMove(e) {
        if (!dragging) return;
        const dy = startY - getClientY(e); // positive when dragging UP
        if (!moved && Math.abs(dy) < 8) return;
        if (!moved) {
            moved = true;
            if (!activeEditorTab && dy > 0) {
                switchEditorTab(lastActiveEditorTab || 'sticker', true);
                startH = 0;
            }
            drawer.style.transition = 'none';
        }
        if (e.cancelable) e.preventDefault();
        const maxH = getEditorDockExpandedH() + 20;
        currentH = Math.max(0, Math.min(maxH, startH + dy));
        if (activeEditorTab) {
            drawer.style.height = `${Math.round(currentH)}px`;
        }
    }

    function onEnd() {
        if (!dragging) return;
        dragging = false;
        if (!moved) return;
        editorDockJustDragged = true;
        setTimeout(() => { editorDockJustDragged = false; }, 120);

        const expH = getEditorDockExpandedH();
        if (currentH < 72) {
            closeEditorToolDrawer();
            return;
        }
        const mid = (EDITOR_DOCK_COMPACT_H + expH) / 2;
        if (currentH > mid) {
            editorDrawerExpanded = true;
            editorDrawerHeight = expH;
        } else {
            editorDrawerExpanded = false;
            editorDrawerHeight = EDITOR_DOCK_COMPACT_H;
        }
        setEditorDrawerHeight(editorDrawerHeight, true);
        updateExpandButtonLabel();
    }

    header.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    header.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
}

function switchEditorTab(tab, forceOpen = false) {
    if (editorDockJustDragged) return;
    if (!forceOpen && activeEditorTab === tab) {
        closeEditorToolDrawer();
        return;
    }
    const wasClosed = !activeEditorTab;
    activeEditorTab = tab;
    lastActiveEditorTab = tab;
    const drawer = document.getElementById('editorToolDrawer');
    if (drawer) {
        drawer.classList.remove('hidden');
        if (wasClosed || forceOpen) {
            editorDrawerExpanded = false;
            editorDrawerHeight = EDITOR_DOCK_COMPACT_H;
        }
        setEditorDrawerHeight(editorDrawerHeight, true);
        updateExpandButtonLabel();
    }

    const titles = {
        sticker: t('edTitleSticker'),
        filter: t('edTitleFilter'),
        theme: t('edTitleTheme'),
        price: t('edTitlePrice')
    };
    const titleEl = document.getElementById('editorDrawerTitle');
    if (titleEl) titleEl.textContent = titles[tab] || '';
    const clearBtn = document.getElementById('btnClearEditorStickers');
    if (clearBtn) clearBtn.classList.toggle('hidden', tab !== 'sticker');

    ['sticker', 'filter', 'theme', 'price'].forEach(t => {
        document.getElementById(`edPanel-${t}`).classList.toggle('hidden', t !== tab);
        document.getElementById(`edTab-${t}`).className = t === tab
            ? 'y2k-pink-pill py-2 rounded-full text-xs font-black text-white transition-all'
            : 'py-2 rounded-full text-xs font-black text-ikeaBlue bg-white/75 border border-ikeaBlue/15 transition-all';
    });
}

function closeEditorToolDrawer() {
    activeEditorTab = null;
    editorDrawerExpanded = false;
    editorDrawerHeight = EDITOR_DOCK_COMPACT_H;
    const drawer = document.getElementById('editorToolDrawer');
    if (drawer) {
        drawer.classList.add('hidden');
        setEditorDrawerHeight(EDITOR_DOCK_COMPACT_H, false);
    }
    updateExpandButtonLabel();
    ['sticker', 'filter', 'theme', 'price'].forEach(t => {
        const btn = document.getElementById(`edTab-${t}`);
        if (btn) btn.className = 'py-2 rounded-full text-xs font-black text-ikeaBlue bg-white/75 border border-ikeaBlue/15 transition-all';
    });
}

function buildHeartPath(ctx, x, y, w, h) {
    // Plump, symmetrical Korean Purikura heart path that keeps faces centered and flattering
    const cx = x + w / 2;
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.24);
    ctx.bezierCurveTo(x + w * 0.40, y - h * 0.04, x + w * 0.02, y - h * 0.02, x + w * 0.02, y + h * 0.34);
    ctx.bezierCurveTo(x + w * 0.02, y + h * 0.66, x + w * 0.26, y + h * 0.86, cx, y + h * 0.98);
    ctx.bezierCurveTo(x + w * 0.74, y + h * 0.86, x + w * 0.98, y + h * 0.66, x + w * 0.98, y + h * 0.34);
    ctx.bezierCurveTo(x + w * 0.98, y - h * 0.02, x + w * 0.60, y - h * 0.04, cx, y + h * 0.24);
    ctx.closePath();
}

function drawCuteBow(ctx, cx, cy, size, fill = '#FF4D9D', stroke = '#FFFFFF') {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 40;
    ctx.scale(s, s);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    // Left loop
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -18, -32, -8, -28, 6);
    ctx.bezierCurveTo(-24, 18, -10, 12, 0, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Right loop
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(18, -18, 32, -8, 28, 6);
    ctx.bezierCurveTo(24, 18, 10, 12, 0, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Center knot
    ctx.beginPath();
    ctx.arc(0, 1, 7, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
}

function drawVintageFilmSprockets(ctx, x, y, w, h) {
    // Authentic 35mm cinema film sprocket holes along both left & right rails
    ctx.save();
    const holeW = 14, holeH = 22, gapY = 38;
    ctx.fillStyle = '#E7E3DB';
    for (let hy = y + 34; hy < y + h - 44; hy += gapY) {
        ctx.beginPath();
        ctx.roundRect(x + 9, hy, holeW, holeH, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(x + w - 9 - holeW, hy, holeW, holeH, 3);
        ctx.fill();
    }
    ctx.restore();
}

function drawChristmasFairyString(ctx, x0, y0, x1, sag = 18, bulbCount = 9, animPhase = 0.72) {
    ctx.save();
    // Delicate metallic gold cord
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
    ctx.stroke();

    const colors = ['#FACC15', '#EF4444', '#38BDF8', '#4ADE80', '#FF6B9D'];
    for (let i = 0; i < bulbCount; i++) {
        const t = (i + 0.5) / bulbCount;
        const bx = x0 + (x1 - x0) * t;
        const by = y0 + 4 * sag * t * (1 - t);
        const col = colors[i % colors.length];
        const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(animPhase * 4.8 + i * 1.15));

        const rg = ctx.createRadialGradient(bx, by + 4, 0, bx, by + 4, 18 * (0.85 + 0.3 * pulse));
        rg.addColorStop(0, col);
        rg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.globalAlpha = 0.55 + 0.42 * pulse;
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(bx, by + 4, 18 * (0.85 + 0.3 * pulse), 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.82 + 0.18 * pulse;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by + 4, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(bx - 1.5, by + 2.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}

function drawChristmasOrnament(ctx, cx, cy, r, color = '#EF4444', stringLen = 36) {
    ctx.save();
    // Delicate gold hanging thread
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - stringLen);
    ctx.lineTo(cx, cy - r);
    ctx.stroke();

    // Gold ornament cap
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.28, cy - r - r * 0.16, r * 0.56, r * 0.24, 3);
    ctx.fill(); ctx.stroke();

    // Glossy 3D bauble sphere
    const rg = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.12, cx, cy, r);
    rg.addColorStop(0, '#FFFFFF');
    rg.addColorStop(0.28, color);
    rg.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Gold decorative stripe band across bauble
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, -0.35, 0.35);
    ctx.stroke();

    // Specular shine spot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.35, cy - r * 0.35, r * 0.18, r * 0.11, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawChristmasGiftBox(ctx, cx, cy, size, boxColor = '#16A34A', ribbonColor = '#FACC15', rot = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const w = size, h = size * 0.88;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Main box body
    ctx.fillStyle = boxColor;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2 + h * 0.14, w, h * 0.86, 6);
    ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'transparent';

    // Lid
    ctx.beginPath();
    ctx.roundRect(-w * 0.56, -h / 2, w * 1.12, h * 0.24, 5);
    ctx.fill(); ctx.stroke();

    // Cross ribbons
    ctx.fillStyle = ribbonColor;
    ctx.fillRect(-w * 0.11, -h / 2, w * 0.22, h);
    ctx.fillRect(-w / 2, -h * 0.02, w, h * 0.18);

    // Top bow loops
    ctx.strokeStyle = ribbonColor;
    ctx.lineWidth = Math.max(2.5, size * 0.085);
    ctx.beginPath();
    ctx.ellipse(-w * 0.18, -h / 2 - size * 0.08, size * 0.14, size * 0.09, -0.4, 0, Math.PI * 2);
    ctx.ellipse(w * 0.18, -h / 2 - size * 0.08, size * 0.14, size * 0.09, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ribbonColor;
    ctx.beginPath();
    ctx.arc(0, -h / 2 - size * 0.04, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawCandyCane(ctx, cx, cy, size, rot = -0.25) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const s = size / 60;
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceCane = () => {
        ctx.beginPath();
        ctx.moveTo(-10, 26);
        ctx.lineTo(-10, -10);
        ctx.arc(2, -10, 12, Math.PI, 0, false);
    };
    // White candy base with subtle dark outline
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 14;
    traceCane();
    ctx.stroke();
    // Red candy stripes
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 11;
    ctx.setLineDash([7, 9]);
    traceCane();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
}

function drawChristmasPineBough(ctx, x, y, flipX = false, scale = 1.0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -scale : scale, scale);

    // Layered pine sprigs sweeping inward from top corner
    const sprigs = [
        { ang: 0.18, len: 190, col: '#14532D' },
        { ang: 0.46, len: 165, col: '#15803D' },
        { ang: 0.78, len: 130, col: '#16A34A' },
        { ang: 1.08, len: 100, col: '#22C55E' }
    ];
    sprigs.forEach(sp => {
        ctx.save();
        ctx.rotate(sp.ang);
        ctx.fillStyle = sp.col;
        ctx.beginPath();
        ctx.ellipse(sp.len * 0.5, 0, sp.len * 0.52, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Snow-frosted needle highlight
        ctx.strokeStyle = 'rgba(220, 252, 231, 0.35)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(sp.len * 0.85, 0);
        ctx.stroke();
        ctx.restore();
    });

    // Bright red holly berries cluster at corner
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.5;
    [[26, 26], [42, 20], [34, 40]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(bx - 2, by - 2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444';
    });
    ctx.restore();
}

function drawChristmasLiveSparkles(ctx, W, H, animPhase) {
    if (typeof drawGlitterStar !== 'function') return;
    const pts = [
        [92, 175, 17, '#FACC15', 'rgba(250, 204, 21, 0.95)', 0.2],
        [W - 94, 185, 19, '#FFFFFF', 'rgba(250, 204, 21, 0.95)', 1.6],
        [118, H * 0.44, 15, '#FEF08A', 'rgba(254, 240, 138, 0.9)', 3.0],
        [W - 110, H * 0.56, 16, '#FFFFFF', 'rgba(250, 204, 21, 0.92)', 4.3],
        [108, H - 205, 16, '#FACC15', 'rgba(250, 204, 21, 0.92)', 2.2],
        [W - 102, H - 195, 17, '#FEF08A', 'rgba(255, 255, 255, 0.9)', 5.1]
    ];
    pts.forEach(([x, y, r, fill, glow, ph]) => drawGlitterStar(ctx, x, y, r, fill, glow, ph, animPhase));
}

function drawThemePhotoSlot(ctx, tmp, slot, themeId, isKoreanFourCut) {
    const idx = slot.idx || 0;
    ctx.save();

    if (themeId === 'sakura_pink') {
        // HEART-SHAPED PHOTO WINDOWS (하트네컷!)
        const hw = slot.w;
        const hh = isKoreanFourCut ? slot.h : Math.min(slot.h, slot.w * 1.12);
        const hx = slot.x;
        const hy = slot.y + (slot.h - hh) / 2;

        // Soft dreamy shadow behind heart
        ctx.save();
        ctx.shadowColor = 'rgba(219, 39, 119, 0.24)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#FFFFFF';
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.fill();
        ctx.restore();

        // Clip photo inside heart
        ctx.save();
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        // Double white + hot-pink outline around heart window
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 8;
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.stroke();

        ctx.strokeStyle = '#FF69B4';
        ctx.lineWidth = 3;
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.stroke();
    } else if (themeId === 'nordic_white') {
        // TILTED POLAROID SCRAPBOOK FRAMES + DIAGONAL WASHI TAPE!
        const tilts = [-2.1, 1.8, -1.6, 2.0];
        const deg = isKoreanFourCut ? tilts[idx % 4] : -1.1;
        const cx = slot.x + slot.w / 2;
        const cy = slot.y + slot.h / 2;
        const inset = isKoreanFourCut ? 12 : 16;
        const pw = slot.w - inset * 2;
        const ph = slot.h - inset * 2;

        ctx.translate(cx, cy);
        ctx.rotate((deg * Math.PI) / 180);

        // Polaroid white paper card with soft scrapbook drop shadow
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 7;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 26);
        ctx.restore();

        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.strokeRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 26);

        // Crisp undistorted photo inside Polaroid frame
        ctx.save();
        ctx.beginPath();
        ctx.rect(-pw / 2, -ph / 2, pw, ph);
        ctx.clip();
        const pScale = Math.max(pw / slot.w, ph / slot.h);
        const pdw = slot.w * pScale, pdh = slot.h * pScale;
        ctx.drawImage(tmp, -pdw / 2, -pdh / 2, pdw, pdh);
        ctx.restore();

        // Diagonal translucent IKEA-yellow / pastel-sky Washi Tape on one top corner!
        const tapeLeft = idx % 2 === 0;
        ctx.save();
        ctx.translate(tapeLeft ? (-pw / 2 + 26) : (pw / 2 - 26), -ph / 2 - 8);
        ctx.rotate(tapeLeft ? -0.45 : 0.45);
        ctx.fillStyle = tapeLeft ? 'rgba(255, 219, 0, 0.82)' : 'rgba(147, 197, 253, 0.82)';
        ctx.fillRect(-44, -12, 88, 24);
        ctx.strokeStyle = tapeLeft ? 'rgba(0, 88, 163, 0.35)' : 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-44, -12, 88, 24);
        ctx.fillStyle = '#0058A3';
        ctx.font = '900 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SHAKU TAPE', 0, 3.5);
        ctx.restore();
    } else if (themeId === 'deep_sea') {
        // SUBMARINE PORTHOLE / ARCH-ROUNDED WINDOWS + GLOWING CYAN RIM!
        const r = Math.min(slot.w, slot.h) * (isKoreanFourCut ? 0.32 : 0.14);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(slot.x + 6, slot.y + 4, slot.w - 12, slot.h - 8, r);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        // Double cyan + ice-white submarine porthole frame
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(slot.x + 6, slot.y + 4, slot.w - 12, slot.h - 8, r);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.90)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(slot.x + 12, slot.y + 10, slot.w - 24, slot.h - 20, Math.max(8, r - 6));
        ctx.stroke();
    } else if (themeId === 'vintage_black') {
        // 35MM CINEMA FILM FRAME INSET BETWEEN SPROCKET RAILS (zero aspect distortion!)
        const railInset = isKoreanFourCut ? 22 : 24;
        const fx = slot.x + railInset;
        const fw = slot.w - railInset * 2;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(fx, slot.y, fw, slot.h, 2);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        // Crisp film gate thin white/amber border
        ctx.strokeStyle = 'rgba(255, 219, 0, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(fx, slot.y, fw, slot.h);

        // Amber Kodak-style exposure number beside each frame
        if (isKoreanFourCut) {
            ctx.fillStyle = '#FFDB00';
            ctx.font = '900 13px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`◄ ${idx + 1}A`, fx + 8, slot.y + 20);
        }
    } else if (themeId === 'christmas_xmas') {
        // NORDIC CHRISTMAS GIFT / SNOWGLOBE ROUNDED FRAME WITH GOLD & CANDY-RED TRIM!
        const r = isKoreanFourCut ? 18 : 24;
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(slot.x + 2, slot.y + 2, slot.w - 4, slot.h - 4, r);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(slot.x + 6, slot.y + 6, slot.w - 12, slot.h - 12, Math.max(8, r - 4));
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        // Double Festive Gold + Candy-Red border
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.roundRect(slot.x + 4, slot.y + 4, slot.w - 8, slot.h - 8, r - 2);
        ctx.stroke();

        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(slot.x + 9, slot.y + 9, slot.w - 18, slot.h - 18, Math.max(6, r - 6));
        ctx.stroke();

        // Tiny festive holly berries on alternating top corner
        const hx = idx % 2 === 0 ? (slot.x + 18) : (slot.x + slot.w - 18);
        const hy = slot.y + 16;
        ctx.fillStyle = '#16A34A';
        ctx.beginPath(); ctx.ellipse(hx - 7, hy, 8, 4, -0.45, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 7, hy, 8, 4, 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.arc(hx, hy + 2, 4, 0, Math.PI * 2); ctx.fill();
    } else {
        // IKEA_TAG: Crisp authentic Korean Life4Cut rectangular window with micro white border
        const r = isKoreanFourCut ? 4 : 14;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(slot.x, slot.y, slot.w, slot.h, r);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        ctx.strokeStyle = isKoreanFourCut ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 88, 163, 0.12)';
        ctx.lineWidth = isKoreanFourCut ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(slot.x, slot.y, slot.w, slot.h, r);
        ctx.stroke();
    }
    ctx.restore();
}

const themePreviewCache = {};

function getThemePreviewDataURL(themeId) {
    if (themePreviewCache[themeId]) return themePreviewCache[themeId];
    // Render authentic 1/10-scale miniature 9:16 poster preview showcasing each theme's DISTINCT layout shape!
    const tw = 108, th = 192;
    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.scale(0.1, 0.1);

    drawStoryOuterWallpaper(ctx, 1080, 1920, themeId);

    const cx = 296, cy = 148, cw = 488, ch = 1624;
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.30)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fill();
    ctx.restore();

    const isDark = drawCardBackdrop(ctx, cx, cy, cw, ch, themeId, 8, true);

    // Draw 4 DISTINCT theme-specific slot shapes in the centered miniature thumbnail!
    for (let i = 0; i < 4; i++) {
        const sx = cx + 22, sy = cy + 48 + i * 342, sw = cw - 44, sh = 326;
        if (themeId === 'sakura_pink') {
            ctx.fillStyle = '#FFFFFF';
            buildHeartPath(ctx, sx, sy, sw, sh);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 182, 219, 0.65)';
            buildHeartPath(ctx, sx + 14, sy + 14, sw - 28, sh - 28);
            ctx.fill();
            ctx.strokeStyle = '#FF4D9D';
            ctx.lineWidth = 10;
            buildHeartPath(ctx, sx, sy, sw, sh);
            ctx.stroke();
        } else if (themeId === 'nordic_white') {
            ctx.save();
            ctx.translate(sx + sw / 2, sy + sh / 2);
            ctx.rotate(((i % 2 === 0 ? -3 : 3) * Math.PI) / 180);
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(-sw / 2 + 24, -sh / 2 + 20, sw - 48, sh - 40);
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 10;
            ctx.strokeRect(-sw / 2 + 12, -sh / 2 + 10, sw - 24, sh - 12);
            ctx.fillStyle = '#FFDB00';
            ctx.fillRect(-sw / 2 + 18, -sh / 2 - 4, 110, 34);
            ctx.restore();
        } else if (themeId === 'deep_sea') {
            ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.roundRect(sx + 12, sy + 10, sw - 24, sh - 20, 110);
            ctx.fill();
            ctx.stroke();
        } else if (themeId === 'vintage_black') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.strokeStyle = '#FFDB00';
            ctx.lineWidth = 8;
            ctx.fillRect(sx + 30, sy + 8, sw - 60, sh - 16);
            ctx.strokeRect(sx + 30, sy + 8, sw - 60, sh - 16);
        } else if (themeId === 'christmas_xmas') {
            ctx.fillStyle = 'rgba(255, 250, 240, 0.35)';
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.roundRect(sx + 6, sy + 6, sw - 12, sh - 12, 24);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.roundRect(sx + 16, sy + 16, sw - 32, sh - 32, 16);
            ctx.stroke();
        } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.roundRect(sx, sy, sw, sh, 6);
            ctx.fill();
            ctx.stroke();
        }
    }

    // Mini integrated yellow IKEA Shark Logo block inside strip footer (no separate floating side tag!)
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(cx + cw - 170, cy + ch - 180, 142, 128, 12);
    ctx.fill();
    ctx.fillStyle = '#0058A3';
    ctx.beginPath();
    ctx.arc(cx + cw - 99, cy + ch - 122, 30, 0, Math.PI * 2);
    ctx.fill();

    // Mini bottom-center pill indicator
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(310, 1810, 460, 56, 28);
    ctx.fill();

    ctx.restore();
    const url = c.toDataURL('image/png');
    themePreviewCache[themeId] = url;
    return url;
}

const THEME_SHORT_NAMES = {
    ikea_tag: '經典藍黃',
    nordic_white: '拍立得手帳',
    deep_sea: '深海潛艇',
    sakura_pink: '心心甜美',
    vintage_black: '型格菲林',
    christmas_xmas: '聖誕派對'
};

function renderEditorThemeButtons() {
    const el = document.getElementById('editorThemeGrid');
    if (!el) return;
    el.innerHTML = THEMES.map(th => {
        const active = currentTheme === th.id;
        const fullName = getThemeName(th);
        const shortName = getThemeShortName(th);
        return `
            <button onclick="setTheme('${th.id}')" title="${fullName}" class="p-1 sm:p-1.5 rounded-2xl border transition-all active:scale-95 flex flex-col items-center gap-1 ${
                active
                    ? 'bg-gradient-to-b from-pink-100/95 to-white border-[#FF4D9D] ring-2 ring-[#FF4D9D]/45 shadow-md'
                    : 'bg-white/80 border-ikeaBlue/12 hover:bg-white shadow-sm'
            }">
                <div class="relative w-full aspect-[9/16] max-w-[60px] rounded-xl overflow-hidden shadow-sm border border-white/85">
                    <img src="${getThemePreviewDataURL(th.id)}" alt="${fullName}" class="w-full h-full object-cover pointer-events-none">
                    ${active ? '<span class="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF4D9D] text-white text-[9px] font-black flex items-center justify-center shadow">✓</span>' : ''}
                </div>
                <span class="text-[10px] font-black leading-tight text-center truncate w-full ${active ? 'text-[#E11D74]' : 'text-ikeaBlue'}">${shortName}</span>
            </button>
        `;
    }).join('');
}

function setTheme(themeId) {
    currentTheme = themeId;
    renderEditorThemeButtons();
    renderEditorCanvas(true);
}

function setCurrency(cur) {
    const input = document.getElementById('inputCurrency');
    if (input) input.value = cur;
    document.querySelectorAll('#currencyPillGroup .cur-pill').forEach(btn => {
        const active = btn.dataset.cur === cur;
        btn.className = active
            ? 'cur-pill px-2 py-1.5 rounded-lg text-[11px] font-black bg-ikeaBlue text-ikeaYellow shadow-sm transition-all'
            : 'cur-pill px-2 py-1.5 rounded-lg text-[11px] font-black text-slate-600 transition-all';
    });
    renderEditorCanvas(true);
}

function onPriceTagToggleChange() {
    const checked = document.getElementById('togglePriceTag').checked;
    const wrap = document.getElementById('priceTagFieldsWrap');
    if (wrap) {
        wrap.classList.toggle('opacity-45', !checked);
        wrap.classList.toggle('pointer-events-none', !checked);
    }
    renderEditorCanvas(true);
}

function setQuickPrice(val) {
    document.getElementById('inputPrice').value = val;
    renderEditorCanvas(true);
}

function drawCardBackdrop(ctx, x, y, w, h, themeId, radius = 0, isKoreanStrip = false) {
    // In Korean 4-cut mode, ikea_tag uses iconic IKEA Royal Blue strip paper; in Single mode it stays classic clean white
    const isDark = isKoreanStrip
        ? (themeId === 'ikea_tag' || themeId === 'deep_sea' || themeId === 'vintage_black' || themeId === 'christmas_xmas')
        : (themeId === 'deep_sea' || themeId === 'vintage_black' || themeId === 'christmas_xmas');

    ctx.save();
    if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
        ctx.clip();
    }

    if (isKoreanStrip) {
        // Authentic Korean Life4Cut (인생네컷 / Photoism / Haru Film) colored photo paper strip
        if (themeId === 'ikea_tag') {
            ctx.fillStyle = '#0058A3';
            ctx.fillRect(x, y, w, h);
            // Subtle IKEA yellow top micro-accent line
            ctx.fillStyle = '#FFDB00';
            ctx.fillRect(x, y, w, 7);
            ctx.fillStyle = '#FFDB00';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('SHAKU FOUR CUT   ·   인생네컷   ·   🇸🇪', x + w / 2, y + 32);
        } else if (themeId === 'nordic_white') {
            ctx.fillStyle = '#FAF8F4';
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#0058A3';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('SHAKU SCRAPBOOK   ·   인생네컷   ·   POLAROID', x + w / 2, y + 30);
        } else if (themeId === 'deep_sea') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#072A44');
            g.addColorStop(1, '#0C4A6E');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#7DD3FC';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('SUBMARINE SHAKU   ·   인생네컷   ·   🌊', x + w / 2, y + 30);
        } else if (themeId === 'sakura_pink') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#FFE4F0');
            g.addColorStop(1, '#FBCFE8');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#DB2777';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('💖 HEART FOUR CUT   ·   하트네컷   ·   SHAKU', x + w / 2, y + 30);
        } else if (themeId === 'christmas_xmas') {
            // NORDIC EVERGREEN PINE CHRISTMAS STRIP + CANDY-RED RIBBON + GLOWING FAIRY LIGHTS!
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#14532D');
            g.addColorStop(0.55, '#0F3D24');
            g.addColorStop(1, '#092A19');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#DC2626';
            ctx.fillRect(x, y, w, 9);
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(x, y + 9, w, 3.5);
            drawChristmasFairyString(ctx, x + 10, y + 14, x + w - 10, 10, w > 600 ? 11 : 7, 0.72);
            ctx.fillStyle = '#FEF08A';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('🎄 MERRY SHAKUMAS   ·   인생네컷   ·   ❄️', x + w / 2, y + 36);
        } else { // vintage_black (35mm Cool Street Film Strip with real sprocket holes!)
            ctx.fillStyle = '#121215';
            ctx.fillRect(x, y, w, h);
            drawVintageFilmSprockets(ctx, x, y, w, h);
            ctx.fillStyle = '#FFDB00';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('35MM  SHAKU 400   ·   인생네컷   ·   COOL', x + w / 2, y + 30);
        }

        // Subtle crisp printed photo paper inner edge sheen
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.08)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    } else {
        if (themeId === 'ikea_tag') {
            ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#0058A3'; ctx.fillRect(x, y, w, 14);
            ctx.fillStyle = '#FFDB00'; ctx.fillRect(x, y + 14, w, 8);
            ctx.fillStyle = '#0058A3'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🇸🇪 SHAKU PHOTO STUDIO · IKEA 鯊魚影相館', x + w / 2, y + 50);
        } else if (themeId === 'nordic_white') {
            ctx.fillStyle = '#F8FAFC'; ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 10; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
            ctx.fillStyle = '#334155'; ctx.font = `900 ${Math.round(Math.min(26, w * 0.034))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🤍 NORDIC MINIMAL · SHAKU STUDIO', x + w / 2, y + 48);
        } else if (themeId === 'deep_sea') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#0284C7'); g.addColorStop(1, '#003B73');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#FFDB00'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🌊 DEEP SEA SHAKU PARTY', x + w / 2, y + 46);
        } else if (themeId === 'sakura_pink') {
            ctx.fillStyle = '#FCE7F3'; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#DB2777'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🌸 SAKURA SHAKU CLUB ✨', x + w / 2, y + 48);
        } else if (themeId === 'christmas_xmas') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#14532D');
            g.addColorStop(0.55, '#0F3D24');
            g.addColorStop(1, '#092A19');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#DC2626'; ctx.fillRect(x, y, w, 14);
            ctx.fillStyle = '#FACC15'; ctx.fillRect(x, y + 14, w, 5);
            drawChristmasFairyString(ctx, x + 24, y + 20, x + w - 24, 16, 12, 0.72);
            ctx.fillStyle = '#FEF08A'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🎄 MERRY SHAKUMAS · IKEA 聖誕影相館 ❄️', x + w / 2, y + 66);
        } else { // vintage_black (35mm Street Film)
            ctx.fillStyle = '#121215'; ctx.fillRect(x, y, w, h);
            drawVintageFilmSprockets(ctx, x, y, w, h);
            ctx.fillStyle = '#FFDB00'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🎞️ 35MM SHAKU 400 · COOL FILM', x + w / 2, y + 48);
        }
    }
    ctx.restore();
    return isDark;
}

function drawKoreanStripFrameDecor(ctx, slots, themeId, isDark, layout) {
    // 5 COMPLETELY DISTINCT theme-matched sticker & IKEA shark decorations on the photo strip!
    const todayDot = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');
    const is1x4 = layout === '1x4';

    ctx.save();
    if (themeId === 'sakura_pink') {
        // HEART-CUT SWEET THEME: Heart-Shaku, ribbon bows, floating pink hearts & glossy sparkles!
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'heart_shark', x: (slots[0].x + slots[0].w - 22) / 1080, y: (slots[0].y + 26) / 1920, scale: is1x4 ? 0.50 : 0.44, rot: 14 }, 1080, 1920, false);
            drawCuteBow(ctx, slots[0].x + 28, slots[0].y + 22, 34, '#FF4D9D', '#FFFFFF');
        }
        if (slots[1]) {
            drawCuteBow(ctx, slots[1].x + slots[1].w - 28, slots[1].y + 22, 32, '#FF85C0', '#FFFFFF');
            drawSparkleStar(ctx, slots[1].x + 20, slots[1].y + slots[1].h - 22, 12, '#FFFFFF', '#FF4D9D');
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'pink_heart', x: (slots[2].x + 26) / 1080, y: (slots[2].y + 24) / 1920, scale: 0.34, rot: -16 }, 1080, 1920, false);
            drawSparkleStar(ctx, slots[2].x + slots[2].w - 24, slots[2].y + slots[2].h - 22, 13, '#FF4D9D', '#FFFFFF');
        }
        if (slots[3]) {
            drawCuteBow(ctx, slots[3].x + 28, slots[3].y + slots[3].h - 22, 30, '#FF4D9D', '#FFFFFF');
        }
    } else if (themeId === 'nordic_white') {
        // POLAROID SCRAPBOOK THEME: Swedish Meatballs, Crown, peeking Shaku & hand-drawn stars!
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'meatballs', x: (slots[0].x + slots[0].w - 24) / 1080, y: (slots[0].y + slots[0].h - 18) / 1920, scale: 0.42, rot: 10 }, 1080, 1920, false);
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'cute_crown', x: (slots[1].x + 28) / 1080, y: (slots[1].y + 20) / 1920, scale: 0.38, rot: -15 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawPureCanvasShark === 'function') {
            ctx.save();
            ctx.translate(slots[2].x + slots[2].w - 24, slots[2].y + 24);
            ctx.rotate(0.18);
            drawPureCanvasShark(ctx, 0, 0, is1x4 ? 38 : 34, 'normal');
            ctx.restore();
        }
        if (slots[3]) {
            drawSparkleStar(ctx, slots[3].x + 24, slots[3].y + slots[3].h - 24, 11, '#FFDB00', '#0058A3');
        }
    } else if (themeId === 'deep_sea') {
        // SUBMARINE PORTHOLE THEME: Rising translucent ocean bubbles & playful swimming sharks!
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'bubbles', x: (slots[0].x + 26) / 1080, y: (slots[0].y + 26) / 1920, scale: 0.46, rot: 0 }, 1080, 1920, false);
            drawPureCanvasShark(ctx, slots[0].x + slots[0].w - 22, slots[0].y + 26, is1x4 ? 42 : 36, 'normal');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'bubbles', x: (slots[1].x + slots[1].w - 22) / 1080, y: (slots[1].y + slots[1].h - 24) / 1920, scale: 0.48, rot: 12 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawPureCanvasShark === 'function') {
            ctx.save();
            ctx.translate(slots[2].x + 26, slots[2].y + slots[2].h - 24);
            ctx.rotate(-0.2);
            drawPureCanvasShark(ctx, 0, 0, is1x4 ? 40 : 34, 'normal');
            ctx.restore();
        }
        if (slots[3]) {
            drawSparkleStar(ctx, slots[3].x + slots[3].w - 28, slots[3].y + 22, 12, '#7DD3FC');
        }
    } else if (themeId === 'christmas_xmas') {
        // NORDIC CHRISTMAS THEME: Santa Shaku, Reindeer Shaku, Twinkling Tree & Glitter Snowflakes!
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'santa_shark', x: (slots[0].x + slots[0].w - 22) / 1080, y: (slots[0].y + 24) / 1920, scale: is1x4 ? 0.48 : 0.44, rot: 12 }, 1080, 1920, false, 0.72);
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'reindeer_shark', x: (slots[1].x + 26) / 1080, y: (slots[1].y + slots[1].h - 22) / 1920, scale: is1x4 ? 0.46 : 0.42, rot: -10 }, 1080, 1920, false, 0.72);
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'xmas_tree', x: (slots[2].x + slots[2].w - 24) / 1080, y: (slots[2].y + 26) / 1920, scale: 0.44, rot: 8 }, 1080, 1920, false, 0.72);
        }
        if (slots[3] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'snow_sparkle', x: (slots[3].x + slots[3].w - 26) / 1080, y: (slots[3].y + slots[3].h - 24) / 1920, scale: 0.42, rot: 0 }, 1080, 1920, false, 0.72);
        }
    } else if (themeId === 'vintage_black') {
        // COOL 35MM FILM THEME: Sunglasses Shark King & yellow lightning bolts!
        if (slots[0] && typeof drawPureCanvasShark === 'function') {
            ctx.save();
            ctx.translate(slots[0].x + slots[0].w - 34, slots[0].y + 22);
            ctx.rotate(0.14);
            drawPureCanvasShark(ctx, 0, 0, is1x4 ? 42 : 36, 'cool');
            ctx.restore();
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'price_bolt', x: (slots[1].x + 34) / 1080, y: (slots[1].y + slots[1].h - 22) / 1920, scale: 0.36, rot: -12 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'price_bolt', x: (slots[2].x + slots[2].w - 34) / 1080, y: (slots[2].y + 24) / 1920, scale: 0.34, rot: 14 }, 1080, 1920, false);
        }
    } else {
        // IKEA_TAG CLASSIC BLUE/YELLOW LIFE4CUT: Peeking Shaku, FRAKTA bag & mini SHAKU tag!
        if (slots[0] && typeof drawPureCanvasShark === 'function') {
            ctx.save();
            ctx.translate(slots[0].x + slots[0].w - 22, slots[0].y + 18);
            ctx.rotate(0.22);
            drawPureCanvasShark(ctx, 0, 0, is1x4 ? 42 : 36, 'normal');
            ctx.restore();
            drawSparkleStar(ctx, slots[0].x + 18, slots[0].y + 18, 10, '#FFDB00');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'frakta_bag', x: (slots[1].x + 28) / 1080, y: (slots[1].y + slots[1].h - 16) / 1920, scale: 0.38, rot: -12 }, 1080, 1920, false);
            drawSparkleStar(ctx, slots[1].x + slots[1].w - 18, slots[1].y + slots[1].h - 18, 9, '#FFDB00');
        }
        if (slots[2]) {
            ctx.save();
            ctx.translate(slots[2].x + slots[2].w - 26, slots[2].y + 14);
            ctx.rotate(-0.16);
            ctx.fillStyle = '#FFDB00';
            ctx.strokeStyle = '#0058A3';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-20, -10, 40, 20, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#0058A3';
            ctx.font = '900 9px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('SHAKU', 0, 3);
            ctx.restore();
        }
    }
    ctx.restore();
}

function drawSparkleStar(ctx, cx, cy, r, fill, stroke = null) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r * 0.82, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r * 0.82, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    ctx.restore();
}

function drawStoryOuterWallpaper(ctx, W, H, themeId) {
    // Silky, dot-free Y2K Purikura x Nordic editorial mesh backdrop
    const g = ctx.createLinearGradient(0, 0, W * 0.85, H);
    let orbs = [];
    let ribbonColor = 'rgba(255, 255, 255, 0.14)';
    let borderStroke = 'rgba(255, 255, 255, 0.24)';
    let starA = '#FFDB00', starB = '#FF8EC7';

    if (themeId === 'ikea_tag') {
        // Soft Nordic Sky-Cream pastel poster so the IKEA Royal Blue Korean 4-cut strip pops with maximum contrast!
        g.addColorStop(0, '#E3F0FF');
        g.addColorStop(0.52, '#F4F9FF');
        g.addColorStop(1, '#FFF9DE');
        orbs = [
            { x: W * 0.86, y: H * 0.14, r: 460, c0: 'rgba(255, 219, 0, 0.30)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.14, y: H * 0.28, r: 440, c0: 'rgba(56, 152, 255, 0.18)', c1: 'rgba(56, 152, 255, 0)' },
            { x: W * 0.84, y: H * 0.84, r: 480, c0: 'rgba(255, 162, 210, 0.24)', c1: 'rgba(255, 162, 210, 0)' }
        ];
        ribbonColor = 'rgba(0, 88, 163, 0.10)';
        borderStroke = 'rgba(0, 88, 163, 0.18)';
        starA = '#0058A3'; starB = '#FF4D9D';
    } else if (themeId === 'nordic_white') {
        // Signature Dreamy IKEA Blue outer poster paired with Haru Film crisp white strip!
        g.addColorStop(0, '#00488F');
        g.addColorStop(0.48, '#0B69C7');
        g.addColorStop(1, '#003770');
        orbs = [
            { x: W * 0.88, y: H * 0.14, r: 460, c0: 'rgba(255, 219, 0, 0.28)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.12, y: H * 0.26, r: 420, c0: 'rgba(255, 130, 198, 0.24)', c1: 'rgba(255, 130, 198, 0)' },
            { x: W * 0.82, y: H * 0.84, r: 520, c0: 'rgba(96, 185, 255, 0.28)', c1: 'rgba(96, 185, 255, 0)' }
        ];
        ribbonColor = 'rgba(255, 255, 255, 0.14)';
        borderStroke = 'rgba(255, 255, 255, 0.24)';
        starA = '#FFDB00'; starB = '#FF8EC7';
    } else if (themeId === 'deep_sea') {
        g.addColorStop(0, '#D8F1FF');
        g.addColorStop(0.5, '#EBF8FF');
        g.addColorStop(1, '#E0E7FF');
        orbs = [
            { x: W * 0.84, y: H * 0.18, r: 480, c0: 'rgba(56, 189, 248, 0.28)', c1: 'rgba(56, 189, 248, 0)' },
            { x: W * 0.18, y: H * 0.72, r: 460, c0: 'rgba(99, 102, 241, 0.18)', c1: 'rgba(99, 102, 241, 0)' }
        ];
        ribbonColor = 'rgba(3, 105, 161, 0.12)';
        borderStroke = 'rgba(3, 105, 161, 0.20)';
        starA = '#0284C7'; starB = '#FFDB00';
    } else if (themeId === 'sakura_pink') {
        g.addColorStop(0, '#FFF5F9');
        g.addColorStop(0.52, '#FFE6F2');
        g.addColorStop(1, '#FFFBF0');
        orbs = [
            { x: W * 0.86, y: H * 0.14, r: 460, c0: 'rgba(255, 255, 255, 0.70)', c1: 'rgba(255, 255, 255, 0)' },
            { x: W * 0.15, y: H * 0.68, r: 460, c0: 'rgba(255, 219, 0, 0.20)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.80, y: H * 0.86, r: 440, c0: 'rgba(244, 114, 182, 0.26)', c1: 'rgba(244, 114, 182, 0)' }
        ];
        ribbonColor = 'rgba(219, 39, 119, 0.10)';
        borderStroke = 'rgba(219, 39, 119, 0.18)';
        starA = '#EC4899'; starB = '#FFDB00';
    } else if (themeId === 'christmas_xmas') {
        // Rich Festive Velvet Crimson-Red & Champagne-Gold Christmas Backdrop (makes Pine Green 4-cut strip pop!)
        g.addColorStop(0, '#B91C1C');
        g.addColorStop(0.48, '#991B1B');
        g.addColorStop(1, '#630E18');
        orbs = [
            { x: W * 0.50, y: H * 0.46, r: 640, c0: 'rgba(250, 204, 21, 0.24)', c1: 'rgba(250, 204, 21, 0)' },
            { x: W * 0.86, y: H * 0.16, r: 460, c0: 'rgba(254, 240, 138, 0.30)', c1: 'rgba(254, 240, 138, 0)' },
            { x: W * 0.14, y: H * 0.24, r: 440, c0: 'rgba(34, 197, 94, 0.20)', c1: 'rgba(34, 197, 94, 0)' },
            { x: W * 0.16, y: H * 0.84, r: 460, c0: 'rgba(250, 204, 21, 0.24)', c1: 'rgba(250, 204, 21, 0)' },
            { x: W * 0.84, y: H * 0.86, r: 480, c0: 'rgba(22, 163, 74, 0.24)', c1: 'rgba(22, 163, 74, 0)' }
        ];
        ribbonColor = 'rgba(254, 240, 138, 0.22)';
        borderStroke = 'rgba(250, 204, 21, 0.48)';
        starA = '#FFDB00'; starB = '#FFFFFF';
    } else { // vintage_black (Warm Korean Photoism stone-cream outer poster)
        g.addColorStop(0, '#F3F1EC');
        g.addColorStop(0.52, '#E7E3DB');
        g.addColorStop(1, '#DDD7CC');
        orbs = [
            { x: W * 0.84, y: H * 0.16, r: 460, c0: 'rgba(255, 219, 0, 0.18)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.18, y: H * 0.78, r: 440, c0: 'rgba(180, 150, 120, 0.16)', c1: 'rgba(180, 150, 120, 0)' }
        ];
        ribbonColor = 'rgba(24, 24, 27, 0.08)';
        borderStroke = 'rgba(24, 24, 27, 0.16)';
        starA = '#18181B'; starB = '#D97706';
    }

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Dreamy radial aura light orbs (zero dots!)
    orbs.forEach(o => {
        const rg = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        rg.addColorStop(0, o.c0);
        rg.addColorStop(1, o.c1);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
    });

    // Silky sweeping editorial ribbon arcs
    ctx.save();
    ctx.strokeStyle = ribbonColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-60, H * 0.24);
    ctx.bezierCurveTo(W * 0.35, H * 0.14, W * 0.68, H * 0.34, W + 60, H * 0.22);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-60, H * 0.78);
    ctx.bezierCurveTo(W * 0.32, H * 0.86, W * 0.72, H * 0.68, W + 60, H * 0.76);
    ctx.stroke();

    // Delicate inset editorial poster frame line
    ctx.strokeStyle = borderStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(26, 26, W - 52, H - 52, 34);
    ctx.stroke();
    ctx.restore();

    // Thoughtful Y2K 4-point sparkles in corners (+ delicate Nordic snowflakes for Christmas!)
    drawSparkleStar(ctx, 84, 96, 18, starA);
    drawSparkleStar(ctx, 114, 126, 10, starB);
    drawSparkleStar(ctx, W - 82, 104, 20, starB, 'rgba(255,255,255,0.65)');
    drawSparkleStar(ctx, W - 116, 140, 11, starA);
    drawSparkleStar(ctx, 88, H - 108, 16, starB);
    drawSparkleStar(ctx, W - 84, H - 96, 14, starA);

    if (themeId === 'christmas_xmas') {
        // Festive Evergreen Corner Garlands, Top Fairy-Light Arch, Hanging Baubles & Floating Snowflakes!
        drawChristmasPineBough(ctx, 22, 22, false, 1.08);
        drawChristmasPineBough(ctx, W - 22, 22, true, 1.08);
        drawChristmasFairyString(ctx, 110, 32, W - 110, 28, 15, 0.72);
        drawChristmasOrnament(ctx, 116, 138, 26, '#FACC15', 52);
        drawChristmasOrnament(ctx, W - 116, 146, 26, '#38BDF8', 58);

        if (typeof drawSnowflakeCrystal === 'function') {
            drawSnowflakeCrystal(ctx, 136, 300, 26, '#FFFFFF', 'rgba(254, 240, 138, 0.45)', 2.4);
            drawSnowflakeCrystal(ctx, W - 134, 320, 24, '#FFFFFF', 'rgba(125, 211, 252, 0.45)', 2.2);
            drawSnowflakeCrystal(ctx, 128, H - 300, 24, '#FFFFFF', 'rgba(254, 240, 138, 0.45)', 2.2);
            drawSnowflakeCrystal(ctx, W - 124, H - 280, 28, '#FFFFFF', 'rgba(125, 211, 252, 0.45)', 2.4);
        }
        // Bottom-corner pine sprigs & holiday presents flanking the bottom badge
        drawChristmasGiftBox(ctx, 118, H - 116, 68, '#15803D', '#FACC15', -0.14);
        drawChristmasGiftBox(ctx, W - 118, H - 116, 68, '#2563EB', '#FACC15', 0.14);
    }
}

function drawBottomCenterPill(ctx, W, pillY, todayStr, themeId = 'ikea_tag') {
    const pillW = 504, pillH = 52;
    const pillX = (W - pillW) / 2;
    const isXmas = themeId === 'christmas_xmas';
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    const pg = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
    if (isXmas) {
        pg.addColorStop(0, '#DC2626');
        pg.addColorStop(0.55, '#B91C1C');
        pg.addColorStop(1, '#15803D');
    } else {
        pg.addColorStop(0, '#FFDB00');
        pg.addColorStop(0.55, '#FFF3A1');
        pg.addColorStop(1, '#FFD1E8');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 26);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = isXmas ? '#FACC15' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = isXmas ? 2.5 : 2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 26);
    ctx.stroke();
    ctx.fillStyle = isXmas ? '#FEF08A' : '#0058A3';
    ctx.textAlign = 'center';
    ctx.font = '900 22px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
    const isEn = typeof uiLang !== 'undefined' && uiLang === 'en';
    const label = isXmas
        ? (isEn ? `🎄 MERRY SHAKUMAS × IKEA XMAS · ${todayStr}` : `🎄 MERRY SHAKUMAS × IKEA 聖誕四格 · ${todayStr}`)
        : (isEn ? `🇸🇪 SHAKU 4-CUT × IKEA SHARK · ${todayStr}` : `🇸🇪 인생네컷 × IKEA 鯊魚四格 · ${todayStr}`);
    ctx.fillText(label, W / 2, pillY + 34);
    ctx.restore();
}

function drawEditorialPosterDecor(ctx, W, H, themeId, layout, cardX, cardY, cardW, cardH, slots) {
    // nordic_white & christmas_xmas use rich dark outer posters; the other 4 use light Korean pastel outer posters
    const isXmas = themeId === 'christmas_xmas';
    const isLightOuter = themeId !== 'nordic_white' && !isXmas;
    const inkPrimary = isLightOuter
        ? (themeId === 'sakura_pink' ? '#BE185D' : themeId === 'vintage_black' ? '#18181B' : '#0058A3')
        : '#FFFFFF';
    const inkSub = isLightOuter
        ? (themeId === 'vintage_black' ? 'rgba(24, 24, 27, 0.56)' : 'rgba(0, 88, 163, 0.62)')
        : (isXmas ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 255, 255, 0.78)');
    const accentYellow = '#FFDB00';
    const accentPink = isXmas ? '#FACC15' : '#FF4D9D';
    const todayStr = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');

    ctx.save();
    if (layout === '1x4') {
        // Top-center clean cursive "Shaku-cam" title above the centered 1x4 strip
        ctx.save();
        ctx.font = '400 72px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accentPink;
        ctx.fillText('Shaku-cam', W / 2 + 2.5, 110);
        ctx.fillStyle = isLightOuter ? inkPrimary : '#FFFFFF';
        ctx.fillText('Shaku-cam', W / 2, 107);
        ctx.restore();

        // Clean left margin (01/02/03/04 removed as requested!) with balanced corner stars / festive holiday props
        const leftMidX = Math.round(cardX * 0.5);
        drawSparkleStar(ctx, leftMidX, 420, 14, isLightOuter ? '#0058A3' : accentYellow);
        if (isXmas) {
            drawChristmasOrnament(ctx, leftMidX, 620, 30, '#16A34A', 76);
            drawCandyCane(ctx, leftMidX, 940, 96, -0.22);
            if (typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'santa_shark', x: leftMidX / W, y: 1240 / H, scale: 0.58, rot: -10 }, W, H, false, 0.72);
            }
            drawChristmasGiftBox(ctx, leftMidX, 1510, 74, '#FACC15', '#DC2626', 0.10);
        }

        // Right balanced margin: subtle vertical Korean Life4Cut typography + circular stamp seal
        const rightMidX = Math.round(cardX + cardW + (W - (cardX + cardW)) * 0.48);
        if (isXmas) {
            drawChristmasOrnament(ctx, rightMidX, 460, 28, '#FACC15', 64);
            if (typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'xmas_tree', x: rightMidX / W, y: 1030 / H, scale: 0.60, rot: 6 }, W, H, false, 0.72);
            }
            drawCandyCane(ctx, rightMidX, 1525, 88, 0.24);
        }
        ctx.save();
        ctx.translate(rightMidX, isXmas ? 740 : 760);
        ctx.rotate(Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.24)' : (isXmas ? 'rgba(254, 240, 138, 0.45)' : 'rgba(255, 255, 255, 0.26)');
        ctx.font = '900 20px Inter, sans-serif';
        ctx.fillText(isXmas ? 'MERRY  SHAKUMAS   ×   NORDIC  HOLIDAY  EDITION' : 'KOREAN  LIFE4CUT   ×   IKEA  SHARK  EDITION', 0, 8);
        ctx.restore();

        ctx.save();
        ctx.translate(rightMidX, 1300);
        ctx.rotate(-0.14);
        ctx.strokeStyle = isLightOuter ? 'rgba(0, 88, 163, 0.34)' : (isXmas ? 'rgba(250, 204, 21, 0.75)' : 'rgba(255, 219, 0, 0.58)');
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 49, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.62)' : (isXmas ? 'rgba(254, 240, 138, 0.92)' : 'rgba(255, 219, 0, 0.85)');
        ctx.textAlign = 'center';
        ctx.font = '900 12px Inter, sans-serif';
        ctx.fillText(isXmas ? '🎄 MERRY XMAS 🎄' : '★ 인생네컷 ★', 0, -10);
        ctx.font = '900 17px Inter, sans-serif';
        ctx.fillText('SHAKU', 0, 11);
        ctx.font = '800 11px Inter, sans-serif';
        ctx.fillText(isXmas ? 'NORTH POLE' : 'SEOUL × HK', 0, 28);
        ctx.restore();

        // Bottom-center glossy pill (unified bottom-center placement!)
        drawBottomCenterPill(ctx, W, 1814, todayStr, themeId);
    } else if (layout === '2x2') {
        // Top-center clean cursive "Shaku-cam" title ONLY (pill moved down to bottom-center!)
        ctx.save();
        ctx.font = '400 88px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accentPink;
        ctx.fillText('Shaku-cam', W / 2 + 3, cardY - 86);
        ctx.fillStyle = isLightOuter ? inkPrimary : '#FFFFFF';
        ctx.fillText('Shaku-cam', W / 2, cardY - 90);
        ctx.restore();

        drawSparkleStar(ctx, cardX + 64, cardY - 115, 16, isLightOuter ? '#0058A3' : accentYellow);
        drawSparkleStar(ctx, cardX + cardW - 64, cardY - 105, 18, accentPink);
        if (isXmas && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'santa_shark', x: (cardX + 95) / W, y: (cardY - 195) / H, scale: 0.62, rot: -10 }, W, H, false, 0.72);
            drawStickerVector(ctx, { type: 'xmas_tree', x: (cardX + cardW - 95) / W, y: (cardY - 195) / H, scale: 0.62, rot: 8 }, W, H, false, 0.72);
            drawCandyCane(ctx, cardX + 120, cardY + cardH + 100, 74, -0.35);
            drawCandyCane(ctx, cardX + cardW - 120, cardY + cardH + 100, 74, 0.35);
        }

        // Bottom-center glossy pill placed right at the very bottom center (aligned with 1x4!)
        drawBottomCenterPill(ctx, W, 1814, todayStr, themeId);
    }
    ctx.restore();
}

function drawIkeaBlueSharkLogo(ctx, cx, cy, size) {
    // Flat monochrome IKEA-Blue (#0058A3) shark brand emblem with yellow (#FFDB00) negative-space cutouts
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);

    // Outer subtle rounded-rect / pill frame hint? Keep clean silhouette like a real brand mark!
    ctx.fillStyle = '#0058A3';

    // Crescent tail fin (left)
    ctx.beginPath();
    ctx.moveTo(-42, 2);
    ctx.quadraticCurveTo(-68, -28, -82, -32);
    ctx.quadraticCurveTo(-70, -6, -68, 4);
    ctx.quadraticCurveTo(-72, 16, -80, 32);
    ctx.quadraticCurveTo(-64, 24, -42, 10);
    ctx.closePath();
    ctx.fill();

    // Iconic dorsal fin (top)
    ctx.beginPath();
    ctx.moveTo(-18, -20);
    ctx.quadraticCurveTo(-6, -56, 12, -52);
    ctx.quadraticCurveTo(6, -34, 18, -22);
    ctx.closePath();
    ctx.fill();

    // Cute chubby shark body facing right
    ctx.beginPath();
    ctx.moveTo(-48, 4);
    ctx.bezierCurveTo(-40, -26, 20, -34, 62, -10);
    ctx.quadraticCurveTo(78, -2, 74, 8);
    ctx.quadraticCurveTo(66, 24, 34, 26);
    ctx.bezierCurveTo(0, 28, -32, 22, -48, 4);
    ctx.closePath();
    ctx.fill();

    // Cute bottom pectoral fin
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-10, 40, -24, 42);
    ctx.quadraticCurveTo(-22, 24, -14, 14);
    ctx.closePath();
    ctx.fill();

    // Yellow negative-space belly highlight curve
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.moveTo(64, 10);
    ctx.quadraticCurveTo(44, 23, 6, 22);
    ctx.quadraticCurveTo(-10, 20, -24, 14);
    ctx.quadraticCurveTo(4, 16, 36, 14);
    ctx.quadraticCurveTo(54, 12, 64, 10);
    ctx.closePath();
    ctx.fill();

    // Cute bright eye cutout
    ctx.beginPath();
    ctx.arc(46, -6, 4.8, 0, Math.PI * 2);
    ctx.fill();
    // Tiny dark-blue pupil sparkle inside eye
    ctx.fillStyle = '#0058A3';
    ctx.beginPath();
    ctx.arc(47.2, -6.5, 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Cheerful smile cutout
    ctx.strokeStyle = '#FFDB00';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(66, 6);
    ctx.quadraticCurveTo(54, 13, 42, 7);
    ctx.stroke();

    // 2 iconic gill slits in yellow cutout
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(22, -6); ctx.quadraticCurveTo(19, 2, 22, 9);
    ctx.moveTo(14, -5); ctx.quadraticCurveTo(11, 2, 14, 8);
    ctx.stroke();

    ctx.restore();
}

function drawMiniQRCode(ctx, x, y, size, color = '#111827') {
    // Crisp deterministic 9x9 mini QR graphic with 3 finder patterns
    const grid = [
        '111010111',
        '101001101',
        '111010111',
        '000101000',
        '101110101',
        '010011010',
        '111010110',
        '101001001',
        '111011101'
    ];
    const cell = size / 9;
    ctx.fillStyle = color;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === '1') {
                ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
        }
    }
}

function drawIkeaYellowSharkBadge(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(12, w * 0.08));
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 88, 163, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Custom IKEA-Blue Shark Logo centered in upper ~60% of yellow block
    drawIkeaBlueSharkLogo(ctx, x + w / 2, y + h * 0.39, Math.min(h * 0.54, w * 0.44));

    // "SHAKU CAM" bold blue brand text right below the shark logo
    ctx.fillStyle = '#0058A3';
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(w * 0.145)}px Inter, sans-serif`;
    ctx.fillText('SHAKU CAM', x + w / 2, y + h * 0.86);
    ctx.restore();
}

function getThemeDateStampText(themeId, todayDot) {
    if (themeId === 'nordic_white') return `POLAROID · ${todayDot}`;
    if (themeId === 'sakura_pink') return `💖 HEART 4CUT · ${todayDot}`;
    if (themeId === 'deep_sea') return `🌊 DEPTH 400M · ${todayDot}`;
    if (themeId === 'christmas_xmas') return `🎄 XMAS EDITION · ${todayDot}`;
    if (themeId === 'vintage_black') {
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        return `'${yy} ${mm} ${dd} · 35MM FILM`;
    }
    return `SHAKU4CUT · ${todayDot}`;
}

function drawBottomBracketDateTag(ctx, x, baselineY, label, color, strokeColor, fontSize = 13) {
    // Draws crisp L-bracket + underline stamp `[ label ]` / `└ label ────` at bottom of card footer
    ctx.save();
    ctx.font = `900 ${fontSize}px Inter, "Noto Sans TC", sans-serif`;
    const textW = ctx.measureText(label).width;
    const padL = 10;
    const lineW = textW + padL + 10;
    const topY = baselineY - fontSize - 3;
    const botY = baselineY + 6;

    // Bracket `[` / `└` + underline rule
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 7, topY);
    ctx.lineTo(x, topY);
    ctx.lineTo(x, botY);
    ctx.lineTo(x + lineW, botY);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + padL, baselineY);
    ctx.restore();
}

function drawIntegratedIkeaFooter(ctx, opts) {
    const {
        cardX, cardY, cardW, cardH, pad, footerH,
        themeId, isDark, layoutMode,
        title, subtitle, currency, price, showPriceTag
    } = opts;

    const yStart = cardY + cardH - footerH + 12;
    const footerPadX = (themeId === 'vintage_black' && layoutMode !== 'single') ? (pad + 22) : pad;
    const innerL = cardX + footerPadX;
    const innerR = cardX + cardW - footerPadX;
    const innerW = innerR - innerL;
    const todayDot = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');
    const bottomDateLabel = getThemeDateStampText(themeId, todayDot);

    const accentColor = isDark ? '#FFDB00' : (themeId === 'sakura_pink' ? '#DB2777' : '#0058A3');
    const mainInk = isDark ? '#FFFFFF' : '#111827';
    const subInk = isDark ? 'rgba(255, 255, 255, 0.78)' : '#475569';
    const qrInk = isDark ? '#FFFFFF' : '#111827';
    const bracketStroke = isDark ? 'rgba(255, 219, 0, 0.72)' : (themeId === 'sakura_pink' ? 'rgba(219, 39, 119, 0.55)' : 'rgba(0, 88, 163, 0.55)');

    // Top divider / ocean wave / festive fairy-light string accent
    if (themeId === 'deep_sea') {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(innerL, yStart + 2);
        for (let wx = 0; wx < innerW; wx += 48) {
            ctx.quadraticCurveTo(innerL + wx + 12, yStart - 6, innerL + wx + 24, yStart + 2);
            ctx.quadraticCurveTo(innerL + wx + 36, yStart + 10, innerL + Math.min(innerW, wx + 48), yStart + 2);
        }
        ctx.stroke();
        ctx.restore();
    } else if (themeId === 'christmas_xmas') {
        drawChristmasFairyString(ctx, innerL, yStart + 1, innerR, 7, innerW > 520 ? 11 : 7, 0.72);
    } else {
        ctx.fillStyle = isDark ? 'rgba(255, 219, 0, 0.55)' : 'rgba(0, 88, 163, 0.22)';
        ctx.fillRect(innerL, yStart, innerW, 2.5);
    }

    const themeKickers = {
        ikea_tag: '인생네컷  ×  IKEA SHAKU',
        nordic_white: 'SHAKU SCRAPBOOK  ·  인생네컷',
        deep_sea: 'SUBMARINE SHAKU  ·  인생네컷 🌊',
        sakura_pink: '하트네컷  ×  HEART SHAKU 💖',
        vintage_black: '35MM SHAKU 400  ·  COOL CUT ⚡',
        christmas_xmas: '🎄 MERRY SHAKUMAS  ·  HOLIDAY CUT ❄️'
    };
    const kicker = layoutMode === 'single'
        ? (themeId === 'christmas_xmas' ? '🎄 MERRY SHAKUMAS · IKEA XMAS' : '🇸🇪 IKEA SHAKU STUDIO')
        : (themeKickers[themeId] || '인생네컷  ×  IKEA SHAKU');

    if (layoutMode === '1x4') {
        // COMPACT INTEGRATED 1x4 FOOTER (444px wide, ~220px tall): zero duplicate floating tag!
        const badgeW = 128, badgeH = 98;
        const badgeX = innerR - badgeW;
        const badgeY = yStart + 14;
        const textMaxW = showPriceTag ? (innerW - badgeW - 14) : (innerW - 110);

        ctx.textAlign = 'left';
        ctx.fillStyle = accentColor;
        ctx.font = '900 13px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText(kicker, innerL, yStart + 28);

        let tSz = 28;
        ctx.fillStyle = mainInk;
        ctx.font = `900 ${tSz}px Inter, "Noto Sans TC", sans-serif`;
        while (tSz > 16 && ctx.measureText(title).width > textMaxW) {
            tSz -= 2;
            ctx.font = `900 ${tSz}px Inter, "Noto Sans TC", sans-serif`;
        }
        ctx.fillText(title, innerL, yStart + 62);

        let subStr = `• ${subtitle}`;
        let sSz = 14;
        ctx.fillStyle = subInk;
        ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        while (sSz > 11 && ctx.measureText(subStr).width > textMaxW) {
            sSz -= 1;
            ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        }
        ctx.fillText(subStr, innerL, yStart + 88);

        if (showPriceTag) {
            // Yellow IKEA Shark Logo Badge (top-right inside strip footer)
            drawIkeaYellowSharkBadge(ctx, badgeX, badgeY, badgeW, badgeH);

            // Middle Row Left: Mini QR Code + ART. 103.735.89
            const qrSz = 44;
            const qrY = yStart + 114;
            drawMiniQRCode(ctx, innerL, qrY, qrSz, qrInk);
            ctx.fillStyle = subInk;
            ctx.textAlign = 'left';
            ctx.font = '800 11px Inter, sans-serif';
            ctx.fillText('ART. 103.735.89', innerL + qrSz + 8, qrY + 18);
            ctx.font = '700 10px Inter, sans-serif';
            ctx.fillText('SHAKU STUDIO', innerL + qrSz + 8, qrY + 35);

            // Middle Row Right: Iconic Bold IKEA Price + Thick Underline Bar
            const priceAreaL = innerL + qrSz + 114;
            const priceAreaW = innerR - priceAreaL;
            let pSz = price.length > 6 ? 28 : 38;
            let cSz = Math.round(pSz * 0.44);
            ctx.font = `900 ${cSz}px Inter, sans-serif`;
            let cW = ctx.measureText(currency).width + 3;
            ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            while (pSz > 18 && cW + ctx.measureText(price).width > priceAreaW) {
                pSz -= 2;
                cSz = Math.max(11, Math.round(pSz * 0.44));
                ctx.font = `900 ${cSz}px Inter, sans-serif`;
                cW = ctx.measureText(currency).width + 3;
                ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            }
            const totalPW = cW + ctx.measureText(price).width;
            const px0 = innerR - totalPW;
            const pBaseY = yStart + 150;

            ctx.fillStyle = mainInk;
            ctx.textAlign = 'left';
            ctx.font = `900 ${cSz}px Inter, sans-serif`;
            ctx.fillText(currency, px0, pBaseY - pSz * 0.42);
            ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            ctx.fillText(price, px0 + cW, pBaseY);

            // Signature IKEA thick underline bar + hairline
            ctx.fillStyle = mainInk;
            ctx.fillRect(px0, pBaseY + 7, totalPW, 5);
            ctx.fillRect(px0, pBaseY + 15, totalPW, 1.5);
        } else {
            // Price tag toggled OFF: clean barcode + cute shark mascot
            const qrSz = 42;
            drawMiniQRCode(ctx, innerL, yStart + 114, qrSz, qrInk);
            ctx.fillStyle = subInk;
            ctx.font = '800 12px Inter, sans-serif';
            ctx.fillText('ART. 103.735.89 · SHAKU STUDIO', innerL + qrSz + 10, yStart + 140);
            if (typeof drawPureCanvasShark === 'function') {
                drawPureCanvasShark(ctx, innerR - 54, yStart + 92, 74, themeId === 'vintage_black' ? 'cool' : 'normal');
            }
        }

        // Bottom-left bracket + underline date stamp (moved down from Photo #4!)
        drawBottomBracketDateTag(
            ctx,
            innerL,
            yStart + footerH - 36,
            bottomDateLabel,
            themeId === 'vintage_black' ? '#FF9E2C' : accentColor,
            bracketStroke,
            13
        );
    } else {
        // WIDE INTEGRATED FOOTER FOR 2x2 (904px wide) & SINGLE (972px wide)
        const badgeW = 178, badgeH = 152;
        const badgeX = innerR - badgeW;
        const badgeY = yStart + 24;

        // Left Info Block (Title, Bullets, QR Code + Article Code + Mini Barcode)
        const leftMaxW = showPriceTag ? Math.round(innerW * 0.42) : Math.round(innerW * 0.72);
        ctx.textAlign = 'left';
        ctx.fillStyle = accentColor;
        ctx.font = '900 18px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText(kicker, innerL, yStart + 30);

        let tSz = 42;
        ctx.fillStyle = mainInk;
        ctx.font = `900 ${tSz}px Inter, "Noto Sans TC", sans-serif`;
        while (tSz > 22 && ctx.measureText(title).width > leftMaxW) {
            tSz -= 2;
            ctx.font = `900 ${tSz}px Inter, "Noto Sans TC", sans-serif`;
        }
        ctx.fillText(title, innerL, yStart + 76);

        let subStr = `• ${subtitle}`;
        let sSz = 18;
        ctx.fillStyle = subInk;
        ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        while (sSz > 13 && ctx.measureText(subStr).width > leftMaxW) {
            sSz -= 1;
            ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        }
        ctx.fillText(subStr, innerL, yStart + 106);

        // Mini QR Code + IKEA Article Number + Barcode
        const qrSz = 50;
        const qrY = yStart + 118;
        drawMiniQRCode(ctx, innerL, qrY, qrSz, qrInk);

        const metaX = innerL + qrSz + 14;
        ctx.fillStyle = mainInk;
        ctx.font = '800 14px Inter, sans-serif';
        ctx.fillText('ART. 103.735.89', metaX, qrY + 15);

        ctx.fillStyle = qrInk;
        const bars = [2, 1, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 3];
        let bx = metaX;
        bars.forEach((bw, idx) => {
            if (idx % 2 === 0) ctx.fillRect(bx, qrY + 24, bw * 2, 22);
            bx += bw * 2 + 2;
        });

        // Bottom-left bracket + underline date stamp right below QR code!
        drawBottomBracketDateTag(
            ctx,
            innerL,
            yStart + footerH - 34,
            bottomDateLabel,
            themeId === 'vintage_black' ? '#FF9E2C' : accentColor,
            bracketStroke,
            15
        );

        if (showPriceTag) {
            // Center-Right Iconic IKEA Bold Price + Thick Underline Bar
            const priceR = badgeX - 28;
            const priceMaxW = Math.max(180, priceR - (innerL + leftMaxW + 18));
            let pSz = price.length > 6 ? 44 : 62;
            let cSz = Math.round(pSz * 0.42);
            ctx.font = `900 ${cSz}px Inter, sans-serif`;
            let cW = ctx.measureText(currency).width + 5;
            ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            while (pSz > 24 && cW + ctx.measureText(price).width > priceMaxW) {
                pSz -= 2;
                cSz = Math.max(14, Math.round(pSz * 0.42));
                ctx.font = `900 ${cSz}px Inter, sans-serif`;
                cW = ctx.measureText(currency).width + 5;
                ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            }
            const totalPW = cW + ctx.measureText(price).width;
            const px0 = priceR - totalPW;
            const pBaseY = yStart + 126;

            ctx.fillStyle = mainInk;
            ctx.textAlign = 'left';
            ctx.font = `900 ${cSz}px Inter, sans-serif`;
            ctx.fillText(currency, px0, pBaseY - pSz * 0.42);
            ctx.font = `900 ${pSz}px Inter, "Noto Sans TC", sans-serif`;
            ctx.fillText(price, px0 + cW, pBaseY);

            // Signature thick IKEA price underline bar + hairline
            ctx.fillStyle = mainInk;
            ctx.fillRect(px0, pBaseY + 12, totalPW, 7);
            ctx.fillRect(px0, pBaseY + 24, totalPW, 2);

            // Far-Right IKEA Yellow Square Shark Logo + "SHAKU CAM"
            drawIkeaYellowSharkBadge(ctx, badgeX, badgeY, badgeW, badgeH);
        } else if (typeof drawPureCanvasShark === 'function') {
            // Price tag toggled OFF: cute shark mascot sits neatly on right of footer
            const sx = innerR - 74;
            const sy = yStart + 104;
            if (themeId === 'sakura_pink' && typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'heart_shark', x: sx / 1080, y: sy / 1920, scale: 0.78, rot: -6 }, 1080, 1920, false);
            } else if (themeId === 'christmas_xmas' && typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'santa_shark', x: sx / 1080, y: sy / 1920, scale: 0.78, rot: -6 }, 1080, 1920, false);
            } else {
                drawPureCanvasShark(ctx, sx, sy, 86, themeId === 'vintage_black' ? 'cool' : 'normal');
            }
        }
    }
}

let _editorBaseCache = null;
let _editorShowSelectionUI = true;
let _editorSparkleRafId = null;
let _editorSparkleLastTs = 0;

function hasEditorLiveAnimation() {
    if (currentTheme === 'christmas_xmas') return true;
    return editorStickers.some(st => typeof isAnimatedStickerType === 'function' && isAnimatedStickerType(st.type));
}

function stopEditorSparkleLoop() {
    if (_editorSparkleRafId) {
        cancelAnimationFrame(_editorSparkleRafId);
        _editorSparkleRafId = null;
    }
}

function paintEditorAnimatedTopLayer(ctx, W, H, showSelectionUI, animPhase) {
    if (currentTheme === 'christmas_xmas') {
        drawChristmasLiveSparkles(ctx, W, H, animPhase);
    }
    editorStickers.forEach(st => drawStickerVector(ctx, st, W, H, showSelectionUI && st.id === selectedStickerId, animPhase));
}

function syncEditorSparkleLoop() {
    const editorScreen = document.getElementById('editorScreen');
    const isVisible = editorScreen && !editorScreen.classList.contains('hidden');
    if (!isVisible || !hasEditorLiveAnimation() || !_editorBaseCache) {
        stopEditorSparkleLoop();
        return;
    }
    if (_editorSparkleRafId) return;

    const tick = (ts) => {
        const scr = document.getElementById('editorScreen');
        if (!scr || scr.classList.contains('hidden') || !hasEditorLiveAnimation() || !_editorBaseCache) {
            _editorSparkleRafId = null;
            return;
        }
        // Smooth ~20fps sparkle loop blitting cached base (<2ms/frame, battery-friendly on iPhone!)
        if (ts - _editorSparkleLastTs >= 50) {
            _editorSparkleLastTs = ts;
            const canvas = document.getElementById('editorCanvas');
            if (canvas && canvas.width === 1080 && canvas.height === 1920) {
                const ctx = canvas.getContext('2d');
                ctx.drawImage(_editorBaseCache, 0, 0);
                paintEditorAnimatedTopLayer(ctx, 1080, 1920, _editorShowSelectionUI, ts / 1000);
            }
        }
        _editorSparkleRafId = requestAnimationFrame(tick);
    };
    _editorSparkleRafId = requestAnimationFrame(tick);
}

function renderEditorCanvas(showSelectionUI = true, targetCanvas = null) {
    const isLivePreview = !targetCanvas;
    const canvas = targetCanvas || document.getElementById('editorCanvas');
    const W = 1080, H = 1920;
    canvas.width = W;
    canvas.height = H;

    // For live preview, build static filtered poster into offscreen _editorBaseCache so sparkle animation never re-runs pixel filters!
    let baseCanvas = canvas;
    if (isLivePreview) {
        if (!_editorBaseCache) {
            _editorBaseCache = document.createElement('canvas');
            _editorBaseCache.width = W;
            _editorBaseCache.height = H;
        }
        baseCanvas = _editorBaseCache;
        _editorShowSelectionUI = showSelectionUI;
    }
    const ctx = baseCanvas.getContext('2d');

    let cardX = 0, cardY = 0, cardW = W, cardH = H;
    let pad = 54, footerH = 260, slots = [];

    if (appMode === 'single') {
        const headerH = 88;
        const slotW = W - pad * 2;
        const slotH = H - headerH - footerH - 24;
        slots = [{ x: pad, y: headerH + 12, w: slotW, h: slotH, idx: 0 }];
    } else if (fourCutLayout === '1x4') {
        // Centered Korean Life4Cut (인생네컷) 1x4 strip with integrated IKEA footer & bracketed bottom date
        pad = 22;
        footerH = 232;
        const gap = 14, headerH = 44;
        const sw = 444, sh = 330;
        cardW = sw + pad * 2;
        cardH = headerH + sh * 4 + gap * 3 + footerH;
        cardX = Math.round((W - cardW) / 2);
        cardY = 138;
        for (let i = 0; i < 4; i++) {
            slots.push({ x: cardX + pad, y: cardY + headerH + i * (sh + gap), w: sw, h: sh, idx: i });
        }
    } else {
        // Centered Korean Life4Cut 2x2 card with integrated IKEA footer & bracketed bottom date
        pad = 28;
        footerH = 248;
        const gap = 16, headerH = 52;
        const sw = 444, sh = 333;
        cardW = pad * 2 + sw * 2 + gap;
        cardH = headerH + sh * 2 + gap + footerH;
        cardX = Math.round((W - cardW) / 2);
        cardY = 428;
        slots = [
            { x: cardX + pad, y: cardY + headerH, w: sw, h: sh, idx: 0 },
            { x: cardX + pad + sw + gap, y: cardY + headerH, w: sw, h: sh, idx: 1 },
            { x: cardX + pad, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 2 },
            { x: cardX + pad + sw + gap, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 3 }
        ];
    }

    // Backdrop: Single fills full 9:16; 4-Cut places crisp Korean Life4Cut paper strip over dreamy 9:16 poster
    let isDark;
    const isKoreanFourCut = appMode !== 'single';
    if (!isKoreanFourCut) {
        isDark = drawCardBackdrop(ctx, 0, 0, W, H, currentTheme, 0, false);
    } else {
        drawStoryOuterWallpaper(ctx, W, H, currentTheme);
        drawEditorialPosterDecor(ctx, W, H, currentTheme, fourCutLayout, cardX, cardY, cardW, cardH, slots);
        ctx.save();
        ctx.shadowColor = currentTheme === 'christmas_xmas' ? 'rgba(250, 204, 21, 0.42)' : 'rgba(15, 23, 42, 0.28)';
        ctx.shadowBlur = 38;
        ctx.shadowOffsetY = 14;
        ctx.fillStyle = currentTheme === 'christmas_xmas' ? '#FACC15' : '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cardX - (currentTheme === 'christmas_xmas' ? 4 : 0), cardY - (currentTheme === 'christmas_xmas' ? 4 : 0), cardW + (currentTheme === 'christmas_xmas' ? 8 : 0), cardH + (currentTheme === 'christmas_xmas' ? 8 : 0), 8);
        ctx.fill();
        ctx.restore();

        isDark = drawCardBackdrop(ctx, cardX, cardY, cardW, cardH, currentTheme, 6, true);
    }

    // Photo Slots rendered with each theme's DISTINCT frame shape (Heart / Polaroid / Porthole / 35mm Film / Classic)
    slots.forEach(slot => {
        const src = capturedCanvases[slot.idx] || capturedCanvases[0];
        const tmp = document.createElement('canvas');
        tmp.width = slot.w; tmp.height = slot.h;
        const tctx = tmp.getContext('2d');
        if (src) {
            const srcRatio = src.width / src.height;
            const slotRatio = slot.w / slot.h;
            if (Math.abs(srcRatio - slotRatio) > 0.02) {
                tctx.save();
                tctx.filter = 'blur(14px) brightness(0.75)';
                const coverScale = Math.max(slot.w / src.width, slot.h / src.height);
                const cw = src.width * coverScale, ch = src.height * coverScale;
                tctx.drawImage(src, (slot.w - cw) / 2, (slot.h - ch) / 2, cw, ch);
                tctx.restore();
            }
            const containScale = Math.min(slot.w / src.width, slot.h / src.height);
            const dw = src.width * containScale, dh = src.height * containScale;
            tctx.drawImage(src, (slot.w - dw) / 2, (slot.h - dh) / 2, dw, dh);
            applyPixelFilter(tctx, slot.w, slot.h, currentFilter);
        } else {
            tctx.fillStyle = '#CBD5E1'; tctx.fillRect(0, 0, slot.w, slot.h);
        }

        drawThemePhotoSlot(ctx, tmp, slot, currentTheme, isKoreanFourCut);
    });

    // Peeking IKEA Shaku shark & Korean doodle accents on the 4-cut frame borders
    if (isKoreanFourCut) {
        drawKoreanStripFrameDecor(ctx, slots, currentTheme, isDark, fourCutLayout);
    }

    // Unified Integrated Footer (merges IKEA Price Tag elements directly into the photo card — zero duplicate tag!)
    const title = document.getElementById('inputTitle').value || 'Shaku 限量版';
    const subtitle = document.getElementById('inputSubtitle').value || '全場最可愛！';
    const currency = document.getElementById('inputCurrency').value || 'HK$';
    const price = document.getElementById('inputPrice').value || '149.90';
    const showPriceTag = document.getElementById('togglePriceTag').checked;

    drawIntegratedIkeaFooter(ctx, {
        cardX, cardY, cardW, cardH, pad, footerH,
        themeId: currentTheme,
        isDark,
        layoutMode: appMode === 'single' ? 'single' : fourCutLayout,
        title, subtitle, currency, price, showPriceTag
    });

    if (isLivePreview) {
        const outCtx = canvas.getContext('2d');
        outCtx.drawImage(_editorBaseCache, 0, 0);
        const phase = (typeof performance !== 'undefined' && performance.now) ? (performance.now() / 1000) : 0.72;
        paintEditorAnimatedTopLayer(outCtx, W, H, showSelectionUI, phase);
        syncEditorSparkleLoop();
    } else {
        paintEditorAnimatedTopLayer(ctx, W, H, false, 0.72);
    }
}

function getCleanExportCanvas() {
    const c = document.createElement('canvas');
    renderEditorCanvas(false, c);
    return c;
}

function downloadFinalPNG() {
    try {
        const c = getCleanExportCanvas();
        const filename = `Shaku-Photo-${Date.now()}.png`;
        c.toBlob(blob => {
            if (!blob) { openSavePreviewModal(); return; }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 8000);
            showToast('已下載靚相！iPhone 用戶亦可用「預覽原圖」長按存！', '⬇️');
        }, 'image/png');
    } catch (e) {
        openSavePreviewModal();
    }
}

function openSavePreviewModal() {
    if (typeof deselectEditorSticker === 'function') deselectEditorSticker();
    const clean = getCleanExportCanvas();
    document.getElementById('savePreviewImg').src = clean.toDataURL('image/png');
    latestExportBlob = null;
    try {
        clean.toBlob(blob => { latestExportBlob = blob; }, 'image/png');
    } catch (e) {}
    const m = document.getElementById('savePreviewModal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

async function shareToInstagram() {
    const filename = `Shaku-Story-9x16-${Date.now()}.png`;
    try {
        let blob = latestExportBlob;
        if (!blob) {
            blob = await new Promise(resolve => getCleanExportCanvas().toBlob(resolve, 'image/png'));
        }
        if (blob && typeof File !== 'undefined' && navigator.share) {
            const file = new File([blob], filename, { type: 'image/png' });
            const shareData = {
                files: [file],
                title: 'Shaku-cam 🦈',
                text: '喺 鯊魚影相館 Shaku-cam 影嘅 9:16 靚相！'
            };
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                await navigator.share(shareData);
                return;
            }
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return;
    }
    downloadFinalPNG();
    showToast('已下載 9:16 靚相！打開 IG Story 直接揀相就 Po 得！', '📸');
}

function closeSavePreviewModal() {
    const m = document.getElementById('savePreviewModal');
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function copyFinalImageToClipboard() {
    try {
        getCleanExportCanvas().toBlob(async blob => {
            if (navigator.clipboard && window.ClipboardItem && blob) {
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                showToast('靚相已複製到剪貼簿！', '📋');
            } else {
                openSavePreviewModal();
            }
        }, 'image/png');
    } catch (e) {
        openSavePreviewModal();
    }
}
