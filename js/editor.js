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
    if (btn) btn.textContent = editorDrawerExpanded ? '▾ 細啲' : '▴ 拉高';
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
        sticker: '🦈 點選貼紙（上下拉動可調高度）',
        filter: '🎨 相片濾鏡（7 款實景預覽）',
        theme: '🖼️ IKEA 鯊魚主題（5 款海報）',
        price: '🏷️ 自訂 IKEA 鯊魚吊牌'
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

    const cx = 124, cy = 80, cw = 556, ch = 1760;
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

    // Draw 4 DISTINCT theme-specific slot shapes in the miniature thumbnail!
    for (let i = 0; i < 4; i++) {
        const sx = cx + 26, sy = cy + 56 + i * 372, sw = cw - 52, sh = 354;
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
            ctx.roundRect(sx + 12, sy + 10, sw - 24, sh - 20, 120);
            ctx.fill();
            ctx.stroke();
        } else if (themeId === 'vintage_black') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.strokeStyle = '#FFDB00';
            ctx.lineWidth = 8;
            ctx.fillRect(sx + 34, sy + 8, sw - 68, sh - 16);
            ctx.strokeRect(sx + 34, sy + 8, sw - 68, sh - 16);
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

    // Mini cute shark mascot preview in Korean strip footer
    if (typeof drawPureCanvasShark === 'function') {
        drawPureCanvasShark(ctx, cx + cw - 92, cy + ch - 110, 95, themeId === 'vintage_black' ? 'cool' : 'normal');
    }

    // Mini yellow IKEA price tag preview silhouette in bottom-right
    ctx.save();
    ctx.translate(870, 1570);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-130, -210, 260, 420, 18);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(-95, -45, 190, 26);
    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(-114, 58, 228, 138, 12);
    ctx.fill();
    ctx.fillStyle = '#0058A3';
    ctx.beginPath();
    ctx.arc(0, 122, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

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
    vintage_black: '型格菲林'
};

function renderEditorThemeButtons() {
    const el = document.getElementById('editorThemeGrid');
    if (!el) return;
    el.innerHTML = THEMES.map(t => {
        const active = currentTheme === t.id;
        return `
            <button onclick="setTheme('${t.id}')" title="${t.name}" class="p-1 sm:p-1.5 rounded-2xl border transition-all active:scale-95 flex flex-col items-center gap-1 ${
                active
                    ? 'bg-gradient-to-b from-pink-100/95 to-white border-[#FF4D9D] ring-2 ring-[#FF4D9D]/45 shadow-md'
                    : 'bg-white/80 border-ikeaBlue/12 hover:bg-white shadow-sm'
            }">
                <div class="relative w-full aspect-[9/16] max-w-[60px] rounded-xl overflow-hidden shadow-sm border border-white/85">
                    <img src="${getThemePreviewDataURL(t.id)}" alt="${t.name}" class="w-full h-full object-cover pointer-events-none">
                    ${active ? '<span class="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF4D9D] text-white text-[9px] font-black flex items-center justify-center shadow">✓</span>' : ''}
                </div>
                <span class="text-[10px] font-black leading-tight text-center truncate w-full ${active ? 'text-[#E11D74]' : 'text-ikeaBlue'}">${THEME_SHORT_NAMES[t.id] || t.name}</span>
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
        ? (themeId === 'ikea_tag' || themeId === 'deep_sea' || themeId === 'vintage_black')
        : (themeId === 'deep_sea' || themeId === 'vintage_black');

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
            ctx.fillStyle = '#BE185D';
            ctx.font = '900 16px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(`💖 ${todayDot}`, slots[3].x + slots[3].w - 14, slots[3].y + slots[3].h - 10);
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
            ctx.fillStyle = '#0058A3';
            ctx.font = '800 15px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(`POLAROID · ${todayDot}`, slots[3].x + slots[3].w - 18, slots[3].y + slots[3].h - 16);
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
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
            ctx.shadowBlur = 6;
            ctx.fillStyle = '#BAE6FD';
            ctx.font = '800 16px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(`🌊 DEPTH 400M · ${todayDot}`, slots[3].x + slots[3].w - 24, slots[3].y + slots[3].h - 18);
            ctx.restore();
        }
    } else if (themeId === 'vintage_black') {
        // COOL 35MM FILM THEME: Sunglasses Shark King, yellow lightning bolts & retro orange LCD date stamp!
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
        if (slots[3]) {
            // Iconic retro film camera glowing orange quartz date stamp ('26 12 12)
            ctx.save();
            ctx.shadowColor = 'rgba(255, 115, 0, 0.85)';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#FF9E2C';
            ctx.font = '900 20px "Courier New", monospace';
            ctx.textAlign = 'right';
            const now = new Date();
            const yy = String(now.getFullYear()).slice(-2);
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            ctx.fillText(`'${yy} ${mm} ${dd}`, slots[3].x + slots[3].w - 34, slots[3].y + slots[3].h - 16);
            ctx.restore();
        }
    } else {
        // IKEA_TAG CLASSIC BLUE/YELLOW LIFE4CUT: Peeking Shaku, FRAKTA bag, mini SHAKU tag & date!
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
        if (slots[3]) {
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
            ctx.shadowBlur = 6;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.font = '800 17px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(`${todayDot}  SHAKU4CUT`, slots[3].x + slots[3].w - 14, slots[3].y + slots[3].h - 14);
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

    // Thoughtful Y2K 4-point sparkles in corners
    drawSparkleStar(ctx, 84, 96, 18, starA);
    drawSparkleStar(ctx, 114, 126, 10, starB);
    drawSparkleStar(ctx, W - 82, 104, 20, starB, 'rgba(255,255,255,0.65)');
    drawSparkleStar(ctx, W - 116, 140, 11, starA);
    drawSparkleStar(ctx, 88, H - 108, 16, starB);
    drawSparkleStar(ctx, W - 84, H - 96, 14, starA);
}

function drawEditorialPosterDecor(ctx, W, H, themeId, layout, cardX, cardY, cardW, cardH, slots, showPriceTag) {
    // Only nordic_white uses a dark IKEA-blue outer poster; the other 4 use light Korean pastel outer posters
    const isLightOuter = themeId !== 'nordic_white';
    const inkPrimary = isLightOuter
        ? (themeId === 'sakura_pink' ? '#BE185D' : themeId === 'vintage_black' ? '#18181B' : '#0058A3')
        : '#FFFFFF';
    const inkSub = isLightOuter
        ? (themeId === 'vintage_black' ? 'rgba(24, 24, 27, 0.62)' : 'rgba(0, 88, 163, 0.68)')
        : 'rgba(255, 255, 255, 0.82)';
    const accentYellow = '#FFDB00';
    const accentPink = '#FF4D9D';
    const todayStr = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');

    ctx.save();
    if (layout === '1x4') {
        // Left thin margin: crisp editorial film frame numbers 01-04 aligned with each photo
        ctx.textAlign = 'center';
        slots.forEach((slot, i) => {
            const numX = Math.round(cardX / 2) + 8;
            const numY = slot.y + 42;
            ctx.fillStyle = inkSub;
            ctx.font = '900 22px Inter, sans-serif';
            ctx.fillText(`0${i + 1}`, numX, numY);
            ctx.fillStyle = isLightOuter ? 'rgba(0,88,163,0.22)' : 'rgba(255,255,255,0.28)';
            ctx.fillRect(numX - 10, numY + 12, 20, 2);
        });

        // Right editorial sidebar (x = cardX + cardW + 30 .. W - 36)
        const sideL = cardX + cardW + 32;
        const sideW = W - sideL - 38;
        const sideCx = sideL + sideW / 2;

        // Top-right glossy Korean Life4Cut x IKEA pill
        const pillW = Math.min(276, sideW - 4);
        const pillH = 44;
        const pillX = sideCx - pillW / 2;
        const pillY = 148;
        const pg = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
        pg.addColorStop(0, '#FFDB00');
        pg.addColorStop(0.55, '#FFF3A1');
        pg.addColorStop(1, '#FFD1E8');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 22);
        ctx.fill();
        ctx.fillStyle = '#0058A3';
        ctx.textAlign = 'center';
        ctx.font = '900 17px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
        ctx.fillText('인생네컷  ×  IKEA SHAKU', sideCx, pillY + 29);

        // Top-right stylish cursive "Shaku-cam" title
        ctx.save();
        ctx.font = '400 58px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isLightOuter ? accentPink : accentPink;
        ctx.fillText('Shaku-cam', sideCx + 2, 266);
        ctx.fillStyle = isLightOuter ? inkPrimary : '#FFFFFF';
        ctx.fillText('Shaku-cam', sideCx, 263);
        ctx.restore();

        // Subtitle + date capsule
        ctx.fillStyle = inkSub;
        ctx.textAlign = 'center';
        ctx.font = '900 19px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
        ctx.fillText('韓式鯊魚人生四格', sideCx, 306);

        ctx.fillStyle = isLightOuter ? 'rgba(0,88,163,0.10)' : 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.roundRect(sideCx - 96, 326, 192, 34, 17);
        ctx.fill();
        ctx.fillStyle = inkPrimary;
        ctx.font = '800 17px Inter, sans-serif';
        ctx.fillText(`4-CUT · ${todayStr}`, sideCx, 349);

        // Mid-right vertical Korean Life4Cut magazine strip text
        ctx.save();
        ctx.translate(sideCx, 745);
        ctx.rotate(Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.26)' : 'rgba(255, 255, 255, 0.28)';
        ctx.font = '900 21px Inter, sans-serif';
        ctx.fillText('KOREAN  LIFE4CUT   ×   IKEA  SHARK  EDITION', 0, 8);
        ctx.restore();

        // Editorial circular stamp seal between vertical typography and price tag
        ctx.save();
        ctx.translate(sideCx, 1210);
        ctx.rotate(-0.14);
        ctx.strokeStyle = isLightOuter ? 'rgba(0, 88, 163, 0.36)' : 'rgba(255, 219, 0, 0.60)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 53, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.65)' : 'rgba(255, 219, 0, 0.85)';
        ctx.textAlign = 'center';
        ctx.font = '900 13px Inter, sans-serif';
        ctx.fillText('★ 인생네컷 ★', 0, -10);
        ctx.font = '900 18px Inter, sans-serif';
        ctx.fillText('SHAKU', 0, 12);
        ctx.font = '800 12px Inter, sans-serif';
        ctx.fillText('SEOUL × HK', 0, 30);
        ctx.restore();

        // Decorative sparkles in right sidebar
        drawSparkleStar(ctx, sideL + 24, 415, 14, isLightOuter ? '#0058A3' : accentYellow);
        drawSparkleStar(ctx, sideL + sideW - 22, 1285, 16, accentPink);
    } else if (layout === '2x2') {
        // Top Story Hero Header above 2x2 card
        ctx.save();
        ctx.font = '400 84px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accentPink;
        ctx.fillText('Shaku-cam', W / 2 + 3, cardY - 148);
        ctx.fillStyle = isLightOuter ? inkPrimary : '#FFFFFF';
        ctx.fillText('Shaku-cam', W / 2, cardY - 152);
        ctx.restore();

        // Glossy Y2K Korean Life4Cut pill below title
        const pillW = 470, pillH = 50;
        const pillX = (W - pillW) / 2, pillY = cardY - 116;
        const pg = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
        pg.addColorStop(0, '#FFDB00');
        pg.addColorStop(0.55, '#FFF3A1');
        pg.addColorStop(1, '#FFD1E8');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 25);
        ctx.fill();
        ctx.fillStyle = '#0058A3';
        ctx.textAlign = 'center';
        ctx.font = '900 22px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
        ctx.fillText(`🇸🇪 인생네컷 × IKEA 鯊魚四格 · ${todayStr}`, W / 2, pillY + 33);

        // Bottom-left editorial magazine footer stamp below 2x2 card
        const footY = cardY + cardH + 115;
        ctx.textAlign = 'left';
        ctx.fillStyle = inkPrimary;
        ctx.font = '900 28px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText('SHAKU FOUR CUT · 인생네컷', cardX + 10, footY);
        ctx.fillStyle = inkSub;
        ctx.font = '700 20px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText(`IKEA SHARK EDITION · SEOUL × HK · ${todayStr}`, cardX + 10, footY + 38);

        // Decorative pastel wave accent under bottom-left text
        ctx.strokeStyle = isLightOuter ? 'rgba(255, 77, 157, 0.50)' : 'rgba(255, 219, 0, 0.60)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cardX + 10, footY + 66);
        ctx.quadraticCurveTo(cardX + 110, footY + 52, cardX + 210, footY + 66);
        ctx.quadraticCurveTo(cardX + 310, footY + 80, cardX + 410, footY + 66);
        ctx.stroke();

        drawSparkleStar(ctx, cardX + 40, cardY - 175, 16, isLightOuter ? '#0058A3' : accentYellow);
        drawSparkleStar(ctx, cardX + cardW - 44, cardY - 165, 18, accentPink);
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

function drawMiniQRCode(ctx, x, y, size) {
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
    ctx.fillStyle = '#111827';
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === '1') {
                ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
        }
    }
}

function drawIkeaSharkPriceTag(ctx, x, y, w, h, opts) {
    const { title, subtitle, currency, price, tiltDeg = -3 } = opts;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((tiltDeg * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);

    // Physical card drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.30)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, w * 0.045);
    ctx.fill();
    ctx.restore();

    // Crisp outer card border
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, w * 0.045);
    ctx.stroke();

    // Subtle metallic keychain ring loop + punched hanging hole (DIY IKEA Price Tag keychain detail!)
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, -h * 0.012, w * 0.072, Math.PI * 0.72, Math.PI * 2.28);
    ctx.stroke();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w / 2, -h * 0.012, w * 0.072, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.045, w * 0.032, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const px = w * 0.085;
    const innerW = w - px * 2;
    const splitY = h * 0.645;

    // 1. Product Name (top-left bold black)
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    let titleSize = Math.round(w * 0.102);
    ctx.font = `900 ${titleSize}px Inter, "Noto Sans TC", sans-serif`;
    while (titleSize > 13 && ctx.measureText(title).width > innerW) {
        titleSize -= 1;
        ctx.font = `900 ${titleSize}px Inter, "Noto Sans TC", sans-serif`;
    }
    ctx.fillText(title, px, h * 0.148);

    // 2. Authentic IKEA 3-line bullet specs
    const rawParts = subtitle.split(/[·・/|]+/).map(s => s.trim()).filter(Boolean);
    const todayStr = new Date().toLocaleDateString('zh-HK');
    const bullets = [];
    if (rawParts.length >= 2) {
        bullets.push(rawParts[0], rawParts[1], todayStr);
    } else if (rawParts.length === 1) {
        bullets.push(rawParts[0], 'Shaku 影相館限定', todayStr);
    } else {
        bullets.push('全場最可愛', '鯊魚認證!', todayStr);
    }
    const bulletSize = Math.max(10, Math.round(w * 0.052));
    ctx.fillStyle = '#475569';
    ctx.font = `700 ${bulletSize}px "Noto Sans TC", Inter, sans-serif`;
    bullets.slice(0, 3).forEach((line, idx) => {
        let text = `• ${line}`;
        while (text.length > 4 && ctx.measureText(text).width > innerW) {
            text = text.slice(0, -2) + '…';
        }
        ctx.fillText(text, px, h * (0.205 + idx * 0.046));
    });

    // 3. Iconic Bold Price (superscript currency + huge black price)
    let priceSize = Math.round(w * (price.length > 6 ? 0.17 : 0.22));
    let curSize = Math.round(w * 0.088);
    ctx.font = `900 ${curSize}px Inter, sans-serif`;
    let curW = ctx.measureText(currency).width + 3;
    ctx.font = `900 ${priceSize}px Inter, "Noto Sans TC", sans-serif`;
    while (priceSize > 18 && curW + ctx.measureText(price).width > innerW) {
        priceSize -= 2;
        curSize = Math.max(11, Math.round(priceSize * 0.42));
        ctx.font = `900 ${curSize}px Inter, sans-serif`;
        curW = ctx.measureText(currency).width + 3;
        ctx.font = `900 ${priceSize}px Inter, "Noto Sans TC", sans-serif`;
    }
    const priceBaseY = h * 0.452;
    ctx.fillStyle = '#111827';
    ctx.font = `900 ${curSize}px Inter, sans-serif`;
    ctx.fillText(currency, px, priceBaseY - priceSize * 0.42);
    ctx.font = `900 ${priceSize}px Inter, "Noto Sans TC", sans-serif`;
    ctx.fillText(price, px + curW, priceBaseY);

    // 4. Signature Thick Black Underline Bar + Thin Hairline
    const barY = h * 0.476;
    ctx.fillStyle = '#111827';
    ctx.fillRect(px, barY, innerW, Math.max(4, Math.round(h * 0.014)));
    ctx.fillRect(px, barY + Math.max(8, Math.round(h * 0.025)), innerW, 1.5);

    // 5. Mini QR Code + Article Info
    const qrSize = Math.round(w * 0.165);
    const qrY = h * 0.522;
    drawMiniQRCode(ctx, px, qrY, qrSize);

    const skuX = px + qrSize + Math.round(w * 0.045);
    ctx.fillStyle = '#334155';
    ctx.font = `800 ${Math.max(9, Math.round(w * 0.046))}px Inter, sans-serif`;
    ctx.fillText('ART. 103.735.89', skuX, qrY + qrSize * 0.42);
    ctx.fillStyle = '#64748B';
    ctx.font = `700 ${Math.max(8, Math.round(w * 0.040))}px Inter, "Noto Sans TC", sans-serif`;
    ctx.fillText('SHAKU STUDIO HK', skuX, qrY + qrSize * 0.85);

    // 6. Bottom IKEA Yellow Panel with Custom Shark Logo + "SHAKU CAM"
    const inset = w * 0.052;
    const yBoxX = inset;
    const yBoxY = splitY + inset * 0.25;
    const yBoxW = w - inset * 2;
    const yBoxH = h - yBoxY - inset;

    ctx.fillStyle = '#FFDB00';
    ctx.beginPath();
    ctx.roundRect(yBoxX, yBoxY, yBoxW, yBoxH, w * 0.028);
    ctx.fill();

    // Custom IKEA-Blue Shark Logo centered in upper part of yellow block
    drawIkeaBlueSharkLogo(ctx, w / 2, yBoxY + yBoxH * 0.38, Math.min(yBoxH * 0.52, yBoxW * 0.42));

    // "SHAKU CAM" bold blue brand text right below the shark logo
    ctx.fillStyle = '#0058A3';
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(w * 0.102)}px Inter, sans-serif`;
    ctx.fillText('SHAKU CAM', w / 2, yBoxY + yBoxH * 0.86);

    ctx.restore();
}

function renderEditorCanvas(showSelectionUI = true, targetCanvas = null) {
    const canvas = targetCanvas || document.getElementById('editorCanvas');
    const ctx = canvas.getContext('2d');

    // Always output 9:16 (1080x1920) IG Story format for both Single and 4-Cut modes
    const W = 1080, H = 1920;
    canvas.width = W;
    canvas.height = H;

    let cardX = 0, cardY = 0, cardW = W, cardH = H;
    let pad = 54, footerH = 240, slots = [];

    if (appMode === 'single') {
        const headerH = 88;
        const slotW = W - pad * 2;
        const slotH = H - headerH - footerH - 30;
        slots = [{ x: pad, y: headerH + 12, w: slotW, h: slotH, idx: 0 }];
    } else if (fourCutLayout === '1x4') {
        // Authentic Korean Life4Cut (인생네컷) 1x4 strip: sharp paper margins + tall signature footer
        pad = 24;
        footerH = 224;
        const gap = 14, headerH = 48;
        const sw = 508, sh = 374;
        cardW = sw + pad * 2;
        cardH = headerH + sh * 4 + gap * 3 + footerH;
        cardX = 124;
        cardY = Math.round((H - cardH) / 2);
        for (let i = 0; i < 4; i++) {
            slots.push({ x: cardX + pad, y: cardY + headerH + i * (sh + gap), w: sw, h: sh, idx: i });
        }
    } else {
        // Authentic Korean Life4Cut 2x2 postcard card mounted on 9:16 IG Story poster
        pad = 28;
        footerH = 204;
        const gap = 16, headerH = 52;
        const sw = 444, sh = 332;
        cardW = pad * 2 + sw * 2 + gap;
        cardH = headerH + sh * 2 + gap + footerH;
        cardX = Math.round((W - cardW) / 2);
        cardY = 446;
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
        drawEditorialPosterDecor(ctx, W, H, currentTheme, fourCutLayout, cardX, cardY, cardW, cardH, slots, document.getElementById('togglePriceTag').checked);
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
        ctx.shadowBlur = 38;
        ctx.shadowOffsetY = 14;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 6);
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

    // Footer & Editable Price Tag
    const yStart = cardY + cardH - footerH + 14;
    const fScale = cardW / 560;
    const title = document.getElementById('inputTitle').value || 'Shaku 限量版';
    const subtitle = document.getElementById('inputSubtitle').value || '全場最可愛！';
    const currency = document.getElementById('inputCurrency').value || 'HK$';
    const price = document.getElementById('inputPrice').value || '149.90';
    const showPriceTag = document.getElementById('togglePriceTag').checked;
    const todayDot = new Date().toLocaleDateString('zh-HK').replace(/\//g, '.');

    if (isKoreanFourCut) {
        // Iconic Korean Life4Cut tall editorial footer with illustrated IKEA Shaku Shark mascot
        const accentColor = isDark ? '#FFDB00' : (currentTheme === 'sakura_pink' ? '#DB2777' : '#0058A3');
        const mainTextColor = isDark ? '#FFFFFF' : '#111827';
        const subTextColor = isDark ? 'rgba(255, 255, 255, 0.78)' : '#475569';

        // Theme-specific divider / ocean wave accent at top of Korean footer
        if (currentTheme === 'deep_sea') {
            ctx.save();
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            const waveW = cardW - pad * 2;
            ctx.moveTo(cardX + pad, yStart + 2);
            for (let wx = 0; wx < waveW; wx += 48) {
                ctx.quadraticCurveTo(cardX + pad + wx + 12, yStart - 6, cardX + pad + wx + 24, yStart + 2);
                ctx.quadraticCurveTo(cardX + pad + wx + 36, yStart + 10, cardX + pad + Math.min(waveW, wx + 48), yStart + 2);
            }
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.fillStyle = isDark ? 'rgba(255, 219, 0, 0.55)' : 'rgba(0, 88, 163, 0.22)';
            ctx.fillRect(cardX + pad, yStart, cardW - pad * 2, 2);
        }

        // Theme-specific Korean Life4Cut kicker text
        const themeKickers = {
            ikea_tag: '인생네컷   ×   IKEA SHAKU',
            nordic_white: 'SHAKU SCRAPBOOK   ·   인생네컷',
            deep_sea: 'SUBMARINE SHAKU   ·   인생네컷 🌊',
            sakura_pink: '하트네컷   ×   HEART SHAKU 💖',
            vintage_black: '35MM SHAKU 400   ·   COOL CUT ⚡'
        };
        const footerPadX = currentTheme === 'vintage_black' ? (pad + 22) : pad;
        ctx.textAlign = 'left';
        ctx.fillStyle = accentColor;
        ctx.font = `900 ${Math.round(Math.min(20, 15 * fScale))}px Inter, "Noto Sans TC", sans-serif`;
        ctx.fillText(themeKickers[currentTheme] || '인생네컷   ×   IKEA SHAKU', cardX + footerPadX, yStart + 32);

        // Bold Korean Life4Cut title (auto-fitted cleanly beside the footer shark mascot)
        const maxFooterTextW = fourCutLayout === '1x4' ? (cardW - footerPadX * 2 - 135) : (cardW * 0.46);
        ctx.fillStyle = mainTextColor;
        let fTitleSz = Math.round(Math.min(40, 32 * fScale));
        ctx.font = `900 ${fTitleSz}px Inter, "Noto Sans TC", sans-serif`;
        while (fTitleSz > 18 && ctx.measureText(title).width > maxFooterTextW) {
            fTitleSz -= 2;
            ctx.font = `900 ${fTitleSz}px Inter, "Noto Sans TC", sans-serif`;
        }
        ctx.fillText(title, cardX + footerPadX, yStart + 76);

        // Clean subtitle & date
        ctx.fillStyle = subTextColor;
        let subLine = `${subtitle}  ·  ${todayDot}`;
        let fSubSz = Math.round(Math.min(20, 15 * fScale));
        ctx.font = `700 ${fSubSz}px "Noto Sans TC", Inter, sans-serif`;
        while (fSubSz > 12 && ctx.measureText(subLine).width > maxFooterTextW) {
            fSubSz -= 1;
            ctx.font = `700 ${fSubSz}px "Noto Sans TC", Inter, sans-serif`;
        }
        ctx.fillText(subLine, cardX + footerPadX, yStart + 110);

        // Minimalist Korean photo-booth serial & thin barcode
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.86)' : '#111827';
        const bars = [2, 1, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2, 1];
        let bx = cardX + footerPadX;
        const barY = yStart + 130;
        const barH = 26;
        bars.forEach((bw, idx) => {
            if (idx % 2 === 0) ctx.fillRect(bx, barY, bw * 2, barH);
            bx += bw * 2 + 2;
        });
        ctx.fillStyle = subTextColor;
        ctx.font = '800 13px Inter, sans-serif';
        ctx.fillText('NO. 103.735.89   SHAKU FOUR CUT', cardX + footerPadX, barY + barH + 18);

        // Theme-specific illustrated Shaku Shark mascot in the footer!
        if (typeof drawPureCanvasShark === 'function') {
            const sharkX = fourCutLayout === '1x4'
                ? cardX + cardW - footerPadX - 64
                : cardX + cardW * 0.58;
            const sharkY = yStart + (footerH - 24) * 0.54;
            const sharkSz = fourCutLayout === '1x4' ? 84 : 80;
            if (currentTheme === 'sakura_pink' && typeof drawStickerVector === 'function') {
                drawStickerVector(ctx, { type: 'heart_shark', x: sharkX / W, y: sharkY / H, scale: 0.78, rot: -6 }, W, H, false);
            } else {
                ctx.save();
                ctx.translate(sharkX, sharkY);
                ctx.rotate(-0.08);
                drawPureCanvasShark(ctx, 0, 0, sharkSz, currentTheme === 'vintage_black' ? 'cool' : 'normal');
                ctx.restore();
            }
            drawSparkleStar(ctx, sharkX - 52, sharkY - 36, 10, accentColor);
            drawSparkleStar(ctx, sharkX + 50, sharkY - 28, 8, '#FF79B7');
        }
    } else {
        ctx.fillStyle = isDark ? '#FFDB00' : '#0058A3';
        ctx.fillRect(cardX + pad, yStart, cardW - pad * 2, 5);

        ctx.textAlign = 'left';
        ctx.fillStyle = isDark ? '#FFFFFF' : '#111827';
        ctx.font = `900 ${Math.round(Math.min(38, 28 * fScale))}px Inter, "Noto Sans TC", sans-serif`;
        ctx.fillText(title, cardX + pad, yStart + Math.round(44 * Math.min(1.3, fScale)));

        ctx.fillStyle = isDark ? '#BAE6FD' : '#4B5563';
        ctx.font = `700 ${Math.round(Math.min(22, 16 * fScale))}px "Noto Sans TC", sans-serif`;
        ctx.fillText(`${subtitle} · ${new Date().toLocaleDateString('zh-HK')}`, cardX + pad, yStart + Math.round(76 * Math.min(1.3, fScale)));

        // Vector Barcode
        ctx.fillStyle = isDark ? '#FFFFFF' : '#111827';
        const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3];
        let bx = cardX + pad;
        const barY = yStart + Math.round(94 * Math.min(1.3, fScale));
        const barH = Math.round(28 * Math.min(1.3, fScale));
        bars.forEach((bw, idx) => {
            if (idx % 2 === 0) ctx.fillRect(bx, barY, bw * 2, barH);
            bx += bw * 2 + 2;
        });
    }

    if (showPriceTag) {
        let tagW, tagH, tagX, tagY, tiltDeg;
        if (appMode === 'single') {
            tagW = 248;
            tagH = 412;
            tagX = W - pad - tagW + 6;
            tagY = H - tagH - 36;
            tiltDeg = -3;
        } else if (fourCutLayout === '1x4') {
            // Showcase vertical IKEA price tag cleanly in the right editorial sidebar beside the 1x4 strip
            tagW = 276;
            tagH = 460;
            tagX = cardX + cardW + 52;
            tagY = cardY + cardH - tagH - 22;
            tiltDeg = -3.5;
        } else {
            // Showcase vertical IKEA price tag at bottom-right of 2x2 card extending cleanly into bottom Story margin
            tagW = 256;
            tagH = 426;
            tagX = cardX + cardW - tagW - 14;
            tagY = cardY + cardH - 186;
            tiltDeg = -3.5;
        }
        drawIkeaSharkPriceTag(ctx, tagX, tagY, tagW, tagH, {
            title,
            subtitle,
            currency,
            price,
            tiltDeg
        });
    }

    editorStickers.forEach(st => drawStickerVector(ctx, st, W, H, showSelectionUI && st.id === selectedStickerId));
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
