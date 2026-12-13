// ==========================================
// 12. ROSIE RABBIT PHOTO EDITOR & EXPORT (8 CURATED THEMES)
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
        const dy = startY - getClientY(e);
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
    if (typeof updateStickerUndoUI === 'function') updateStickerUndoUI();

    ['sticker', 'filter', 'theme', 'price'].forEach(tabKey => {
        const panel = document.getElementById(`edPanel-${tabKey}`);
        if (panel) panel.classList.toggle('hidden', tabKey !== tab);
        const btn = document.getElementById(`edTab-${tabKey}`);
        if (btn) {
            btn.className = tabKey === tab
                ? 'y2k-pink-pill py-2 rounded-full text-xs font-black text-white transition-all'
                : 'py-2 rounded-full text-xs font-black text-rosieMocha bg-white/80 border border-rosiePink/20 transition-all';
        }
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
    ['sticker', 'filter', 'theme', 'price'].forEach(tabKey => {
        const btn = document.getElementById(`edTab-${tabKey}`);
        if (btn) btn.className = 'py-2 rounded-full text-xs font-black text-rosieMocha bg-white/80 border border-rosiePink/20 transition-all';
    });
}

function buildHeartPath(ctx, x, y, w, h) {
    // Wide, plump, shallow-cleft Korean Purikura heart path that preserves >82% of the photo & avoids cutting heads/faces
    const cx = x + w / 2;
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.085);
    ctx.bezierCurveTo(x + w * 0.36, y - h * 0.03, x + w * 0.005, y + h * 0.01, x + w * 0.005, y + h * 0.34);
    ctx.bezierCurveTo(x + w * 0.005, y + h * 0.70, x + w * 0.16, y + h * 0.90, cx, y + h * 0.99);
    ctx.bezierCurveTo(x + w * 0.84, y + h * 0.90, x + w * 0.995, y + h * 0.70, x + w * 0.995, y + h * 0.34);
    ctx.bezierCurveTo(x + w * 0.995, y + h * 0.01, x + w * 0.64, y - h * 0.03, cx, y + h * 0.085);
    ctx.closePath();
}

function drawCuteBow(ctx, cx, cy, size, fill = '#E85A93', stroke = '#FFFFFF') {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 40;
    ctx.scale(s, s);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -18, -32, -8, -28, 6);
    ctx.bezierCurveTo(-24, 18, -10, 12, 0, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(18, -18, 32, -8, 28, 6);
    ctx.bezierCurveTo(24, 18, 10, 12, 0, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 1, 7, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
}

function drawVintageFilmSprockets(ctx, x, y, w, h) {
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
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
    ctx.stroke();

    const colors = ['#FACC15', '#EF4444', '#F472B6', '#4ADE80', '#FF6B9D'];
    for (let i = 0; i < bulbCount; i++) {
        const ratio = (i + 0.5) / bulbCount;
        const bx = x0 + (x1 - x0) * ratio;
        const by = y0 + 4 * sag * ratio * (1 - ratio);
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
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - stringLen);
    ctx.lineTo(cx, cy - r);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.28, cy - r - r * 0.16, r * 0.56, r * 0.24, 3);
    ctx.fill(); ctx.stroke();

    const rg = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.12, cx, cy, r);
    rg.addColorStop(0, '#FFFFFF');
    rg.addColorStop(0.28, color);
    rg.addColorStop(1, '#3B0764');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, -0.35, 0.35);
    ctx.stroke();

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

    ctx.fillStyle = boxColor;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2 + h * 0.14, w, h * 0.86, 6);
    ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'transparent';

    ctx.beginPath();
    ctx.roundRect(-w * 0.56, -h / 2, w * 1.12, h * 0.24, 5);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = ribbonColor;
    ctx.fillRect(-w * 0.11, -h / 2, w * 0.22, h);
    ctx.fillRect(-w / 2, -h * 0.02, w, h * 0.18);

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
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 14;
    traceCane();
    ctx.stroke();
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
        ctx.strokeStyle = 'rgba(220, 252, 231, 0.35)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(sp.len * 0.85, 0);
        ctx.stroke();
        ctx.restore();
    });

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

function drawGridPaperPattern(ctx, x, y, w, h, step = 42, lineCol = 'rgba(180, 150, 138, 0.25)') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.5;
    for (let gx = x + step; gx < x + w; gx += step) {
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
    }
    for (let gy = y + step; gy < y + h; gy += step) {
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
    }
    ctx.restore();
}

function drawWatercolorBrushRibbon(ctx, cx, cy, w, h, color = 'rgba(244, 114, 182, 0.26)') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, -h * 0.28);
    ctx.bezierCurveTo(-w * 0.16, -h * 0.48, w * 0.22, -h * 0.40, w * 0.50, -h * 0.20);
    ctx.bezierCurveTo(w * 0.46, 0, w * 0.52, h * 0.22, w * 0.44, h * 0.34);
    ctx.bezierCurveTo(w * 0.14, h * 0.46, -w * 0.24, h * 0.38, -w * 0.50, h * 0.26);
    ctx.bezierCurveTo(-w * 0.44, 0, -w * 0.52, -h * 0.12, -w * 0.48, -h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawWatercolorBlossomSprig(ctx, cx, cy, scale = 1, rot = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#9D6B53';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-60, 20);
    ctx.quadraticCurveTo(-10, -8, 56, -24);
    ctx.moveTo(-8, -4);
    ctx.quadraticCurveTo(10, -34, 34, -46);
    ctx.stroke();

    ctx.fillStyle = 'rgba(134, 189, 146, 0.78)';
    [[-34, 6, -0.5], [18, -32, 0.4], [46, -10, 0.9]].forEach(([lx, ly, lr]) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(lr);
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    const drawFlower = (fx, fy, r) => {
        ctx.save();
        ctx.translate(fx, fy);
        for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
            ctx.save();
            ctx.rotate(a);
            const g = ctx.createRadialGradient(0, -r * 0.45, 2, 0, -r * 0.52, r * 0.65);
            g.addColorStop(0, '#FFF1F2');
            g.addColorStop(0.65, '#FBCFE8');
            g.addColorStop(1, '#F472B6');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(0, -r * 0.54, r * 0.38, r * 0.56, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    };
    drawFlower(-12, 4, 24);
    drawFlower(28, -22, 20);
    drawFlower(44, -44, 13);
    ctx.restore();
}

function drawPastelCloudBackdrop(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const puffs = [
        [0.14, 0.14, 0.26, 'rgba(221, 214, 254, 0.52)'],
        [0.86, 0.22, 0.28, 'rgba(251, 207, 232, 0.52)'],
        [0.18, 0.64, 0.30, 'rgba(186, 230, 253, 0.48)'],
        [0.84, 0.78, 0.28, 'rgba(221, 214, 254, 0.55)'],
        [0.50, 0.92, 0.34, 'rgba(255, 255, 255, 0.62)']
    ];
    puffs.forEach(([px, py, pr, col]) => {
        ctx.fillStyle = col;
        const cx = x + w * px, cy = y + h * py, r = Math.min(w, h) * pr;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.44, cy + r * 0.14, r * 0.46, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.44, cy + r * 0.16, r * 0.44, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();
}

function drawTornKraftPaperMat(ctx, x, y, w, h, seed = 1) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;

    const traceDeckled = (padX, padY) => {
        const left = x - padX, right = x + w + padX;
        const top = y - padY, bot = y + h + padY;
        const stepsX = 14, stepsY = 16;
        ctx.beginPath();
        ctx.moveTo(left, top);
        for (let i = 1; i <= stepsX; i++) {
            const r = i / stepsX;
            const jitter = Math.sin(i * 2.7 + seed) * 5 + Math.cos(i * 4.1 + seed) * 3;
            ctx.lineTo(left + (right - left) * r, top + jitter);
        }
        for (let i = 1; i <= stepsY; i++) {
            const r = i / stepsY;
            const jitter = Math.cos(i * 3.1 + seed) * 5 + Math.sin(i * 5.2 + seed) * 3;
            ctx.lineTo(right + jitter, top + (bot - top) * r);
        }
        for (let i = stepsX - 1; i >= 0; i--) {
            const r = i / stepsX;
            const jitter = Math.sin(i * 3.5 + seed * 2) * 5 + Math.cos(i * 2.3 + seed) * 3;
            ctx.lineTo(left + (right - left) * r, bot + jitter);
        }
        for (let i = stepsY - 1; i >= 0; i--) {
            const r = i / stepsY;
            const jitter = Math.cos(i * 2.9 + seed * 3) * 5 + Math.sin(i * 4.7 + seed) * 3;
            ctx.lineTo(left + jitter, top + (bot - top) * r);
        }
        ctx.closePath();
    };

    ctx.fillStyle = '#DFC49D';
    traceDeckled(14, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.fillStyle = '#C49A6C';
    traceDeckled(9, 9);
    ctx.fill();
    ctx.restore();
}

function drawPressedBlueFlower(ctx, cx, cy, size = 44, rot = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const r = size * 0.45;
    for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.save();
        ctx.rotate(a);
        const g = ctx.createRadialGradient(0, -r * 0.5, 2, 0, -r * 0.6, r * 0.85);
        g.addColorStop(0, '#FCE7F3');
        g.addColorStop(0.55, '#C4B5FD');
        g.addColorStop(1, '#7C3AED');
        ctx.fillStyle = g;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.62, r * 0.42, r * 0.64, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D97706';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function drawStartPixelBadge(ctx, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#B8336A';
    ctx.fillRect(-62, -20, 128, 44);
    ctx.fillStyle = '#FFE066';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-66, -24, 128, 44, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6B3E2E';
    ctx.font = '900 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶ START', -2, 6);
    ctx.restore();
}

function drawMustardY2KDoodles(ctx, x, y, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 86);
    ctx.lineTo(x + 48, y + 66);
    ctx.lineTo(x + 68, y + 88);
    ctx.lineTo(x + 90, y + 68);
    ctx.stroke();

    drawSparkleStar(ctx, x + w - 48, y + 78, 16, '#FFFFFF');
    drawSparkleStar(ctx, x + w - 76, y + 106, 10, '#E85A93');
    ctx.restore();
}

function drawDiamondGlitterCross(ctx, cx, cy, r, color = '#FFFFFF') {
    ctx.save();
    ctx.translate(cx, cy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r * 0.75, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r * 0.75, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
    ctx.restore();
}

function drawThemePhotoSlot(ctx, tmp, slot, themeId, isKoreanFourCut) {
    const idx = slot.idx || 0;
    ctx.save();

    if (themeId === 'sakura_pink') {
        const hw = slot.w;
        const hh = isKoreanFourCut ? slot.h : Math.min(slot.h, slot.w * 1.42);
        const hx = slot.x;
        const hy = slot.y + (slot.h - hh) / 2;

        ctx.save();
        ctx.shadowColor = 'rgba(219, 39, 119, 0.24)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#FFFFFF';
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.fill();
        ctx.restore();

        ctx.save();
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.clip();
        ctx.drawImage(tmp, hx, hy, hw, hh);
        ctx.restore();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 7;
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.stroke();

        ctx.strokeStyle = '#FF69B4';
        ctx.lineWidth = 2.5;
        buildHeartPath(ctx, hx, hy, hw, hh);
        ctx.stroke();
    } else if (themeId === 'nordic_white') {
        const tilts = [-2.1, 1.8, -1.6, 2.0];
        const deg = isKoreanFourCut ? tilts[idx % 4] : -1.1;
        const cx = slot.x + slot.w / 2;
        const cy = slot.y + slot.h / 2;
        const inset = isKoreanFourCut ? 12 : 16;
        const pw = slot.w - inset * 2;
        const ph = slot.h - inset * 2;

        ctx.translate(cx, cy);
        ctx.rotate((deg * Math.PI) / 180);

        ctx.save();
        ctx.shadowColor = 'rgba(91, 61, 46, 0.20)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 7;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 26);
        ctx.restore();

        ctx.strokeStyle = '#F3DCE6';
        ctx.lineWidth = 2;
        ctx.strokeRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 26);

        ctx.save();
        ctx.beginPath();
        ctx.rect(-pw / 2, -ph / 2, pw, ph);
        ctx.clip();
        const pScale = Math.max(pw / slot.w, ph / slot.h);
        const pdw = slot.w * pScale, pdh = slot.h * pScale;
        ctx.drawImage(tmp, -pdw / 2, -pdh / 2, pdw, pdh);
        ctx.restore();

        const tapeLeft = idx % 2 === 0;
        ctx.save();
        ctx.translate(tapeLeft ? (-pw / 2 + 26) : (pw / 2 - 26), -ph / 2 - 8);
        ctx.rotate(tapeLeft ? -0.45 : 0.45);
        ctx.fillStyle = tapeLeft ? 'rgba(255, 224, 102, 0.85)' : 'rgba(251, 207, 232, 0.88)';
        ctx.fillRect(-44, -12, 88, 24);
        ctx.strokeStyle = tapeLeft ? 'rgba(184, 51, 106, 0.35)' : 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-44, -12, 88, 24);
        ctx.fillStyle = '#8A3B5E';
        ctx.font = '900 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ROSIE TAPE', 0, 3.5);
        ctx.restore();
    } else if (themeId === 'deep_sea') {
        const r = Math.min(slot.w, slot.h) * (isKoreanFourCut ? 0.32 : 0.14);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(slot.x + 6, slot.y + 4, slot.w - 12, slot.h - 8, r);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        ctx.strokeStyle = '#C4B5FD';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(slot.x + 6, slot.y + 4, slot.w - 12, slot.h - 8, r);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(slot.x + 12, slot.y + 10, slot.w - 24, slot.h - 20, Math.max(8, r - 6));
        ctx.stroke();
    } else if (themeId === 'vintage_black') {
        if (isKoreanFourCut) {
            const railInset = 22;
            const fx = slot.x + railInset;
            const fw = slot.w - railInset * 2;
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(fx, slot.y, fw, slot.h, 2);
            ctx.clip();
            ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
            ctx.restore();

            ctx.strokeStyle = 'rgba(255, 216, 232, 0.48)';
            ctx.lineWidth = 2;
            ctx.strokeRect(fx, slot.y, fw, slot.h);

            ctx.fillStyle = '#FFE066';
            ctx.font = '900 13px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`◄ ${idx + 1}A`, fx + 8, slot.y + 20);
        } else {
            const leftRailW = Math.round(slot.w * 0.14);
            const fx = slot.x + leftRailW;
            const fw = slot.w - leftRailW;

            ctx.save();
            ctx.beginPath();
            ctx.rect(fx, slot.y, fw, slot.h);
            ctx.clip();
            ctx.drawImage(tmp, fx, slot.y, fw, slot.h);
            ctx.restore();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 3;
            ctx.strokeRect(fx, slot.y, fw, slot.h);

            ctx.save();
            ctx.translate(slot.x + leftRailW * 0.56, slot.y + slot.h * 0.52);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.font = 'italic 600 32px Georgia, serif';
            ctx.fillText('Shine bright like Rosie  ·  Star-Tail Edition', 0, 8);
            ctx.restore();
        }
    } else if (themeId === 'mustard_pop') {
        const tilts = [-2.2, 2.0, -1.7, 2.1];
        const deg = isKoreanFourCut ? tilts[idx % 4] : -1.8;
        const cx = slot.x + slot.w / 2;
        const cy = slot.y + slot.h / 2;
        const inset = isKoreanFourCut ? 12 : 24;
        const pw = slot.w - inset * 2;
        const ph = slot.h - inset * 2;

        ctx.translate(cx, cy);
        ctx.rotate((deg * Math.PI) / 180);

        ctx.save();
        ctx.shadowColor = 'rgba(120, 53, 15, 0.24)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 26, 12);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 6);
        ctx.clip();
        const pScale = Math.max(pw / slot.w, ph / slot.h);
        const pdw = slot.w * pScale, pdh = slot.h * pScale;
        ctx.drawImage(tmp, -pdw / 2, -pdh / 2, pdw, pdh);
        ctx.restore();

        ctx.strokeStyle = '#E85A93';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 6);
        ctx.stroke();

        if (!isKoreanFourCut || idx === 3) {
            drawStartPixelBadge(ctx, 0, ph / 2 - (isKoreanFourCut ? 8 : 6), isKoreanFourCut ? 0.62 : 0.92);
        }
    } else if (themeId === 'kraft_botanical') {
        const inset = isKoreanFourCut ? 18 : 34;
        const fx = slot.x + inset;
        const fy = slot.y + inset;
        const fw = slot.w - inset * 2;
        const fh = slot.h - inset * 2;

        drawTornKraftPaperMat(ctx, fx, fy, fw, fh, idx + 1);

        ctx.save();
        ctx.beginPath();
        ctx.rect(fx, fy, fw, fh);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(fx, fy, fw, fh);

        const fSz = isKoreanFourCut ? 32 : 56;
        if (idx % 2 === 0 || !isKoreanFourCut) {
            drawPressedBlueFlower(ctx, fx + fw - 4, fy + 6, fSz, 0.2);
        }
        if (idx % 2 === 1 || !isKoreanFourCut) {
            drawPressedBlueFlower(ctx, fx + 4, fy + fh - 6, fSz * 0.92, -0.3);
        }
    } else if (themeId === 'christmas_xmas') {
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

        const hx = idx % 2 === 0 ? (slot.x + 18) : (slot.x + slot.w - 18);
        const hy = slot.y + 16;
        ctx.fillStyle = '#16A34A';
        ctx.beginPath(); ctx.ellipse(hx - 7, hy, 8, 4, -0.45, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 7, hy, 8, 4, 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.arc(hx, hy + 2, 4, 0, Math.PI * 2); ctx.fill();
    } else {
        // ROSIE_CLASSIC: Crisp Korean Life4Cut window with warm strawberry-blush trim & subtle gold viewfinder ticks
        const r = isKoreanFourCut ? 10 : 18;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(slot.x, slot.y, slot.w, slot.h, r);
        ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        ctx.strokeStyle = isKoreanFourCut ? 'rgba(255, 255, 255, 0.94)' : 'rgba(232, 90, 147, 0.22)';
        ctx.lineWidth = isKoreanFourCut ? 3.5 : 2.5;
        ctx.beginPath();
        ctx.roundRect(slot.x, slot.y, slot.w, slot.h, r);
        ctx.stroke();

        if (isKoreanFourCut) {
            const tk = 14, padT = 10;
            ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(slot.x + padT, slot.y + padT + tk); ctx.lineTo(slot.x + padT, slot.y + padT); ctx.lineTo(slot.x + padT + tk, slot.y + padT);
            ctx.moveTo(slot.x + slot.w - padT - tk, slot.y + slot.h - padT); ctx.lineTo(slot.x + slot.w - padT, slot.y + slot.h - padT); ctx.lineTo(slot.x + slot.w - padT, slot.y + slot.h - padT - tk);
            ctx.stroke();
        }
    }
    ctx.restore();
}

const themePreviewCache = {};

function getThemePreviewDataURL(themeId, isSingleMode = (typeof appMode !== 'undefined' && appMode === 'single')) {
    const cacheKey = `${themeId}_${isSingleMode ? 'single' : 'fourcut'}`;
    if (themePreviewCache[cacheKey]) return themePreviewCache[cacheKey];

    const tw = 108, th = 192;
    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.scale(0.1, 0.1);

    if (isSingleMode) {
        const isDark = drawCardBackdrop(ctx, 0, 0, 1080, 1920, themeId, 0, false);
        const sx = 64, sy = 128, sw = 952, sh = 1480;

        if (themeId === 'sakura_pink') {
            const hh = Math.min(sh, sw * 1.42);
            const hy = sy + (sh - hh) / 2;
            ctx.fillStyle = '#FFFFFF';
            buildHeartPath(ctx, sx + 10, hy, sw - 20, hh);
            ctx.fill();
            ctx.fillStyle = 'rgba(251, 207, 232, 0.72)';
            buildHeartPath(ctx, sx + 34, hy + 24, sw - 68, hh - 48);
            ctx.fill();
            ctx.strokeStyle = '#FF4D9D';
            ctx.lineWidth = 12;
            buildHeartPath(ctx, sx + 10, hy, sw - 20, hh);
            ctx.stroke();
            drawWatercolorBlossomSprig(ctx, 920, 195, 1.9, 0.25);
            drawWatercolorBlossomSprig(ctx, 160, 1485, 1.85, -2.7);
        } else if (themeId === 'nordic_white') {
            ctx.save();
            ctx.translate(540, 860);
            ctx.rotate(-0.04);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(-430, -640, 860, 1280);
            ctx.fillStyle = '#E8D8C8';
            ctx.fillRect(-385, -595, 770, 1140);
            ctx.fillStyle = '#FFE066';
            ctx.fillRect(-390, -640, 220, 62);
            ctx.fillStyle = '#FBCFE8';
            ctx.fillRect(170, -640, 220, 62);
            ctx.restore();
        } else if (themeId === 'deep_sea') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
            ctx.strokeStyle = '#C4B5FD';
            ctx.lineWidth = 20;
            ctx.beginPath();
            ctx.roundRect(sx + 20, sy + 20, sw - 40, sh - 40, 260);
            ctx.fill();
            ctx.stroke();
        } else if (themeId === 'vintage_black') {
            ctx.fillStyle = '#D4D4D8';
            ctx.fillRect(sx + 135, sy, sw - 135, sh);
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 10;
            ctx.strokeRect(sx + 135, sy, sw - 135, sh);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.fillRect(sx + 48, sy + 280, 16, 760);
            drawDiamondGlitterCross(ctx, sx + 220, sy + 420, 72, '#FFFFFF');
            drawDiamondGlitterCross(ctx, sx + sw - 120, sy + 920, 56, '#FFE066');
        } else if (themeId === 'christmas_xmas') {
            drawChristmasPineBough(ctx, 20, 40, false, 1.8);
            drawChristmasPineBough(ctx, 1060, 40, true, 1.8);
            ctx.fillStyle = 'rgba(255, 250, 240, 0.35)';
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 18;
            ctx.beginPath();
            ctx.roundRect(sx + 16, sy + 24, sw - 32, sh - 48, 44);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.roundRect(sx + 38, sy + 46, sw - 76, sh - 92, 32);
            ctx.stroke();
        } else if (themeId === 'mustard_pop') {
            ctx.save();
            ctx.translate(540, 850);
            ctx.rotate(-0.04);
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(-430, -640, 860, 1280, 28);
            ctx.fill();
            ctx.fillStyle = '#FDE68A';
            ctx.beginPath();
            ctx.roundRect(-385, -595, 770, 1130, 16);
            ctx.fill();
            ctx.restore();
            drawStartPixelBadge(ctx, 540, 1495, 1.85);
        } else if (themeId === 'kraft_botanical') {
            drawTornKraftPaperMat(ctx, sx + 50, sy + 40, sw - 100, sh - 80, 3);
            ctx.fillStyle = '#E2D0BC';
            ctx.fillRect(sx + 50, sy + 40, sw - 100, sh - 80);
            drawPressedBlueFlower(ctx, sx + sw - 60, sy + 60, 120, 0.2);
            drawPressedBlueFlower(ctx, sx + 60, sy + sh - 60, 115, -0.3);
        } else {
            ctx.fillStyle = '#F3E8DC';
            ctx.strokeStyle = '#E85A93';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.roundRect(sx, sy, sw, sh, 28);
            ctx.fill();
            ctx.stroke();
        }

        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(232, 90, 147, 0.18)';
        ctx.fillRect(72, 1640, 620, 34);
        ctx.fillStyle = '#FFE4F0';
        ctx.beginPath();
        ctx.roundRect(810, 1640, 195, 165, 18);
        ctx.fill();
        ctx.fillStyle = '#E3D1BE';
        ctx.beginPath();
        ctx.arc(907, 1705, 42, 0, Math.PI * 2);
        ctx.fill();
    } else {
        drawStoryOuterWallpaper(ctx, 1080, 1920, themeId);

        const cx = 296, cy = 148, cw = 488, ch = 1624;
        ctx.save();
        ctx.shadowColor = 'rgba(74, 20, 44, 0.26)';
        ctx.shadowBlur = 40;
        ctx.shadowOffsetY = 16;
        ctx.fillStyle = themeId === 'christmas_xmas' ? '#FACC15' : '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 8);
        ctx.fill();
        ctx.restore();

        drawCardBackdrop(ctx, cx, cy, cw, ch, themeId, 8, true);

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
                ctx.fillStyle = '#E8D8C8';
                ctx.fillRect(-sw / 2 + 24, -sh / 2 + 20, sw - 48, sh - 40);
                ctx.strokeStyle = '#F3DCE6';
                ctx.lineWidth = 10;
                ctx.strokeRect(-sw / 2 + 12, -sh / 2 + 10, sw - 24, sh - 12);
                ctx.fillStyle = '#FFE066';
                ctx.fillRect(-sw / 2 + 18, -sh / 2 - 4, 110, 34);
                ctx.restore();
            } else if (themeId === 'deep_sea') {
                ctx.fillStyle = 'rgba(221, 214, 254, 0.40)';
                ctx.strokeStyle = '#C4B5FD';
                ctx.lineWidth = 14;
                ctx.beginPath();
                ctx.roundRect(sx + 12, sy + 10, sw - 24, sh - 20, 110);
                ctx.fill();
                ctx.stroke();
            } else if (themeId === 'vintage_black') {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
                ctx.strokeStyle = '#FFE066';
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
            } else if (themeId === 'mustard_pop') {
                ctx.save();
                ctx.translate(sx + sw / 2, sy + sh / 2);
                ctx.rotate(((i % 2 === 0 ? -2.5 : 2.5) * Math.PI) / 180);
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.roundRect(-sw / 2 + 12, -sh / 2 + 8, sw - 24, sh - 12, 14);
                ctx.fill();
                ctx.fillStyle = '#FDE68A';
                ctx.fillRect(-sw / 2 + 26, -sh / 2 + 20, sw - 52, sh - 44);
                ctx.restore();
            } else if (themeId === 'kraft_botanical') {
                ctx.fillStyle = '#C49A6C';
                ctx.fillRect(sx + 8, sy + 6, sw - 16, sh - 12);
                ctx.fillStyle = '#E8D8C8';
                ctx.fillRect(sx + 20, sy + 16, sw - 40, sh - 32);
                drawPressedBlueFlower(ctx, sx + sw - 22, sy + 20, 48, 0.2);
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.roundRect(sx, sy, sw, sh, 10);
                ctx.fill();
                ctx.stroke();
            }
        }

        ctx.fillStyle = '#FFE4F0';
        ctx.beginPath();
        ctx.roundRect(cx + cw - 170, cy + ch - 180, 142, 128, 12);
        ctx.fill();
        ctx.fillStyle = '#E3D1BE';
        ctx.beginPath();
        ctx.arc(cx + cw - 99, cy + ch - 122, 30, 0, Math.PI * 2);
        ctx.fill();

        drawFourCutCardEdgeAccents(ctx, cx, cy, cw, ch, themeId);

        const miniPillColors = {
            rosie_classic: '#FFE066',
            nordic_white: '#FFFFFF',
            sakura_pink: '#FF5FA2',
            deep_sea: '#EDE9FE',
            vintage_black: '#27272A',
            christmas_xmas: '#DC2626',
            mustard_pop: '#E85A93',
            kraft_botanical: '#4E5340'
        };
        ctx.fillStyle = miniPillColors[themeId] || '#FFE066';
        ctx.beginPath();
        ctx.roundRect(280, 1810, 520, 56, 28);
        ctx.fill();
        if (themeId === 'vintage_black' || themeId === 'christmas_xmas') {
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 8;
            ctx.stroke();
        }
    }

    ctx.restore();
    const url = c.toDataURL('image/png');
    themePreviewCache[cacheKey] = url;
    return url;
}

function renderEditorThemeButtons() {
    const el = document.getElementById('editorThemeGrid');
    if (!el) return;
    const isSingle = typeof appMode !== 'undefined' && appMode === 'single';
    el.innerHTML = THEMES.map(th => {
        const active = currentTheme === th.id;
        const fullName = getThemeName(th);
        const shortName = getThemeShortName(th);
        return `
            <button onclick="setTheme('${th.id}')" title="${fullName}" class="p-1 sm:p-1.5 rounded-2xl border transition-all active:scale-95 flex flex-col items-center gap-1 ${
                active
                    ? 'bg-gradient-to-b from-pink-100/95 to-white border-[#E85A93] ring-2 ring-[#E85A93]/45 shadow-md'
                    : 'bg-white/80 border-rosiePink/15 hover:bg-white shadow-sm'
            }">
                <div class="relative w-full aspect-[9/16] max-w-[58px] rounded-xl overflow-hidden shadow-sm border border-white/85">
                    <img src="${getThemePreviewDataURL(th.id, isSingle)}" alt="${fullName}" class="w-full h-full object-cover pointer-events-none">
                    ${active ? '<span class="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E85A93] text-white text-[9px] font-black flex items-center justify-center shadow">✓</span>' : ''}
                </div>
                <span class="text-[10px] font-black leading-tight text-center truncate w-full ${active ? 'text-[#C9467E]' : 'text-rosieMocha'}">${shortName}</span>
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
            ? 'cur-pill px-2 py-1.5 rounded-lg text-[11px] font-black bg-rosiePink text-white shadow-sm transition-all'
            : 'cur-pill px-2 py-1.5 rounded-lg text-[11px] font-black text-rosieMocha transition-all';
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
    const isDark = isKoreanStrip
        ? (themeId === 'rosie_classic' || themeId === 'deep_sea' || themeId === 'vintage_black' || themeId === 'christmas_xmas' || themeId === 'kraft_botanical')
        : (themeId === 'deep_sea' || themeId === 'vintage_black' || themeId === 'christmas_xmas' || themeId === 'kraft_botanical');

    ctx.save();
    if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
        ctx.clip();
    }

    if (isKoreanStrip) {
        if (themeId === 'rosie_classic') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#E85A93');
            g.addColorStop(0.55, '#D44B84');
            g.addColorStop(1, '#B8336A');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#FFE066';
            ctx.fillRect(x, y, w, 7);
            ctx.fillStyle = '#FFF5CC';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('ROSIE FOUR CUT   ·   인생네컷   ·   ⭐', x + w / 2, y + 32);
        } else if (themeId === 'nordic_white') {
            ctx.fillStyle = '#FDF7F2';
            ctx.fillRect(x, y, w, h);
            drawGridPaperPattern(ctx, x, y, w, h, Math.max(22, Math.round(w * 0.068)), 'rgba(184, 132, 118, 0.22)');
            ctx.fillStyle = '#6B5344';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('ROSIE SCRAPBOOK   ·   인생네컷   ·   NOTE', x + w / 2, y + 30);
        } else if (themeId === 'deep_sea') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#4C1D95');
            g.addColorStop(0.55, '#6D28D9');
            g.addColorStop(1, '#312E81');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#F5D0FE';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('STARRY CLOUD ROSIE   ·   인생네컷   ·   ☁️', x + w / 2, y + 30);
        } else if (themeId === 'sakura_pink') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#FFF5F8');
            g.addColorStop(1, '#FCE7F3');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            drawWatercolorBrushRibbon(ctx, x + w * 0.5, y + 26, w * 0.88, 34, 'rgba(244, 114, 182, 0.26)');
            ctx.fillStyle = '#BE185D';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('🌸 SAKURA BLOSSOM   ·   하트네컷   ·   ROSIE', x + w / 2, y + 31);
        } else if (themeId === 'christmas_xmas') {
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
            ctx.fillText('🎄 MERRY ROSIEMAS   ·   인생네컷   ·   ❄️', x + w / 2, y + 36);
        } else if (themeId === 'mustard_pop') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#F59E0B');
            g.addColorStop(1, '#FBBF24');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `900 ${Math.round(Math.min(18, w * 0.030))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('▶ START ROSIE   ·   인생네컷   ·   Y2K POP', x + w / 2, y + 30);
        } else if (themeId === 'kraft_botanical') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#4E5340');
            g.addColorStop(1, '#3B3F30');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#E7D5B8';
            ctx.font = `italic 700 ${Math.round(Math.min(18, w * 0.030))}px Georgia, "Noto Sans TC", serif`;
            ctx.textAlign = 'center';
            ctx.fillText('Kraft Botanical   ·   인생네컷   ·   🪻', x + w / 2, y + 30);
        } else {
            ctx.fillStyle = '#111114';
            ctx.fillRect(x, y, w, h);
            drawVintageFilmSprockets(ctx, x, y, w, h);
            ctx.fillStyle = '#FFE066';
            ctx.font = `italic 700 ${Math.round(Math.min(18, w * 0.030))}px Georgia, "Noto Sans TC", serif`;
            ctx.textAlign = 'center';
            ctx.fillText('Shine bright like Rosie   ·   35MM', x + w / 2, y + 30);
        }

        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(107, 83, 68, 0.10)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    } else {
        if (themeId === 'rosie_classic') {
            ctx.fillStyle = '#FFF9F5'; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#E85A93'; ctx.fillRect(x, y, w, 16);
            ctx.fillStyle = '#FFE066'; ctx.fillRect(x, y + 16, w, 8);
            ctx.fillStyle = '#B8336A'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🐰 ROSIE PHOTO STUDIO · 兔仔影相館 ⭐', x + w / 2, y + 54);
        } else if (themeId === 'nordic_white') {
            ctx.fillStyle = '#FDF7F2'; ctx.fillRect(x, y, w, h);
            drawGridPaperPattern(ctx, x, y, w, h, 44, 'rgba(184, 132, 118, 0.22)');
            ctx.fillStyle = '#6B5344'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.034))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('📓 ROSIE SCRAPBOOK · BUNNY NOTEBOOK', x + w / 2, y + 54);
        } else if (themeId === 'deep_sea') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#6D28D9'); g.addColorStop(0.55, '#4C1D95'); g.addColorStop(1, '#2E1065');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            drawPastelCloudBackdrop(ctx, x, y, w, h);
            ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('☁️ STARRY CLOUD · ROSIE DREAMLAND ⭐', x + w / 2, y + 54);
        } else if (themeId === 'sakura_pink') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#FFF8FA'); g.addColorStop(0.55, '#FFEBF3'); g.addColorStop(1, '#FFF9F0');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            drawWatercolorBrushRibbon(ctx, x + w * 0.5, y + 54, w * 0.72, 54, 'rgba(244, 114, 182, 0.28)');
            ctx.fillStyle = '#BE185D'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🌸 SAKURA BLOSSOM · HEART ROSIE 💖', x + w / 2, y + 63);
        } else if (themeId === 'christmas_xmas') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#991B1B'); g.addColorStop(0.52, '#14532D'); g.addColorStop(1, '#092A19');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            drawChristmasPineBough(ctx, x + 12, y + 14, false, 0.85);
            drawChristmasPineBough(ctx, x + w - 12, y + 14, true, 0.85);
            ctx.fillStyle = '#DC2626'; ctx.fillRect(x, y, w, 12);
            ctx.fillStyle = '#FACC15'; ctx.fillRect(x, y + 12, w, 4);
            drawChristmasFairyString(ctx, x + 40, y + 20, x + w - 40, 18, 12, 0.72);
            ctx.fillStyle = '#FEF08A'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🎄 MERRY ROSIEMAS · 兔仔聖誕影相館 ❄️', x + w / 2, y + 70);
        } else if (themeId === 'mustard_pop') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#F59E0B'); g.addColorStop(0.6, '#FBBF24'); g.addColorStop(1, '#F59E0B');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            drawMustardY2KDoodles(ctx, x, y, w, h);
            ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
            ctx.textAlign = 'center'; ctx.fillText('🕹️ ROSIE Y2K POP · PRESS START!', x + w / 2, y + 54);
        } else if (themeId === 'kraft_botanical') {
            const g = ctx.createLinearGradient(x, y, x, y + h);
            g.addColorStop(0, '#525742'); g.addColorStop(1, '#373B2D');
            ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#EFE2CE'; ctx.font = `italic 700 ${Math.round(Math.min(28, w * 0.036))}px Georgia, "Noto Sans TC", serif`;
            ctx.textAlign = 'center'; ctx.fillText('🪻 Kraft Botanical · Rosie Press', x + w / 2, y + 54);
        } else {
            ctx.fillStyle = '#0D0D10'; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.font = `italic 700 ${Math.round(Math.min(26, w * 0.034))}px Georgia, "Noto Sans TC", serif`;
            ctx.textAlign = 'center'; ctx.fillText('✨ ROSIE EDITORIAL · SHINE BRIGHT', x + w / 2, y + 54);
        }
    }
    ctx.restore();
    return isDark;
}

function drawSingleModeFrameDecor(ctx, slot, themeId) {
    if (!slot) return;
    ctx.save();
    if (themeId === 'sakura_pink') {
        drawWatercolorBlossomSprig(ctx, slot.x + slot.w - 18, slot.y + 34, 1.25, 0.22);
        drawWatercolorBlossomSprig(ctx, slot.x + 34, slot.y + slot.h - 32, 1.22, -2.7);
        drawCuteBow(ctx, slot.x + 42, slot.y + 42, 48, '#FF4D9D', '#FFFFFF');
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'heart_rosie', x: (slot.x + slot.w - 48) / 1080, y: (slot.y + slot.h - 48) / 1920, scale: 0.62, rot: -10 }, 1080, 1920, false);
        }
    } else if (themeId === 'nordic_white') {
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_cake', x: (slot.x + 92) / 1080, y: (slot.y + slot.h - 54) / 1920, scale: 0.74, rot: -12 }, 1080, 1920, false, 0.72);
            drawStickerVector(ctx, { type: 'peek_rosie', x: (slot.x + slot.w - 74) / 1080, y: (slot.y + 72) / 1920, scale: 0.74, rot: 14 }, 1080, 1920, false);
        }
        drawSparkleStar(ctx, slot.x + slot.w - 76, slot.y + slot.h - 68, 22, '#FFE066', '#B8336A');
    } else if (themeId === 'deep_sea') {
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_star_tail', x: (slot.x + 76) / 1080, y: (slot.y + 78) / 1920, scale: 0.82, rot: -12 }, 1080, 1920, false, 0.72);
            drawStickerVector(ctx, { type: 'sparkles', x: (slot.x + slot.w - 68) / 1080, y: (slot.y + slot.h - 72) / 1920, scale: 0.78, rot: 16 }, 1080, 1920, false, 0.72);
        }
        if (typeof drawPureCanvasRosie === 'function') {
            drawPureCanvasRosie(ctx, slot.x + slot.w - 78, slot.y + 78, 76, 'normal');
        }
    } else if (themeId === 'christmas_xmas') {
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'santa_rosie', x: (slot.x + slot.w - 70) / 1080, y: (slot.y + 76) / 1920, scale: 0.80, rot: 10 }, 1080, 1920, false, 0.72);
            drawStickerVector(ctx, { type: 'reindeer_rosie', x: (slot.x + 74) / 1080, y: (slot.y + slot.h - 72) / 1920, scale: 0.76, rot: -10 }, 1080, 1920, false, 0.72);
        }
    } else if (themeId === 'vintage_black') {
        drawDiamondGlitterCross(ctx, slot.x + slot.w * 0.25, slot.y + slot.h * 0.24, 34, '#FFFFFF');
        drawDiamondGlitterCross(ctx, slot.x + slot.w * 0.86, slot.y + slot.h * 0.62, 26, '#FFFFFF');
        drawDiamondGlitterCross(ctx, slot.x + slot.w * 0.30, slot.y + slot.h * 0.82, 22, '#FFE066');
        if (typeof drawPureCanvasRosie === 'function') {
            drawPureCanvasRosie(ctx, slot.x + slot.w - 72, slot.y + 68, 74, 'cool');
        }
    } else if (themeId === 'mustard_pop') {
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'sparkles', x: (slot.x + 76) / 1080, y: (slot.y + 82) / 1920, scale: 0.72, rot: -8 }, 1080, 1920, false, 0.72);
            drawStickerVector(ctx, { type: 'peek_rosie', x: (slot.x + slot.w - 74) / 1080, y: (slot.y + slot.h - 68) / 1920, scale: 0.76, rot: 12 }, 1080, 1920, false);
        }
    } else if (themeId === 'kraft_botanical') {
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'heart_rosie', x: (slot.x + 80) / 1080, y: (slot.y + 76) / 1920, scale: 0.72, rot: -12 }, 1080, 1920, false);
        }
    } else {
        // rosie_classic
        if (typeof drawPureCanvasRosie === 'function') {
            drawPureCanvasRosie(ctx, slot.x + slot.w - 68, slot.y + 66, 74, 'normal');
        }
        if (typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_star_tail', x: (slot.x + 82) / 1080, y: (slot.y + slot.h - 56) / 1920, scale: 0.72, rot: -12 }, 1080, 1920, false, 0.72);
        }
        drawSparkleStar(ctx, slot.x + 48, slot.y + 48, 18, '#FFE066', '#B8336A');
    }
    ctx.restore();
}

function drawKoreanStripFrameDecor(ctx, slots, themeId, isDark, layout) {
    const is1x4 = layout === '1x4';

    ctx.save();
    if (themeId === 'sakura_pink') {
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawWatercolorBlossomSprig(ctx, slots[0].x + slots[0].w - 8, slots[0].y + 12, is1x4 ? 0.68 : 0.62, 0.25);
            drawStickerVector(ctx, { type: 'heart_rosie', x: (slots[0].x + slots[0].w - 14) / 1080, y: (slots[0].y + slots[0].h - 16) / 1920, scale: is1x4 ? 0.36 : 0.32, rot: 12 }, 1080, 1920, false);
            drawCuteBow(ctx, slots[0].x + 16, slots[0].y + 14, 26, '#FF4D9D', '#FFFFFF');
        }
        if (slots[1]) {
            drawCuteBow(ctx, slots[1].x + slots[1].w - 16, slots[1].y + 14, 26, '#FF85C0', '#FFFFFF');
            drawSparkleStar(ctx, slots[1].x + 14, slots[1].y + slots[1].h - 14, 10, '#FFFFFF', '#FF4D9D');
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'pink_heart', x: (slots[2].x + 16) / 1080, y: (slots[2].y + 16) / 1920, scale: 0.28, rot: -16 }, 1080, 1920, false);
            drawWatercolorBlossomSprig(ctx, slots[2].x + 12, slots[2].y + slots[2].h - 10, is1x4 ? 0.65 : 0.58, -2.6);
        }
        if (slots[3]) {
            drawCuteBow(ctx, slots[3].x + 16, slots[3].y + slots[3].h - 14, 26, '#FF4D9D', '#FFFFFF');
        }
    } else if (themeId === 'nordic_white') {
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_cake', x: (slots[0].x + slots[0].w - 24) / 1080, y: (slots[0].y + slots[0].h - 18) / 1920, scale: 0.42, rot: 10 }, 1080, 1920, false, 0.72);
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'cute_crown', x: (slots[1].x + 28) / 1080, y: (slots[1].y + 20) / 1920, scale: 0.38, rot: -15 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawPureCanvasRosie === 'function') {
            ctx.save();
            ctx.translate(slots[2].x + slots[2].w - 24, slots[2].y + 24);
            ctx.rotate(0.18);
            drawPureCanvasRosie(ctx, 0, 0, is1x4 ? 38 : 34, 'normal');
            ctx.restore();
        }
        if (slots[3]) {
            drawSparkleStar(ctx, slots[3].x + 24, slots[3].y + slots[3].h - 24, 11, '#FFE066', '#B8336A');
        }
    } else if (themeId === 'deep_sea') {
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_star_tail', x: (slots[0].x + 26) / 1080, y: (slots[0].y + 26) / 1920, scale: 0.42, rot: -8 }, 1080, 1920, false, 0.72);
            drawPureCanvasRosie(ctx, slots[0].x + slots[0].w - 22, slots[0].y + 26, is1x4 ? 42 : 36, 'normal');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'sparkles', x: (slots[1].x + slots[1].w - 22) / 1080, y: (slots[1].y + slots[1].h - 24) / 1920, scale: 0.44, rot: 12 }, 1080, 1920, false, 0.72);
        }
        if (slots[2] && typeof drawPureCanvasRosie === 'function') {
            ctx.save();
            ctx.translate(slots[2].x + 26, slots[2].y + slots[2].h - 24);
            ctx.rotate(-0.2);
            drawPureCanvasRosie(ctx, 0, 0, is1x4 ? 40 : 34, 'normal');
            ctx.restore();
        }
        if (slots[3]) {
            drawSparkleStar(ctx, slots[3].x + slots[3].w - 28, slots[3].y + 22, 12, '#F5D0FE');
        }
    } else if (themeId === 'christmas_xmas') {
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'santa_rosie', x: (slots[0].x + slots[0].w - 22) / 1080, y: (slots[0].y + 24) / 1920, scale: is1x4 ? 0.48 : 0.44, rot: 12 }, 1080, 1920, false, 0.72);
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'reindeer_rosie', x: (slots[1].x + 26) / 1080, y: (slots[1].y + slots[1].h - 22) / 1920, scale: is1x4 ? 0.46 : 0.42, rot: -10 }, 1080, 1920, false, 0.72);
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'xmas_tree', x: (slots[2].x + slots[2].w - 24) / 1080, y: (slots[2].y + 26) / 1920, scale: 0.44, rot: 8 }, 1080, 1920, false, 0.72);
        }
        if (slots[3] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'snow_sparkle', x: (slots[3].x + slots[3].w - 26) / 1080, y: (slots[3].y + slots[3].h - 24) / 1920, scale: 0.42, rot: 0 }, 1080, 1920, false, 0.72);
        }
    } else if (themeId === 'mustard_pop') {
        if (slots[0] && typeof drawPureCanvasRosie === 'function') {
            drawPureCanvasRosie(ctx, slots[0].x + slots[0].w - 26, slots[0].y + 24, is1x4 ? 40 : 35, 'normal');
            drawSparkleStar(ctx, slots[0].x + 22, slots[0].y + 22, 13, '#FFFFFF');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'price_bolt', x: (slots[1].x + 26) / 1080, y: (slots[1].y + slots[1].h - 20) / 1920, scale: 0.36, rot: -14 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'sparkles', x: (slots[2].x + slots[2].w - 24) / 1080, y: (slots[2].y + 22) / 1920, scale: 0.42, rot: 10 }, 1080, 1920, false, 0.72);
        }
    } else if (themeId === 'kraft_botanical') {
        if (slots[0] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'heart_rosie', x: (slots[0].x + 28) / 1080, y: (slots[0].y + 24) / 1920, scale: 0.42, rot: -10 }, 1080, 1920, false);
        }
        if (slots[2]) {
            drawSparkleStar(ctx, slots[2].x + slots[2].w - 26, slots[2].y + slots[2].h - 20, 11, '#E7D5B8');
        }
    } else if (themeId === 'vintage_black') {
        if (slots[0] && typeof drawPureCanvasRosie === 'function') {
            ctx.save();
            ctx.translate(slots[0].x + slots[0].w - 34, slots[0].y + 22);
            ctx.rotate(0.14);
            drawPureCanvasRosie(ctx, 0, 0, is1x4 ? 42 : 36, 'cool');
            ctx.restore();
            drawDiamondGlitterCross(ctx, slots[0].x + 42, slots[0].y + 32, 16, '#FFFFFF');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawDiamondGlitterCross(ctx, slots[1].x + slots[1].w - 42, slots[1].y + slots[1].h - 26, 15, '#FFFFFF');
            drawStickerVector(ctx, { type: 'price_bolt', x: (slots[1].x + 34) / 1080, y: (slots[1].y + slots[1].h - 22) / 1920, scale: 0.36, rot: -12 }, 1080, 1920, false);
        }
        if (slots[2] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'price_bolt', x: (slots[2].x + slots[2].w - 34) / 1080, y: (slots[2].y + 24) / 1920, scale: 0.34, rot: 14 }, 1080, 1920, false);
        }
    } else {
        // ROSIE_CLASSIC: Peeking Rosie, plush Star Tail & mini ROSIE tag!
        if (slots[0] && typeof drawPureCanvasRosie === 'function') {
            ctx.save();
            ctx.translate(slots[0].x + slots[0].w - 22, slots[0].y + 18);
            ctx.rotate(0.22);
            drawPureCanvasRosie(ctx, 0, 0, is1x4 ? 42 : 36, 'normal');
            ctx.restore();
            drawSparkleStar(ctx, slots[0].x + 18, slots[0].y + 18, 10, '#FFE066');
        }
        if (slots[1] && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'rosie_star_tail', x: (slots[1].x + 28) / 1080, y: (slots[1].y + slots[1].h - 16) / 1920, scale: 0.38, rot: -12 }, 1080, 1920, false, 0.72);
            drawSparkleStar(ctx, slots[1].x + slots[1].w - 18, slots[1].y + slots[1].h - 18, 9, '#FFE066');
        }
        if (slots[2]) {
            ctx.save();
            ctx.translate(slots[2].x + slots[2].w - 26, slots[2].y + 14);
            ctx.rotate(-0.16);
            ctx.fillStyle = '#FFE066';
            ctx.strokeStyle = '#B8336A';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-22, -10, 44, 20, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#B8336A';
            ctx.font = '900 9px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ROSIE', 0, 3);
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

// ==========================================
// IG-TRENDY EDITORIAL & AESTHETIC DECOR HELPERS
// ==========================================
function drawCoquetteLaceBorder(ctx, x, y, w, h, color = 'rgba(255, 255, 255, 0.85)', strokeCol = 'rgba(244, 114, 182, 0.28)') {
    ctx.save();
    const r = 18;
    ctx.strokeStyle = strokeCol;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    for (let sx = x + r; sx <= x + w - r; sx += r * 2) {
        ctx.beginPath(); ctx.arc(sx, y, r, 0, Math.PI, false); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, y + h, r, Math.PI, Math.PI * 2, false); ctx.fill(); ctx.stroke();
    }
    for (let sy = y + r; sy <= y + h - r; sy += r * 2) {
        ctx.beginPath(); ctx.arc(x, sy, r, -Math.PI / 2, Math.PI / 2, false); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + w, sy, r, Math.PI / 2, Math.PI * 1.5, false); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
}

function drawSatinRibbonBow(ctx, cx, cy, scale = 1.0, fill = '#FF7EB6', stroke = '#FFFFFF') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = fill;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.bezierCurveTo(-18, 34, -38, 48, -28, 78);
    ctx.moveTo(4, 6);
    ctx.bezierCurveTo(18, 34, 40, 46, 30, 80);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.bezierCurveTo(-17, 34, -35, 48, -26, 75);
    ctx.moveTo(4, 8);
    ctx.bezierCurveTo(17, 34, 37, 46, 28, 77);
    ctx.stroke();

    drawCuteBow(ctx, 0, 0, 56, fill, stroke);
    ctx.restore();
}

function drawSakuraPetalDrift(ctx, W, H) {
    const petals = [
        [105, 290, 22, 0.45, 0.72], [175, 520, 16, -0.65, 0.58], [92, 860, 20, 0.85, 0.65],
        [168, 1280, 18, -0.35, 0.60], [112, 1640, 22, 0.55, 0.70],
        [W - 110, 310, 20, -0.5, 0.70], [W - 172, 660, 17, 0.7, 0.55], [W - 96, 1020, 22, -0.4, 0.68],
        [W - 165, 1410, 18, 0.6, 0.58], [W - 106, 1690, 20, -0.75, 0.66]
    ];
    petals.forEach(([px, py, sz, rot, alpha]) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(0, -sz * 0.2, 2, 0, 0, sz);
        g.addColorStop(0, '#FFF1F5');
        g.addColorStop(0.6, '#FBCFE8');
        g.addColorStop(1, '#F472B6');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -sz * 0.7);
        ctx.bezierCurveTo(sz * 0.65, -sz * 0.5, sz * 0.55, sz * 0.45, 0, sz * 0.72);
        ctx.bezierCurveTo(-sz * 0.55, sz * 0.45, -sz * 0.65, -sz * 0.5, 0, -sz * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });
}

function drawIridescentBubble(ctx, cx, cy, r) {
    ctx.save();
    const rg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
    rg.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
    rg.addColorStop(0.52, 'rgba(251, 207, 232, 0.18)');
    rg.addColorStop(0.82, 'rgba(216, 180, 254, 0.36)');
    rg.addColorStop(0.95, 'rgba(186, 230, 253, 0.55)');
    rg.addColorStop(1, 'rgba(255, 255, 255, 0.78)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(1.5, r * 0.045);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.34, cy - r * 0.36, r * 0.24, r * 0.12, -0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.32, cy + r * 0.36, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawCheckeredStrip(ctx, x, y, w, h, cell = 18, colA = '#E85A93', colB = '#FFF4DC', rot = 0) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 4);
    ctx.clip();
    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / cell) + 1;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? colA : colB;
            ctx.fillRect(-w / 2 + c * cell, -h / 2 + r * cell, cell, cell);
        }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
}

function drawNotebookSpiralRings(ctx, x, yStart, yEnd, step = 66) {
    ctx.save();
    for (let ry = yStart; ry <= yEnd; ry += step) {
        ctx.fillStyle = 'rgba(184, 51, 106, 0.20)';
        ctx.beginPath();
        ctx.arc(x + 26, ry, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C4A594';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 10, ry - 4);
        ctx.bezierCurveTo(x + 6, ry - 14, x + 26, ry - 12, x + 26, ry);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 6, ry - 6);
        ctx.bezierCurveTo(x + 6, ry - 13, x + 20, ry - 11, x + 23, ry - 3);
        ctx.stroke();
    }
    ctx.restore();
}

function drawWashiTapePiece(ctx, cx, cy, w, h, rot = -0.35, fill = 'rgba(255, 224, 102, 0.78)', label = '') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.shadowColor = 'rgba(91, 61, 46, 0.14)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2 - 5, -h / 6);
    ctx.lineTo(w / 2, h / 6);
    ctx.lineTo(w / 2 - 4, h / 2);
    ctx.lineTo(-w / 2 + 4, h / 2);
    ctx.lineTo(-w / 2, h / 6);
    ctx.lineTo(-w / 2 + 5, -h / 6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (label) {
        ctx.fillStyle = 'rgba(138, 59, 94, 0.85)';
        ctx.font = '900 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, 0, 5);
    }
    ctx.restore();
}

function drawVintagePostageStamp(ctx, cx, cy, w = 136, h = 164, rot = -0.10) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.shadowColor = 'rgba(55, 48, 36, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = '#C4A882';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 6]);
    ctx.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
    ctx.setLineDash([]);

    ctx.fillStyle = '#4E5340';
    ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w - 24, h - 46);

    ctx.fillStyle = '#E7D5B8';
    ctx.font = '900 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AIR MAIL · HK', 0, -h / 2 + 32);

    if (typeof drawPressedBlueFlower === 'function') {
        drawPressedBlueFlower(ctx, 0, -4, 52, 0.2);
    }

    ctx.fillStyle = '#4E5340';
    ctx.font = '900 13px Georgia, serif';
    ctx.fillText('ROSIE  149¢', 0, h / 2 - 11);

    ctx.strokeStyle = 'rgba(78, 83, 64, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const yy = h * 0.14 + i * 11;
        ctx.moveTo(w * 0.08, yy);
        ctx.quadraticCurveTo(w * 0.30, yy - 6, w * 0.52, yy);
        ctx.quadraticCurveTo(w * 0.68, yy + 6, w * 0.84, yy);
        ctx.stroke();
    }
    ctx.restore();
}

function drawFilmLightLeak(ctx, W, H) {
    ctx.save();
    const g1 = ctx.createRadialGradient(W * 0.04, H * 0.26, 20, W * 0.04, H * 0.26, 420);
    g1.addColorStop(0, 'rgba(251, 146, 60, 0.26)');
    g1.addColorStop(0.5, 'rgba(244, 63, 94, 0.14)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.96, H * 0.74, 20, W * 0.96, H * 0.74, 460);
    g2.addColorStop(0, 'rgba(250, 204, 21, 0.20)');
    g2.addColorStop(0.55, 'rgba(217, 119, 6, 0.09)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.6;
    [[64, 64], [W - 64, 64], [64, H - 64], [W - 64, H - 64]].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy);
        ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14);
        ctx.stroke();
    });
    ctx.restore();
}

function drawDigicamHud(ctx, W, H) {
    ctx.save();
    ctx.strokeStyle = '#B8336A';
    ctx.lineWidth = 4;
    const m = 34, len = 34;
    ctx.beginPath(); ctx.moveTo(m, m + len); ctx.lineTo(m, m); ctx.lineTo(m + len, m); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - m - len, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m, H - m - len); ctx.lineTo(m, H - m); ctx.lineTo(m + len, H - m); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - m - len, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - len); ctx.stroke();

    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.arc(72, 68, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B8336A';
    ctx.font = '900 20px Inter, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('REC  00:04', 88, 75);

    ctx.strokeStyle = '#B8336A';
    ctx.lineWidth = 3;
    ctx.strokeRect(W - 116, 56, 44, 22);
    ctx.fillStyle = '#B8336A';
    ctx.fillRect(W - 72, 62, 6, 10);
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(W - 111, 61, 34, 12);
    ctx.restore();
}

function drawChristmasBokehGlow(ctx, W, H) {
    const bokeh = [
        [130, 420, 46, 'rgba(254, 240, 138, 0.16)'],
        [88, 740, 32, 'rgba(255, 255, 255, 0.13)'],
        [182, 1080, 54, 'rgba(250, 204, 21, 0.14)'],
        [94, 1400, 36, 'rgba(254, 240, 138, 0.16)'],
        [W - 112, 340, 42, 'rgba(254, 240, 138, 0.16)'],
        [W - 168, 780, 52, 'rgba(255, 255, 255, 0.12)'],
        [W - 92, 1180, 38, 'rgba(250, 204, 21, 0.15)'],
        [W - 150, 1620, 48, 'rgba(254, 240, 138, 0.14)']
    ];
    bokeh.forEach(([bx, by, br, col]) => {
        ctx.save();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.20)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    });
}

function drawStoryOuterWallpaper(ctx, W, H, themeId) {
    const g = ctx.createLinearGradient(0, 0, W * 0.85, H);
    let orbs = [];

    if (themeId === 'rosie_classic') {
        // Signature Rosie Strawberry-Milk & Oat-Cream Pop-Up Aurora
        g.addColorStop(0, '#FFE4F0');
        g.addColorStop(0.48, '#FFF7F0');
        g.addColorStop(1, '#F6E8D9');
        orbs = [
            { x: W * 0.88, y: H * 0.12, r: 460, c0: 'rgba(255, 224, 102, 0.36)', c1: 'rgba(255, 224, 102, 0)' },
            { x: W * 0.12, y: H * 0.30, r: 440, c0: 'rgba(232, 90, 147, 0.22)', c1: 'rgba(232, 90, 147, 0)' },
            { x: W * 0.84, y: H * 0.86, r: 480, c0: 'rgba(244, 132, 168, 0.26)', c1: 'rgba(244, 132, 168, 0)' }
        ];
    } else if (themeId === 'nordic_white') {
        g.addColorStop(0, '#FFF5EC');
        g.addColorStop(0.48, '#FDF7F2');
        g.addColorStop(1, '#FFEBF3');
        orbs = [
            { x: W * 0.86, y: H * 0.14, r: 440, c0: 'rgba(255, 224, 102, 0.24)', c1: 'rgba(255, 224, 102, 0)' },
            { x: W * 0.18, y: H * 0.78, r: 460, c0: 'rgba(251, 207, 232, 0.36)', c1: 'rgba(251, 207, 232, 0)' }
        ];
    } else if (themeId === 'deep_sea') {
        g.addColorStop(0, '#E9D5FF');
        g.addColorStop(0.36, '#FCE7F3');
        g.addColorStop(0.72, '#E0F2FE');
        g.addColorStop(1, '#F5D0FE');
        orbs = [
            { x: W * 0.84, y: H * 0.16, r: 500, c0: 'rgba(192, 132, 252, 0.32)', c1: 'rgba(192, 132, 252, 0)' },
            { x: W * 0.16, y: H * 0.54, r: 480, c0: 'rgba(244, 114, 182, 0.24)', c1: 'rgba(244, 114, 182, 0)' },
            { x: W * 0.78, y: H * 0.86, r: 460, c0: 'rgba(125, 211, 252, 0.26)', c1: 'rgba(125, 211, 252, 0)' }
        ];
    } else if (themeId === 'sakura_pink') {
        g.addColorStop(0, '#FFF5F8');
        g.addColorStop(0.48, '#FFE1EE');
        g.addColorStop(1, '#FFF8F0');
        orbs = [
            { x: W * 0.50, y: H * 0.24, r: 560, c0: 'rgba(255, 255, 255, 0.78)', c1: 'rgba(255, 255, 255, 0)' },
            { x: W * 0.14, y: H * 0.72, r: 460, c0: 'rgba(244, 114, 182, 0.24)', c1: 'rgba(244, 114, 182, 0)' },
            { x: W * 0.86, y: H * 0.84, r: 440, c0: 'rgba(253, 186, 116, 0.20)', c1: 'rgba(253, 186, 116, 0)' }
        ];
    } else if (themeId === 'christmas_xmas') {
        g.addColorStop(0, '#991B1B');
        g.addColorStop(0.50, '#7F1D1D');
        g.addColorStop(1, '#450A0A');
        orbs = [
            { x: W * 0.50, y: H * 0.44, r: 660, c0: 'rgba(250, 204, 21, 0.26)', c1: 'rgba(250, 204, 21, 0)' },
            { x: W * 0.86, y: H * 0.16, r: 460, c0: 'rgba(254, 240, 138, 0.30)', c1: 'rgba(254, 240, 138, 0)' },
            { x: W * 0.14, y: H * 0.84, r: 480, c0: 'rgba(22, 163, 74, 0.24)', c1: 'rgba(22, 163, 74, 0)' }
        ];
    } else if (themeId === 'mustard_pop') {
        g.addColorStop(0, '#FFF8D6');
        g.addColorStop(0.52, '#FEF08A');
        g.addColorStop(1, '#FDBA74');
        orbs = [
            { x: W * 0.86, y: H * 0.14, r: 480, c0: 'rgba(245, 158, 11, 0.32)', c1: 'rgba(245, 158, 11, 0)' },
            { x: W * 0.16, y: H * 0.80, r: 460, c0: 'rgba(232, 90, 147, 0.18)', c1: 'rgba(232, 90, 147, 0)' }
        ];
    } else if (themeId === 'kraft_botanical') {
        g.addColorStop(0, '#F4EDE2');
        g.addColorStop(0.54, '#E8DDCC');
        g.addColorStop(1, '#D8CBB6');
        orbs = [
            { x: W * 0.82, y: H * 0.16, r: 460, c0: 'rgba(244, 114, 182, 0.18)', c1: 'rgba(244, 114, 182, 0)' },
            { x: W * 0.18, y: H * 0.78, r: 460, c0: 'rgba(196, 154, 108, 0.26)', c1: 'rgba(196, 154, 108, 0)' }
        ];
    } else {
        g.addColorStop(0, '#141419');
        g.addColorStop(0.52, '#1C1B22');
        g.addColorStop(1, '#0C0C0F');
        orbs = [
            { x: W * 0.50, y: H * 0.45, r: 620, c0: 'rgba(255, 255, 255, 0.06)', c1: 'rgba(255, 255, 255, 0)' },
            { x: W * 0.85, y: H * 0.14, r: 420, c0: 'rgba(250, 204, 21, 0.10)', c1: 'rgba(250, 204, 21, 0)' }
        ];
    }

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    orbs.forEach(o => {
        const rg = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        rg.addColorStop(0, o.c0);
        rg.addColorStop(1, o.c1);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
    });

    if (themeId === 'rosie_classic') {
        ctx.save();
        ctx.fillStyle = 'rgba(232, 90, 147, 0.05)';
        ctx.font = '900 220px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ROSIE', W / 2, H * 0.34);
        ctx.fillText('STUDIO', W / 2, H * 0.68);
        ctx.restore();

        drawCheckeredStrip(ctx, -20, 62, 230, 36, 18, '#E85A93', '#FFF4DC', -0.28);
        drawCheckeredStrip(ctx, W - 210, H - 110, 230, 36, 18, '#E85A93', '#FFF4DC', -0.28);

        ctx.save();
        ctx.strokeStyle = 'rgba(232, 90, 147, 0.22)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(24, 24, W - 48, H - 48, 30); ctx.stroke();
        ctx.restore();

        drawSparkleStar(ctx, W - 82, 102, 22, '#FFE066', '#B8336A');
        drawSparkleStar(ctx, W - 118, 138, 12, '#E85A93');
        drawSparkleStar(ctx, 84, H - 106, 18, '#E85A93');
    } else if (themeId === 'nordic_white') {
        drawGridPaperPattern(ctx, 0, 0, W, H, 46, 'rgba(184, 132, 118, 0.11)');
        drawNotebookSpiralRings(ctx, 18, 90, H - 90, 74);

        drawWashiTapePiece(ctx, W - 92, 68, 150, 34, 0.38, 'rgba(255, 224, 102, 0.76)', 'DAILY LOG');
        drawSparkleStar(ctx, W - 82, H - 112, 18, '#E85A93');
        drawSparkleStar(ctx, W - 118, H - 84, 11, '#FFE066');
    } else if (themeId === 'sakura_pink') {
        drawCoquetteLaceBorder(ctx, 32, 32, W - 64, H - 64, 'rgba(255, 255, 255, 0.72)', 'rgba(244, 114, 182, 0.30)');
        drawSakuraPetalDrift(ctx, W, H);
        drawWatercolorBlossomSprig(ctx, 125, 132, 1.38, 0.25);
        drawWatercolorBlossomSprig(ctx, W - 120, H - 140, 1.42, -2.75);
        drawSatinRibbonBow(ctx, W - 102, 110, 0.92, '#FF7EB6', '#FFFFFF');
        drawSatinRibbonBow(ctx, 106, H - 155, 0.85, '#F472B6', '#FFFFFF');
    } else if (themeId === 'deep_sea') {
        drawPastelCloudBackdrop(ctx, 0, 0, W, H);
        drawIridescentBubble(ctx, 116, 220, 48);
        drawIridescentBubble(ctx, 174, 286, 22);
        drawIridescentBubble(ctx, W - 118, 360, 56);
        drawIridescentBubble(ctx, 110, H - 340, 52);
        drawIridescentBubble(ctx, W - 122, H - 240, 42);
        drawIridescentBubble(ctx, W - 178, H - 196, 18);

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(26, 26, W - 52, H - 52, 38); ctx.stroke();
        ctx.restore();

        drawDiamondGlitterCross(ctx, 88, 108, 22, '#FFFFFF');
        drawDiamondGlitterCross(ctx, W - 88, 116, 26, '#FFFFFF');
        drawDiamondGlitterCross(ctx, W - 94, H - 110, 20, '#A78BFA');
    } else if (themeId === 'vintage_black') {
        drawFilmLightLeak(ctx, W, H);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(34, 34, W - 68, H - 68);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.strokeRect(42, 42, W - 84, H - 84);
        ctx.restore();

        drawDiamondGlitterCross(ctx, 114, 152, 24, '#FFFFFF');
        drawDiamondGlitterCross(ctx, W - 108, 170, 20, '#FACC15');
        drawDiamondGlitterCross(ctx, 118, H - 154, 18, '#FFFFFF');
        drawDiamondGlitterCross(ctx, W - 112, H - 142, 24, '#FFFFFF');
    } else if (themeId === 'mustard_pop') {
        drawCheckeredStrip(ctx, W - 220, 86, 240, 32, 16, '#6B5344', '#FFFFFF', 0.24);
        drawCheckeredStrip(ctx, -22, H - 122, 240, 32, 16, '#E85A93', '#FFFFFF', 0.24);
        drawDigicamHud(ctx, W, H);
        drawStartPixelBadge(ctx, 140, H - 186, 0.88);
        drawSparkleStar(ctx, 112, 250, 20, '#FFFFFF', '#B8336A');
        drawSparkleStar(ctx, W - 106, H - 230, 22, '#E85A93', '#FFFFFF');
    } else if (themeId === 'kraft_botanical') {
        ctx.save();
        ctx.strokeStyle = 'rgba(78, 83, 64, 0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(28, 28, W - 56, H - 56);
        ctx.strokeStyle = 'rgba(196, 154, 108, 0.35)';
        ctx.setLineDash([8, 8]);
        ctx.strokeRect(40, 40, W - 80, H - 80);
        ctx.setLineDash([]);
        ctx.restore();

        drawVintagePostageStamp(ctx, W - 124, 152, 128, 156, 0.09);
        drawPressedBlueFlower(ctx, 118, 168, 76, 0.25);
        drawPressedBlueFlower(ctx, 166, 226, 42, -0.45);
        drawPressedBlueFlower(ctx, W - 124, H - 172, 82, -0.35);
        drawPressedBlueFlower(ctx, W - 184, H - 134, 44, 0.45);
    } else if (themeId === 'christmas_xmas') {
        drawChristmasBokehGlow(ctx, W, H);
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(24, 24, W - 48, H - 48, 32); ctx.stroke();
        ctx.restore();

        drawChristmasPineBough(ctx, 20, 20, false, 1.08);
        drawChristmasPineBough(ctx, W - 20, 20, true, 1.08);
        drawChristmasFairyString(ctx, 110, 32, W - 110, 28, 15, 0.72);
        drawChristmasOrnament(ctx, 114, 140, 26, '#FACC15', 52);
        drawChristmasOrnament(ctx, W - 114, 146, 26, '#F472B6', 58);

        if (typeof drawSnowflakeCrystal === 'function') {
            drawSnowflakeCrystal(ctx, 134, 305, 26, '#FFFFFF', 'rgba(254, 240, 138, 0.45)', 2.4);
            drawSnowflakeCrystal(ctx, W - 132, 325, 24, '#FFFFFF', 'rgba(251, 207, 232, 0.45)', 2.2);
            drawSnowflakeCrystal(ctx, 126, H - 305, 24, '#FFFFFF', 'rgba(254, 240, 138, 0.45)', 2.2);
            drawSnowflakeCrystal(ctx, W - 122, H - 285, 28, '#FFFFFF', 'rgba(251, 207, 232, 0.45)', 2.4);
        }
        drawChristmasGiftBox(ctx, 116, H - 118, 68, '#15803D', '#FACC15', -0.14);
        drawChristmasGiftBox(ctx, W - 116, H - 118, 68, '#E11D48', '#FACC15', 0.14);
    }
}

function drawBottomCenterPill(ctx, W, pillY, todayStr, themeId = 'rosie_classic') {
    const pillW = 540, pillH = 54;
    const pillX = (W - pillW) / 2;
    const isEn = typeof uiLang !== 'undefined' && uiLang === 'en';

    const styles = {
        rosie_classic: { c0: '#FFE066', c1: '#FFF3C4', c2: '#FFD1E8', stroke: 'rgba(255,255,255,0.92)', ink: '#8A3B5E', textZh: `🐰 인생네컷 × ROSIE 兔仔四格 · ${todayStr}`, textEn: `🐰 ROSIE 4-CUT × STAR-TAIL STUDIO · ${todayStr}` },
        nordic_white: { c0: '#FFFFFF', c1: '#FFF5EC', c2: '#FFE4F0', stroke: 'rgba(184,51,106,0.28)', ink: '#6B5344', textZh: `📓 ROSIE DAILY NOTE · 奶油兔手帳 · ${todayStr}`, textEn: `📓 ROSIE DAILY NOTE · 4-CUT · ${todayStr}` },
        sakura_pink: { c0: '#FF5FA2', c1: '#FF85BC', c2: '#F472B6', stroke: '#FFFFFF', ink: '#FFFFFF', textZh: `🌸 SAKURA COQUETTE · 心心四格 · ${todayStr}`, textEn: `🌸 SAKURA COQUETTE · HEART 4-CUT · ${todayStr}` },
        deep_sea: { c0: 'rgba(255,255,255,0.88)', c1: 'rgba(243,232,255,0.92)', c2: 'rgba(252,231,243,0.90)', stroke: '#FFFFFF', ink: '#6D28D9', textZh: `☁️ STARRY CLOUD · 雲海星星四格 · ${todayStr}`, textEn: `☁️ STARRY CLOUD · DREAMY 4-CUT · ${todayStr}` },
        vintage_black: { c0: '#18181B', c1: '#27272A', c2: '#18181B', stroke: 'rgba(250,204,21,0.72)', ink: '#FDE047', textZh: `✨ ROSIE NOIR · 35MM 雜誌四格 · ${todayStr}`, textEn: `✨ ROSIE NOIR · 35MM EDITORIAL · ${todayStr}` },
        christmas_xmas: { c0: '#DC2626', c1: '#B91C1C', c2: '#15803D', stroke: '#FACC15', ink: '#FEF08A', textZh: `🎄 MERRY ROSIEMAS · 聖誕兔四格 · ${todayStr}`, textEn: `🎄 MERRY ROSIEMAS · HOLIDAY 4-CUT · ${todayStr}` },
        mustard_pop: { c0: '#E85A93', c1: '#F472B6', c2: '#E85A93', stroke: '#FFE066', ink: '#FFE066', textZh: `🕹️ ROSIE Y2K POP · DIGICAM 四格 · ${todayStr}`, textEn: `🕹️ ROSIE Y2K POP · DIGICAM 4-CUT · ${todayStr}` },
        kraft_botanical: { c0: '#4E5340', c1: '#3F4336', c2: '#4E5340', stroke: '#DFC49D', ink: '#F5EFE6', textZh: `🪻 KRAFT JOURNAL · 牛皮花藝四格 · ${todayStr}`, textEn: `🪻 KRAFT JOURNAL · BOTANICAL 4-CUT · ${todayStr}` }
    };
    const st = styles[themeId] || styles.rosie_classic;

    ctx.save();
    ctx.shadowColor = 'rgba(74, 20, 44, 0.18)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const pg = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
    pg.addColorStop(0, st.c0);
    pg.addColorStop(0.55, st.c1);
    pg.addColorStop(1, st.c2);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 27);
    ctx.stroke();
    ctx.fillStyle = st.ink;
    ctx.textAlign = 'center';
    ctx.font = '900 21px "Zen Maru Gothic", "Noto Sans TC", Inter, sans-serif';
    ctx.fillText(isEn ? st.textEn : st.textZh, W / 2, pillY + 34);
    ctx.restore();
}

function drawThemeTitleMasthead(ctx, W, baseY, themeId, is2x2 = false) {
    ctx.save();
    ctx.textAlign = 'center';
    const sz = is2x2 ? 80 : 64;

    if (themeId === 'vintage_black') {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${is2x2 ? 78 : 62}px Georgia, "Times New Roman", serif`;
        ctx.fillText('R O S I E', W / 2, baseY - (is2x2 ? 12 : 4));
        ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
        ctx.font = `800 ${is2x2 ? 17 : 14}px Inter, sans-serif`;
        ctx.fillText('ISSUE NO. 04   ·   THE STAR-TAIL EDIT', W / 2, baseY + (is2x2 ? 20 : 18));
    } else if (themeId === 'deep_sea') {
        ctx.fillStyle = 'rgba(109, 40, 217, 0.22)';
        ctx.font = `900 ${is2x2 ? 64 : 52}px Inter, sans-serif`;
        ctx.fillText('R O S I E   C L O U D', W / 2 + 3, baseY + 3);
        ctx.fillStyle = '#6D28D9';
        ctx.fillText('R O S I E   C L O U D', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = 'rgba(109, 40, 217, 0.72)';
            ctx.font = '800 17px Inter, sans-serif';
            ctx.fillText('☁️  S T A R R Y   A U R A   ·   4 - C U T  ⭐', W / 2, baseY + 34);
        }
    } else if (themeId === 'mustard_pop') {
        ctx.font = `900 ${is2x2 ? 78 : 62}px Inter, sans-serif`;
        ctx.fillStyle = '#B8336A';
        ctx.fillText('ROSIE POP!', W / 2 + 5, baseY + 5);
        ctx.strokeStyle = '#B8336A';
        ctx.lineWidth = 6;
        ctx.strokeText('ROSIE POP!', W / 2, baseY);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('ROSIE POP!', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = '#B8336A';
            ctx.font = '900 18px Inter, monospace';
            ctx.fillText('★  DIGICAM 4-CUT   ·   PRESS START  ★', W / 2, baseY + 34);
        }
    } else if (themeId === 'kraft_botanical') {
        ctx.fillStyle = '#3F4336';
        ctx.font = `italic 700 ${is2x2 ? 74 : 58}px Georgia, serif`;
        ctx.fillText('Rosie Journal', W / 2, baseY - (is2x2 ? 6 : 2));
        ctx.fillStyle = 'rgba(78, 83, 64, 0.75)';
        ctx.font = `700 ${is2x2 ? 16 : 13}px Inter, sans-serif`;
        ctx.fillText('B O T A N I C A L   P R E S S   ·   C O L L E C T E D   M O M E N T S', W / 2, baseY + (is2x2 ? 26 : 18));
    } else if (themeId === 'sakura_pink') {
        ctx.font = `400 ${sz}px "Berkshire Swash", Georgia, serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fillText('Sweet Rosie', W / 2 + 3, baseY + 3);
        ctx.fillStyle = '#DB2777';
        ctx.fillText('Sweet Rosie', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = '#BE185D';
            ctx.font = 'italic 700 20px Georgia, serif';
            ctx.fillText('♡  100% pure sweetness  ·  sakura edition  ♡', W / 2, baseY + 36);
        }
    } else if (themeId === 'nordic_white') {
        ctx.font = `400 ${sz}px "Berkshire Swash", Georgia, serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('Rosie Diary', W / 2 + 3, baseY + 3);
        ctx.fillStyle = '#6B5344';
        ctx.fillText('Rosie Diary', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = '#8A3B5E';
            ctx.font = '800 18px "Zen Maru Gothic", Inter, sans-serif';
            ctx.fillText('✎  today’s mood: fluffy & starry  ♡', W / 2, baseY + 34);
        }
    } else if (themeId === 'christmas_xmas') {
        ctx.font = `400 ${sz}px "Berkshire Swash", Georgia, serif`;
        ctx.fillStyle = '#991B1B';
        ctx.fillText('Merry Rosiemas', W / 2 + 4, baseY + 4);
        ctx.fillStyle = '#FEF08A';
        ctx.fillText('Merry Rosiemas', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
            ctx.font = '900 17px Inter, sans-serif';
            ctx.fillText('❄️  COZY HOLIDAY EDITION  ·  STAR-TAIL STUDIO  ❄️', W / 2, baseY + 34);
        }
    } else {
        ctx.font = `400 ${is2x2 ? 72 : 58}px "Berkshire Swash", Georgia, serif`;
        ctx.fillStyle = '#FFE066';
        ctx.fillText('Rosie Rabbit cam', W / 2 + 3, baseY + 3);
        ctx.fillStyle = '#C9467E';
        ctx.fillText('Rosie Rabbit cam', W / 2, baseY);
        if (is2x2) {
            ctx.fillStyle = '#8A3B5E';
            ctx.font = '900 17px Inter, sans-serif';
            ctx.fillText('🐰  STAR-TAIL POP-UP   ·   LIMITED 4-CUT  ⭐', W / 2, baseY + 34);
        }
    }
    ctx.restore();
}

function draw2x2BottomStoryWidget(ctx, W, yMid, themeId) {
    ctx.save();
    if (themeId === 'deep_sea') {
        const pw = 660, ph = 112, px = (W - pw) / 2, py = yMid - ph / 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 26); ctx.fill(); ctx.stroke();

        const ag = ctx.createLinearGradient(px + 20, py + 18, px + 96, py + 94);
        ag.addColorStop(0, '#F472B6'); ag.addColorStop(1, '#A78BFA');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.roundRect(px + 20, py + 18, 76, 76, 18); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 32px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⭐', px + 58, py + 68);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#6D28D9';
        ctx.font = '900 22px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText('Starlight Lullaby · Rosie Mix', px + 114, py + 48);
        ctx.fillStyle = 'rgba(109, 40, 217, 0.65)';
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillText('NOW PLAYING  ·  ROSIE CLOUD STUDIO', px + 114, py + 72);

        ctx.fillStyle = 'rgba(109, 40, 217, 0.16)';
        ctx.beginPath(); ctx.roundRect(px + 114, py + 84, 410, 8, 4); ctx.fill();
        ctx.fillStyle = '#8B5CF6';
        ctx.beginPath(); ctx.roundRect(px + 114, py + 84, 275, 8, 4); ctx.fill();

        ctx.fillStyle = '#8B5CF6';
        ctx.beginPath(); ctx.arc(px + pw - 52, py + ph / 2, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(px + pw - 58, py + ph / 2 - 10);
        ctx.lineTo(px + pw - 42, py + ph / 2);
        ctx.lineTo(px + pw - 58, py + ph / 2 + 10);
        ctx.closePath(); ctx.fill();
    } else if (themeId === 'nordic_white') {
        const pw = 640, ph = 104, px = (W - pw) / 2, py = yMid - ph / 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.strokeStyle = 'rgba(184, 51, 106, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#6B5344';
        ctx.font = '900 19px "Zen Maru Gothic", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('☑  CUTE POSE     ☑  BESTIES     ☑  ROSIE MAGIC', W / 2, py + 44);
        ctx.fillStyle = 'rgba(138, 59, 94, 0.68)';
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillText('—  saved in my favorite bunny memories notebook  —', W / 2, py + 78);
    } else if (themeId === 'sakura_pink') {
        drawSatinRibbonBow(ctx, W / 2 - 260, yMid - 8, 0.68, '#FF7EB6', '#FFFFFF');
        drawSatinRibbonBow(ctx, W / 2 + 260, yMid - 8, 0.68, '#FF7EB6', '#FFFFFF');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(W / 2 - 205, yMid - 34, 410, 68, 34); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#BE185D';
        ctx.font = 'italic 700 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('♡  Soft Moments & Sweet Smiles  ♡', W / 2, yMid + 8);
    } else if (themeId === 'vintage_black') {
        const pw = 760, px = (W - pw) / 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, yMid - 36); ctx.lineTo(px + pw, yMid - 36); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, yMid + 36); ctx.lineTo(px + pw, yMid + 36); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.font = '800 18px Inter, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PORTRA 400   ·   35MM   ·   f/2.0   ·   ROSIE NOIR EDIT', W / 2, yMid + 7);
    } else if (themeId === 'kraft_botanical') {
        const pw = 680, px = (W - pw) / 2;
        ctx.strokeStyle = 'rgba(78, 83, 64, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, yMid + 22); ctx.lineTo(px + pw, yMid + 22); ctx.stroke();
        ctx.fillStyle = '#3F4336';
        ctx.font = 'italic 600 26px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('“Collected little moments, pressed like wildflowers.”', W / 2, yMid + 4);
    } else if (themeId === 'mustard_pop') {
        const pw = 660, ph = 84, px = (W - pw) / 2, py = yMid - ph / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#B8336A';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#B8336A';
        ctx.font = '900 21px Inter, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ FLASH ON   ·   ISO 400   ·   ROSIE CAM 2000', W / 2, yMid + 7);
    } else if (themeId === 'christmas_xmas') {
        drawCandyCane(ctx, W / 2 - 260, yMid, 72, -0.35);
        drawCandyCane(ctx, W / 2 + 260, yMid, 72, 0.35);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.94)';
        ctx.font = 'italic 700 28px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨  Wishing You a Cozy & Fluffy Rosiemas  ✨', W / 2, yMid + 10);
    } else {
        const pw = 660, ph = 92, px = (W - pw) / 2, py = yMid - ph / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E85A93';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.fillRect(px + 3, py + 3, 18, ph - 6);
        ctx.fillStyle = '#B8336A';
        ctx.font = '900 18px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ADMIT ONE  ·  ROSIE RABBIT PHOTO EXHIBITION  ·  VIP PASS', W / 2 + 8, yMid - 4);
        ctx.fillStyle = 'rgba(138, 59, 94, 0.72)';
        ctx.font = '800 14px Inter, monospace';
        ctx.fillText('NO. RS-149.26   |   STAR-TAIL EDITION   |   ★ 100% CUTE', W / 2 + 8, yMid + 24);
    }
    ctx.restore();
}

function drawFourCutCardEdgeAccents(ctx, cardX, cardY, cardW, cardH, themeId) {
    ctx.save();
    if (themeId === 'nordic_white') {
        drawWashiTapePiece(ctx, cardX + 18, cardY + 6, 132, 32, -0.52, 'rgba(255, 224, 102, 0.82)', 'ROSIE');
        drawWashiTapePiece(ctx, cardX + cardW - 16, cardY + cardH - 12, 136, 32, -0.46, 'rgba(251, 207, 232, 0.86)', 'NOTE');
    } else if (themeId === 'kraft_botanical') {
        drawWashiTapePiece(ctx, cardX + cardW / 2, cardY - 4, 164, 34, -0.04, 'rgba(223, 196, 157, 0.88)', '');
        drawPressedBlueFlower(ctx, cardX + 10, cardY + cardH - 20, 62, -0.25);
    } else if (themeId === 'sakura_pink') {
        drawCuteBow(ctx, cardX + cardW - 10, cardY + 14, 46, '#FF5FA2', '#FFFFFF');
    }
    ctx.restore();
}

function drawEditorialPosterDecor(ctx, W, H, themeId, layout, cardX, cardY, cardW, cardH, slots) {
    const isXmas = themeId === 'christmas_xmas';
    const isNoir = themeId === 'vintage_black';
    const isDarkOuter = isXmas || isNoir;
    const inkPrimary = isNoir ? '#FFFFFF'
        : isXmas ? '#FEF08A'
        : themeId === 'sakura_pink' ? '#BE185D'
        : themeId === 'mustard_pop' ? '#B8336A'
        : themeId === 'kraft_botanical' ? '#3F4336'
        : themeId === 'deep_sea' ? '#6D28D9'
        : themeId === 'nordic_white' ? '#6B5344'
        : '#B8336A';
    const accentSeal = isXmas ? 'rgba(250, 204, 21, 0.82)'
        : isNoir ? 'rgba(250, 204, 21, 0.72)'
        : themeId === 'sakura_pink' ? 'rgba(219, 39, 119, 0.48)'
        : themeId === 'kraft_botanical' ? 'rgba(78, 83, 64, 0.55)'
        : themeId === 'deep_sea' ? 'rgba(109, 40, 217, 0.45)'
        : 'rgba(232, 90, 147, 0.45)';
    const todayStr = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');

    ctx.save();
    if (layout === '1x4') {
        drawThemeTitleMasthead(ctx, W, 102, themeId, false);

        const leftMidX = Math.round(cardX * 0.5);
        if (isXmas) {
            drawChristmasOrnament(ctx, leftMidX, 620, 30, '#16A34A', 76);
            drawCandyCane(ctx, leftMidX, 940, 96, -0.22);
            if (typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'santa_rosie', x: leftMidX / W, y: 1240 / H, scale: 0.58, rot: -10 }, W, H, false, 0.72);
            }
            drawChristmasGiftBox(ctx, leftMidX, 1510, 74, '#FACC15', '#DC2626', 0.10);
        } else if (themeId === 'nordic_white') {
            ctx.save();
            ctx.translate(leftMidX + 8, 720);
            ctx.rotate(-0.08);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.strokeStyle = 'rgba(184, 51, 106, 0.24)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(-84, -96, 168, 192, 16); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#6B5344';
            ctx.font = '900 15px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('TODAY’S LOG', -62, -62);
            ctx.font = '800 14px "Zen Maru Gothic", Inter, sans-serif';
            ctx.fillText('☑ cute pose', -62, -26);
            ctx.fillText('☑ good vibes', -62, 6);
            ctx.fillText('☑ rosie love', -62, 38);
            ctx.fillStyle = '#E85A93';
            ctx.fillText('♥ 100% soft!', -62, 72);
            ctx.restore();
        } else if (themeId === 'deep_sea') {
            ctx.save();
            ctx.translate(leftMidX, 820);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(-145, -24, 290, 48, 24); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#6D28D9';
            ctx.font = '900 16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('☁️  MOOD: STARRY · 99%', 0, 6);
            ctx.restore();
        } else if (themeId === 'sakura_pink') {
            ctx.save();
            ctx.translate(leftMidX, 860);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = 'rgba(219, 39, 119, 0.56)';
            ctx.font = 'italic 700 22px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('♡   soft moments & sweet memories   ♡', 0, 7);
            ctx.restore();
        } else if (themeId === 'vintage_black') {
            ctx.save();
            ctx.translate(leftMidX, 880);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
            ctx.font = '800 17px Inter, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('KODAK PORTRA 400   ·   35MM   ·   f/2.0', 0, 6);
            ctx.restore();
        } else if (themeId === 'kraft_botanical') {
            ctx.save();
            ctx.translate(leftMidX, 920);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = 'rgba(63, 67, 54, 0.52)';
            ctx.font = 'italic 700 21px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('Collected Memories  ·  Pressed Botanicals', 0, 7);
            ctx.restore();
        } else if (themeId === 'mustard_pop') {
            ctx.save();
            ctx.translate(leftMidX, 840);
            ctx.rotate(-0.10);
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#B8336A';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(-78, -42, 156, 84, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#B8336A';
            ctx.font = '900 16px Inter, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('⚡ FLASH ON', 0, -8);
            ctx.fillStyle = '#EF4444';
            ctx.fillText('ISO 400 ★', 0, 22);
            ctx.restore();
        } else {
            ctx.save();
            ctx.translate(leftMidX, 840);
            ctx.rotate(-0.10);
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#E85A93';
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(-80, -52, 160, 104, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#FFE066';
            ctx.fillRect(-77, -49, 154, 24);
            ctx.fillStyle = '#8A3B5E';
            ctx.font = '900 12px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ADMIT ONE · VIP', 0, -33);
            ctx.font = '900 16px Inter, sans-serif';
            ctx.fillText('ROSIE POP-UP', 0, 4);
            ctx.font = '700 11px Inter, monospace';
            ctx.fillStyle = 'rgba(138, 59, 94, 0.75)';
            ctx.fillText('STAR-TAIL ⭐', 0, 28);
            ctx.restore();
        }

        const rightMidX = Math.round(cardX + cardW + (W - (cardX + cardW)) * 0.48);
        if (isXmas) {
            drawChristmasOrnament(ctx, rightMidX, 460, 28, '#FACC15', 64);
            if (typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'xmas_tree', x: rightMidX / W, y: 1030 / H, scale: 0.60, rot: 6 }, W, H, false, 0.72);
            }
            drawCandyCane(ctx, rightMidX, 1525, 88, 0.24);
        }

        const verticalTags = {
            rosie_classic: 'KOREAN  LIFE4CUT   ×   ROSIE  RABBIT  EDITION',
            nordic_white: 'BUNNY  DIARY   ×   ROSIE  SCRAPBOOK  EDITION',
            sakura_pink: 'BALLETCORE  SAKURA   ×   HEART  4-CUT  STUDIO',
            deep_sea: 'STARRY  CLOUD  AURA   ×   ROSIE  DREAMLAND',
            vintage_black: 'ROSIE  NOIR   ·   EDITORIAL  CONTACT  SHEET',
            christmas_xmas: 'MERRY  ROSIEMAS   ×   COZY  HOLIDAY  EDITION',
            mustard_pop: 'RETRO  DIGICAM  2000   ×   ROSIE  POP  BOOTH',
            kraft_botanical: 'KINFOLK  PRESS   ×   BOTANICAL  ROSIE  CUT'
        };
        ctx.save();
        ctx.translate(rightMidX, isXmas ? 740 : 760);
        ctx.rotate(Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = isDarkOuter
            ? (isXmas ? 'rgba(254, 240, 138, 0.48)' : 'rgba(255, 255, 255, 0.34)')
            : (themeId === 'sakura_pink' ? 'rgba(190, 24, 93, 0.32)' : themeId === 'kraft_botanical' ? 'rgba(63, 67, 54, 0.36)' : themeId === 'deep_sea' ? 'rgba(109, 40, 217, 0.32)' : 'rgba(184, 51, 106, 0.30)');
        ctx.font = '900 19px Inter, sans-serif';
        ctx.fillText(verticalTags[themeId] || verticalTags.rosie_classic, 0, 8);
        ctx.restore();

        ctx.save();
        ctx.translate(rightMidX, 1300);
        ctx.rotate(-0.14);
        ctx.strokeStyle = accentSeal;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = inkPrimary;
        ctx.globalAlpha = isDarkOuter ? 0.90 : 0.74;
        ctx.textAlign = 'center';
        ctx.font = '900 12px Inter, sans-serif';
        ctx.fillText(isXmas ? '🎄 MERRY XMAS 🎄' : themeId === 'sakura_pink' ? '🌸 SWEET CUT 🌸' : '★ 인생네컷 ★', 0, -11);
        ctx.font = '900 18px Inter, sans-serif';
        ctx.fillText('ROSIE', 0, 11);
        ctx.font = '800 11px Inter, sans-serif';
        ctx.fillText(isXmas ? 'STAR POLE' : isNoir ? 'ISSUE 04' : 'STAR-TAIL', 0, 29);
        ctx.restore();

        drawBottomCenterPill(ctx, W, 1814, todayStr, themeId);
    } else if (layout === '2x2') {
        drawThemeTitleMasthead(ctx, W, cardY - 122, themeId, true);

        drawSparkleStar(ctx, cardX + 54, cardY - 146, 16, inkPrimary);
        drawSparkleStar(ctx, cardX + cardW - 54, cardY - 134, 18, isXmas ? '#FACC15' : '#FF4D9D');
        if (isXmas && typeof drawStickerVector === 'function') {
            drawStickerVector(ctx, { type: 'santa_rosie', x: (cardX + 95) / W, y: (cardY - 175) / H, scale: 0.58, rot: -10 }, W, H, false, 0.72);
            drawStickerVector(ctx, { type: 'xmas_tree', x: (cardX + cardW - 95) / W, y: (cardY - 175) / H, scale: 0.58, rot: 8 }, W, H, false, 0.72);
        }

        const widgetMidY = Math.round((cardY + cardH + 1814) / 2);
        draw2x2BottomStoryWidget(ctx, W, widgetMidY, themeId);

        drawBottomCenterPill(ctx, W, 1814, todayStr, themeId);
    }
    ctx.restore();
}

function drawRosieEmblemLogo(ctx, cx, cy, size) {
    // Signature Rosie Rabbit brand mark: plush oat-beige bunny head, floppy ears, rosy pink button nose, sweet smile & mini golden star!
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);

    // Floppy rounded ears
    ctx.fillStyle = '#E2D0BC';
    ctx.strokeStyle = '#6B5344';
    ctx.lineWidth = 4.2;
    ctx.save();
    ctx.translate(-22, -32);
    ctx.rotate(-0.38);
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(22, -32);
    ctx.rotate(0.38);
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Round plush head
    ctx.fillStyle = '#EFE1D2';
    ctx.beginPath(); ctx.ellipse(0, 6, 38, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Tiny close-set dark bead eyes
    ctx.fillStyle = '#231B17';
    ctx.beginPath(); ctx.arc(-11, -4, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -4, 3.8, 0, Math.PI * 2); ctx.fill();

    // Soft cheek blush
    ctx.fillStyle = 'rgba(244, 132, 168, 0.55)';
    ctx.beginPath(); ctx.ellipse(-22, 8, 6.5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22, 8, 6.5, 4, 0, 0, Math.PI * 2); ctx.fill();

    // Signature plump rosy pink nose
    ctx.fillStyle = '#EE7A9C';
    ctx.strokeStyle = '#A84264';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 7, 10, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.ellipse(-3, 4.5, 3, 1.8, -0.3, 0, Math.PI * 2); ctx.fill();

    // Sweet curved smile
    ctx.strokeStyle = '#231B17';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 19);
    ctx.quadraticCurveTo(0, 29, 12, 19);
    ctx.stroke();

    // Mini plush star tail charm tucked beside bottom-right!
    if (typeof drawPlushStarTailShape === 'function') {
        drawPlushStarTailShape(ctx, 36, 28, 13, 7, '#FFE066', '#B8336A', 2.4);
    }

    ctx.restore();
}

function drawMiniQRCode(ctx, x, y, size, color = '#111827') {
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

function drawRosieBoutiqueBadge(ctx, x, y, w, h) {
    ctx.save();
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#FFF5CC');
    bg.addColorStop(1, '#FFE4F0');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(14, w * 0.10));
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 90, 147, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawRosieEmblemLogo(ctx, x + w / 2, y + h * 0.42, Math.min(h * 0.56, w * 0.50));

    ctx.fillStyle = '#B8336A';
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(w * 0.138)}px Inter, sans-serif`;
    ctx.fillText('ROSIE CAM', x + w / 2, y + h * 0.87);
    ctx.restore();
}

function getThemeDateStampText(themeId, todayDot) {
    if (themeId === 'nordic_white') return `BUNNY NOTE · ${todayDot}`;
    if (themeId === 'sakura_pink') return `🌸 SAKURA 4CUT · ${todayDot}`;
    if (themeId === 'deep_sea') return `☁️ STARRY CLOUD · ${todayDot}`;
    if (themeId === 'christmas_xmas') return `🎄 XMAS EDITION · ${todayDot}`;
    if (themeId === 'mustard_pop') return `🕹️ START POP · ${todayDot}`;
    if (themeId === 'kraft_botanical') return `🪻 KRAFT PRESS · ${todayDot}`;
    if (themeId === 'vintage_black') {
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        return `'${yy} ${mm} ${dd} · 35MM FILM`;
    }
    return `ROSIE4CUT · ${todayDot}`;
}

function drawBottomBracketDateTag(ctx, x, baselineY, label, color, strokeColor, fontSize = 13) {
    ctx.save();
    ctx.font = `900 ${fontSize}px Inter, "Noto Sans TC", sans-serif`;
    const textW = ctx.measureText(label).width;
    const padL = 10;
    const lineW = textW + padL + 10;
    const topY = baselineY - fontSize - 3;
    const botY = baselineY + 6;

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

function drawIntegratedRosieFooter(ctx, opts) {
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

    const accentColor = isDark ? '#FFE066' : (themeId === 'sakura_pink' ? '#DB2777' : '#B8336A');
    const mainInk = isDark ? '#FFFFFF' : '#3B2820';
    const subInk = isDark ? 'rgba(255, 255, 255, 0.80)' : '#6B5344';
    const qrInk = isDark ? '#FFFFFF' : '#3B2820';
    const bracketStroke = isDark ? 'rgba(255, 224, 102, 0.72)' : (themeId === 'sakura_pink' ? 'rgba(219, 39, 119, 0.55)' : 'rgba(184, 51, 106, 0.50)');

    if (themeId === 'deep_sea') {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 208, 254, 0.55)';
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
        ctx.fillStyle = isDark ? 'rgba(255, 224, 102, 0.55)' : 'rgba(232, 90, 147, 0.24)';
        ctx.fillRect(innerL, yStart, innerW, 2.5);
    }

    const themeKickers = {
        rosie_classic: '인생네컷  ×  ROSIE RABBIT',
        nordic_white: 'GRID SCRAPBOOK  ·  인생네컷',
        deep_sea: 'STARRY CLOUD ROSIE  ·  인생네컷 ☁️',
        sakura_pink: '🌸 SAKURA BLOSSOM  ×  ROSIE 💖',
        vintage_black: 'SHINE BRIGHT  ·  ROSIE EDITORIAL ✨',
        christmas_xmas: '🎄 MERRY ROSIEMAS  ·  HOLIDAY CUT ❄️',
        mustard_pop: '▶ START ROSIE  ·  Y2K POP 🕹️',
        kraft_botanical: '🪻 KRAFT BOTANICAL  ·  PRESSED CUT'
    };
    const kicker = layoutMode === 'single'
        ? (themeId === 'christmas_xmas' ? '🎄 MERRY ROSIEMAS · HOLIDAY STUDIO'
            : themeId === 'vintage_black' ? '✨ ROSIE EDITORIAL · SHINE BRIGHT'
            : themeId === 'sakura_pink' ? '🌸 SAKURA BLOSSOM · ROSIE'
            : themeId === 'nordic_white' ? '📓 GRID SCRAPBOOK · ROSIE'
            : themeId === 'mustard_pop' ? '🕹️ ROSIE Y2K POP · START'
            : themeId === 'kraft_botanical' ? '🪻 KRAFT BOTANICAL · ROSIE'
            : themeId === 'deep_sea' ? '☁️ STARRY CLOUD · ROSIE'
            : '🐰 ROSIE RABBIT STUDIO')
        : (themeKickers[themeId] || '인생네컷  ×  ROSIE RABBIT');

    if (layoutMode === '1x4') {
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

        const subStr = `• ${subtitle}`;
        let sSz = 14;
        ctx.fillStyle = subInk;
        ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        while (sSz > 11 && ctx.measureText(subStr).width > textMaxW) {
            sSz -= 1;
            ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        }
        ctx.fillText(subStr, innerL, yStart + 88);

        if (showPriceTag) {
            drawRosieBoutiqueBadge(ctx, badgeX, badgeY, badgeW, badgeH);

            const qrSz = 44;
            const qrY = yStart + 114;
            drawMiniQRCode(ctx, innerL, qrY, qrSz, qrInk);
            ctx.fillStyle = subInk;
            ctx.textAlign = 'left';
            ctx.font = '800 11px Inter, sans-serif';
            ctx.fillText('NO. RS-149.26', innerL + qrSz + 8, qrY + 18);
            ctx.font = '700 10px Inter, sans-serif';
            ctx.fillText('ROSIE STUDIO', innerL + qrSz + 8, qrY + 35);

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

            ctx.fillStyle = mainInk;
            ctx.fillRect(px0, pBaseY + 7, totalPW, 5);
            ctx.fillRect(px0, pBaseY + 15, totalPW, 1.5);
        } else {
            const qrSz = 42;
            drawMiniQRCode(ctx, innerL, yStart + 114, qrSz, qrInk);
            ctx.fillStyle = subInk;
            ctx.font = '800 12px Inter, sans-serif';
            ctx.fillText('NO. RS-149.26 · ROSIE STUDIO', innerL + qrSz + 10, yStart + 140);
            if (typeof drawPureCanvasRosie === 'function') {
                drawPureCanvasRosie(ctx, innerR - 54, yStart + 92, 74, themeId === 'vintage_black' ? 'cool' : 'normal');
            }
        }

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
        const badgeW = 178, badgeH = 152;
        const badgeX = innerR - badgeW;
        const badgeY = yStart + 24;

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

        const subStr = `• ${subtitle}`;
        let sSz = 18;
        ctx.fillStyle = subInk;
        ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        while (sSz > 13 && ctx.measureText(subStr).width > leftMaxW) {
            sSz -= 1;
            ctx.font = `700 ${sSz}px "Noto Sans TC", Inter, sans-serif`;
        }
        ctx.fillText(subStr, innerL, yStart + 106);

        const qrSz = 50;
        const qrY = yStart + 118;
        drawMiniQRCode(ctx, innerL, qrY, qrSz, qrInk);

        const metaX = innerL + qrSz + 14;
        ctx.fillStyle = mainInk;
        ctx.font = '800 14px Inter, sans-serif';
        ctx.fillText('NO. RS-149.26', metaX, qrY + 15);

        ctx.fillStyle = qrInk;
        const bars = [2, 1, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 3];
        let bx = metaX;
        bars.forEach((bw, idx) => {
            if (idx % 2 === 0) ctx.fillRect(bx, qrY + 24, bw * 2, 22);
            bx += bw * 2 + 2;
        });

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

            ctx.fillStyle = mainInk;
            ctx.fillRect(px0, pBaseY + 12, totalPW, 7);
            ctx.fillRect(px0, pBaseY + 24, totalPW, 2);

            drawRosieBoutiqueBadge(ctx, badgeX, badgeY, badgeW, badgeH);
        } else if (typeof drawPureCanvasRosie === 'function') {
            const sx = innerR - 74;
            const sy = yStart + 104;
            if (themeId === 'sakura_pink' && typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'heart_rosie', x: sx / 1080, y: sy / 1920, scale: 0.78, rot: -6 }, 1080, 1920, false);
            } else if (themeId === 'christmas_xmas' && typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'santa_rosie', x: sx / 1080, y: sy / 1920, scale: 0.78, rot: -6 }, 1080, 1920, false);
            } else {
                drawPureCanvasRosie(ctx, sx, sy, 86, themeId === 'vintage_black' ? 'cool' : 'normal');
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
        pad = 28;
        footerH = 248;
        const gap = 16, headerH = 52;
        const sw = 444, sh = 333;
        cardW = pad * 2 + sw * 2 + gap;
        cardH = headerH + sh * 2 + gap + footerH;
        cardX = Math.round((W - cardW) / 2);
        cardY = 396;
        slots = [
            { x: cardX + pad, y: cardY + headerH, w: sw, h: sh, idx: 0 },
            { x: cardX + pad + sw + gap, y: cardY + headerH, w: sw, h: sh, idx: 1 },
            { x: cardX + pad, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 2 },
            { x: cardX + pad + sw + gap, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 3 }
        ];
    }

    let isDark;
    const isKoreanFourCut = appMode !== 'single';
    if (!isKoreanFourCut) {
        isDark = drawCardBackdrop(ctx, 0, 0, W, H, currentTheme, 0, false);
    } else {
        drawStoryOuterWallpaper(ctx, W, H, currentTheme);
        drawEditorialPosterDecor(ctx, W, H, currentTheme, fourCutLayout, cardX, cardY, cardW, cardH, slots);
        ctx.save();
        ctx.shadowColor = currentTheme === 'christmas_xmas'
            ? 'rgba(250, 204, 21, 0.42)'
            : currentTheme === 'vintage_black'
                ? 'rgba(255, 255, 255, 0.16)'
                : 'rgba(74, 20, 44, 0.24)';
        ctx.shadowBlur = currentTheme === 'vintage_black' ? 44 : 38;
        ctx.shadowOffsetY = currentTheme === 'vintage_black' ? 8 : 14;
        ctx.fillStyle = currentTheme === 'christmas_xmas'
            ? '#FACC15'
            : currentTheme === 'vintage_black'
                ? 'rgba(255, 255, 255, 0.25)'
                : '#FFFFFF';
        const borderPad = (currentTheme === 'christmas_xmas') ? 4 : (currentTheme === 'vintage_black' ? 2 : 0);
        ctx.beginPath();
        ctx.roundRect(cardX - borderPad, cardY - borderPad, cardW + borderPad * 2, cardH + borderPad * 2, 8);
        ctx.fill();
        ctx.restore();

        isDark = drawCardBackdrop(ctx, cardX, cardY, cardW, cardH, currentTheme, 6, true);
    }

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
            applyPixelFilter(tctx, slot.w, slot.h, currentFilter, filterIntensity);
        } else {
            tctx.fillStyle = '#E8D8C8'; tctx.fillRect(0, 0, slot.w, slot.h);
        }

        drawThemePhotoSlot(ctx, tmp, slot, currentTheme, isKoreanFourCut);
    });

    if (isKoreanFourCut) {
        drawKoreanStripFrameDecor(ctx, slots, currentTheme, isDark, fourCutLayout);
    } else {
        drawSingleModeFrameDecor(ctx, slots[0], currentTheme);
    }

    const title = document.getElementById('inputTitle').value || 'Rosie 限量版';
    const subtitle = document.getElementById('inputSubtitle').value || '全場最軟萌 · 星星尾認證!';
    const currency = document.getElementById('inputCurrency').value || 'HK$';
    const price = document.getElementById('inputPrice').value || '149.90';
    const showPriceTag = document.getElementById('togglePriceTag').checked;

    drawIntegratedRosieFooter(ctx, {
        cardX, cardY, cardW, cardH, pad, footerH,
        themeId: currentTheme,
        isDark,
        layoutMode: appMode === 'single' ? 'single' : fourCutLayout,
        title, subtitle, currency, price, showPriceTag
    });

    if (isKoreanFourCut) {
        drawFourCutCardEdgeAccents(ctx, cardX, cardY, cardW, cardH, currentTheme);
    }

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

const PAYME_TREAT_URL = 'https://payme.hsbc/2c643b4dba994864af1d7eb6d42c0237';
let rosieTipTimerId = null;
let pendingTipOnReturn = false;
let rosieReturnBound = false;
let previewImgTipBound = false;

function openTipModal() {
    clearTimeout(rosieTipTimerId);
    pendingTipOnReturn = false;
    const m = document.getElementById('rosieTipModal');
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeTipModal() {
    clearTimeout(rosieTipTimerId);
    pendingTipOnReturn = false;
    const m = document.getElementById('rosieTipModal');
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function scheduleTipModal(delayMs = 620) {
    clearTimeout(rosieTipTimerId);
    rosieTipTimerId = setTimeout(() => {
        openTipModal();
    }, delayMs);
}

function setupTipReturnListeners() {
    if (rosieReturnBound || typeof window === 'undefined') return;
    rosieReturnBound = true;
    const flushPendingTip = () => {
        if (!pendingTipOnReturn) return;
        scheduleTipModal(260);
    };
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') flushPendingTip();
    });
    window.addEventListener('focus', flushPendingTip);
    window.addEventListener('pageshow', flushPendingTip);
}

function armTipAfterAction(delayMs = 620) {
    setupTipReturnListeners();
    pendingTipOnReturn = true;
    scheduleTipModal(delayMs);
}

function onPayMeTipClick() {
    if (typeof triggerHaptic === 'function') triggerHaptic(14);
    showToast(t('toastPayMeThanks'), '🍓');
    setTimeout(() => closeTipModal(), 450);
}

function downloadFinalPNG() {
    try {
        const c = getCleanExportCanvas();
        const filename = `Rosie-Photo-${Date.now()}.png`;
        c.toBlob(blob => {
            if (!blob) { openSavePreviewModal(); return; }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = filename;
            // Open in new tab if iOS Safari user taps "檢視" (View), keeping Rosie Rabbit cam + PayMe modal intact!
            a.target = '_blank';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                if (a.parentNode) document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 60000);
            showToast('已下載靚相！iPhone 用戶亦可用「預覽原圖」長按存！', '⬇️');
            armTipAfterAction(620);
        }, 'image/png');
    } catch (e) {
        openSavePreviewModal();
    }
}

function openSavePreviewModal() {
    if (typeof deselectEditorSticker === 'function') deselectEditorSticker();
    setupTipReturnListeners();
    const clean = getCleanExportCanvas();
    const imgEl = document.getElementById('savePreviewImg');
    imgEl.src = clean.toDataURL('image/png');

    if (!previewImgTipBound && imgEl) {
        previewImgTipBound = true;
        let lpTimer = null;
        imgEl.addEventListener('contextmenu', () => {
            armTipAfterAction(1200);
        });
        imgEl.addEventListener('touchstart', () => {
            clearTimeout(lpTimer);
            lpTimer = setTimeout(() => {
                armTipAfterAction(1200);
            }, 420);
        }, { passive: true });
        ['touchend', 'touchcancel', 'touchmove'].forEach(ev => {
            imgEl.addEventListener(ev, () => clearTimeout(lpTimer), { passive: true });
        });
    }

    latestExportBlob = null;
    try {
        clean.toBlob(blob => { latestExportBlob = blob; }, 'image/png');
    } catch (e) {}
    const m = document.getElementById('savePreviewModal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

async function shareToInstagram() {
    const filename = `Rosie-Story-9x16-${Date.now()}.png`;
    setupTipReturnListeners();
    try {
        let blob = latestExportBlob;
        if (!blob) {
            blob = await new Promise(resolve => getCleanExportCanvas().toBlob(resolve, 'image/png'));
        }
        if (blob && typeof File !== 'undefined' && navigator.share) {
            const file = new File([blob], filename, { type: 'image/png' });
            const shareData = {
                files: [file],
                title: 'Rosie Rabbit cam 🐰',
                text: '喺 Rosie 兔仔影相館 Rosie Rabbit cam 影嘅 9:16 靚相！'
            };
            if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                pendingTipOnReturn = true;
                await navigator.share(shareData);
                scheduleTipModal(420);
                return;
            }
        }
    } catch (e) {
        if (e && e.name === 'AbortError') {
            scheduleTipModal(420);
            return;
        }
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
                armTipAfterAction(500);
            } else {
                openSavePreviewModal();
            }
        }, 'image/png');
    } catch (e) {
        openSavePreviewModal();
    }
}

// ==========================================
// 12B. 4-CUT EDITOR SLOT SWAP & SINGLE-SLOT RETAKE
// ==========================================
function renderEditorFourCutSlots() {
    const wrap = document.getElementById('editorFourCutSlotsWrap');
    const grid = document.getElementById('editorFourCutSlots');
    if (!wrap || !grid) return;
    if (appMode !== 'fourcut') {
        wrap.classList.add('hidden');
        return;
    }
    wrap.classList.remove('hidden');

    grid.innerHTML = [0, 1, 2, 3].map(idx => {
        const src = capturedCanvases[idx];
        const isPicked = swapSourceSlotIdx === idx;
        let imgHtml = `<div class="w-full h-full flex items-center justify-center text-xs font-black text-slate-400 bg-slate-100">#${idx + 1}</div>`;
        if (src) {
            try {
                const url = src.toDataURL('image/jpeg', 0.65);
                imgHtml = `<img src="${url}" alt="#${idx + 1}" class="w-full h-full object-cover pointer-events-none">`;
            } catch (e) {}
        }
        return `
            <div onclick="onEditorSlotTap(${idx})" class="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer transition-all active:scale-95 ${
                isPicked
                    ? 'ring-2 ring-[#E85A93] scale-[1.03] shadow-md'
                    : 'border border-rosiePink/25 hover:border-rosiePink/55 shadow-sm'
            }">
                ${imgHtml}
                <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-md text-[10px] font-black leading-none ${
                    isPicked ? 'bg-[#E85A93] text-white' : 'bg-black/60 text-rosieGold'
                }">#${idx + 1}</span>
                <button type="button" onclick="event.stopPropagation(); retakeFourCutSlot(${idx});" title="重影呢格" class="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-rosiePink/90 hover:bg-rosiePink text-white text-[11px] flex items-center justify-center shadow border border-white/60 active:scale-90">📷</button>
            </div>
        `;
    }).join('');
}

function onEditorSlotTap(idx) {
    if (appMode !== 'fourcut') return;
    if (swapSourceSlotIdx === null) {
        swapSourceSlotIdx = idx;
        if (typeof triggerHaptic === 'function') triggerHaptic(8);
        renderEditorFourCutSlots();
        showToast(t('toastSwapPick', { n: idx + 1 }), '🔀');
        return;
    }
    if (swapSourceSlotIdx === idx) {
        swapSourceSlotIdx = null;
        renderEditorFourCutSlots();
        return;
    }
    const a = swapSourceSlotIdx;
    const b = idx;
    const tmpCanvas = capturedCanvases[a];
    capturedCanvases[a] = capturedCanvases[b];
    capturedCanvases[b] = tmpCanvas;

    const tmpPose = fourCutPoses[a];
    fourCutPoses[a] = fourCutPoses[b];
    fourCutPoses[b] = tmpPose;

    swapSourceSlotIdx = null;
    if (typeof filterThumbCacheSrc !== 'undefined') filterThumbCacheSrc = null;
    if (typeof triggerHaptic === 'function') triggerHaptic(14);
    renderEditorFourCutSlots();
    renderEditorFilterButtons();
    renderEditorCanvas(true);
    showToast(t('toastSwapped', { a: a + 1, b: b + 1 }), '🔀');
}

function retakeFourCutSlot(idx) {
    swapSourceSlotIdx = null;
    returnToCamera();
    if (typeof selectSlot === 'function') selectSlot(idx);
    showToast(t('toastRetakeSlot', { n: idx + 1 }), '📷');
}
