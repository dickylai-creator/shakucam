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

const themePreviewCache = {};

function getThemePreviewDataURL(themeId) {
    if (themePreviewCache[themeId]) return themePreviewCache[themeId];
    // Render authentic 1/10-scale miniature 9:16 poster preview using the real wallpaper & card painters
    const tw = 108, th = 192;
    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.scale(0.1, 0.1);

    drawStoryOuterWallpaper(ctx, 1080, 1920, themeId);

    // Mini 1x4 card on the left + mini vertical IKEA price tag on the bottom-right
    const cx = 124, cy = 90, cw = 556, ch = 1740;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 18, 46, 0.35)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 26);
    ctx.fill();
    ctx.restore();

    const isDark = drawCardBackdrop(ctx, cx, cy, cw, ch, themeId, 26);

    // 4 cute mini photo slot placeholders
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.20)' : '#DBEAFE';
        ctx.beginPath();
        ctx.roundRect(cx + 34, cy + 92 + i * 380, cw - 68, 344, 18);
        ctx.fill();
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
    nordic_white: '北歐極簡',
    deep_sea: '深海派對',
    sakura_pink: '粉嫩櫻花',
    vintage_black: '復古菲林'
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

function drawCardBackdrop(ctx, x, y, w, h, themeId, radius = 0) {
    const isDark = themeId === 'deep_sea' || themeId === 'vintage_black';
    ctx.save();
    if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
        ctx.clip();
    }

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
    } else { // vintage_black
        ctx.fillStyle = '#111827'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#FFDB00'; ctx.font = `900 ${Math.round(Math.min(28, w * 0.036))}px Inter, "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center'; ctx.fillText('🎞️ VINTAGE FILM · SHAKU 4-CUT', x + w / 2, y + 48);
    }
    ctx.restore();
    return isDark;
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
        g.addColorStop(0, '#00488F');
        g.addColorStop(0.48, '#0B69C7');
        g.addColorStop(1, '#003770');
        orbs = [
            { x: W * 0.88, y: H * 0.14, r: 460, c0: 'rgba(255, 219, 0, 0.30)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.12, y: H * 0.26, r: 420, c0: 'rgba(255, 130, 198, 0.26)', c1: 'rgba(255, 130, 198, 0)' },
            { x: W * 0.82, y: H * 0.84, r: 520, c0: 'rgba(96, 185, 255, 0.30)', c1: 'rgba(96, 185, 255, 0)' },
            { x: W * 0.14, y: H * 0.88, r: 420, c0: 'rgba(255, 150, 210, 0.20)', c1: 'rgba(255, 150, 210, 0)' }
        ];
    } else if (themeId === 'nordic_white') {
        g.addColorStop(0, '#FCFBF8');
        g.addColorStop(0.5, '#F0F6FC');
        g.addColorStop(1, '#FDF2F8');
        orbs = [
            { x: W * 0.86, y: H * 0.16, r: 460, c0: 'rgba(255, 219, 0, 0.22)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.14, y: H * 0.78, r: 480, c0: 'rgba(147, 197, 253, 0.26)', c1: 'rgba(147, 197, 253, 0)' },
            { x: W * 0.80, y: H * 0.86, r: 420, c0: 'rgba(249, 168, 212, 0.24)', c1: 'rgba(249, 168, 212, 0)' }
        ];
        ribbonColor = 'rgba(0, 88, 163, 0.08)';
        borderStroke = 'rgba(0, 88, 163, 0.16)';
        starA = '#0058A3'; starB = '#FF69B4';
    } else if (themeId === 'deep_sea') {
        g.addColorStop(0, '#021B3A');
        g.addColorStop(0.5, '#035388');
        g.addColorStop(1, '#012442');
        orbs = [
            { x: W * 0.84, y: H * 0.18, r: 480, c0: 'rgba(56, 189, 248, 0.30)', c1: 'rgba(56, 189, 248, 0)' },
            { x: W * 0.18, y: H * 0.72, r: 460, c0: 'rgba(129, 140, 248, 0.24)', c1: 'rgba(129, 140, 248, 0)' },
            { x: W * 0.85, y: H * 0.85, r: 420, c0: 'rgba(255, 219, 0, 0.16)', c1: 'rgba(255, 219, 0, 0)' }
        ];
        ribbonColor = 'rgba(125, 211, 252, 0.16)';
        starA = '#7DD3FC'; starB = '#FFDB00';
    } else if (themeId === 'sakura_pink') {
        g.addColorStop(0, '#FFF1F7');
        g.addColorStop(0.48, '#FFD6E9');
        g.addColorStop(1, '#F9A8D4');
        orbs = [
            { x: W * 0.86, y: H * 0.14, r: 460, c0: 'rgba(255, 255, 255, 0.65)', c1: 'rgba(255, 255, 255, 0)' },
            { x: W * 0.15, y: H * 0.68, r: 460, c0: 'rgba(255, 219, 0, 0.22)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.80, y: H * 0.86, r: 440, c0: 'rgba(244, 114, 182, 0.28)', c1: 'rgba(244, 114, 182, 0)' }
        ];
        ribbonColor = 'rgba(255, 255, 255, 0.45)';
        borderStroke = 'rgba(255, 255, 255, 0.62)';
        starA = '#FFFFFF'; starB = '#FF4D9D';
    } else { // vintage_black
        g.addColorStop(0, '#18181B');
        g.addColorStop(0.52, '#0F172A');
        g.addColorStop(1, '#09090B');
        orbs = [
            { x: W * 0.84, y: H * 0.16, r: 460, c0: 'rgba(255, 219, 0, 0.16)', c1: 'rgba(255, 219, 0, 0)' },
            { x: W * 0.18, y: H * 0.78, r: 440, c0: 'rgba(244, 114, 182, 0.15)', c1: 'rgba(244, 114, 182, 0)' }
        ];
        ribbonColor = 'rgba(255, 219, 0, 0.14)';
        borderStroke = 'rgba(255, 219, 0, 0.24)';
        starA = '#FFDB00'; starB = '#FDE68A';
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
    const isLightOuter = themeId === 'nordic_white' || themeId === 'sakura_pink';
    const inkPrimary = isLightOuter ? (themeId === 'sakura_pink' ? '#BE185D' : '#0058A3') : '#FFFFFF';
    const inkSub = isLightOuter ? 'rgba(0, 88, 163, 0.68)' : 'rgba(255, 255, 255, 0.78)';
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

        // Top-right glossy studio pill
        const pillW = Math.min(270, sideW - 8);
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
        ctx.font = '900 18px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
        ctx.fillText('🇸🇪 貼紙相機 · 鯊魚館', sideCx, pillY + 29);

        // Top-right stylish cursive "Shaku-cam" title
        ctx.save();
        ctx.font = '400 58px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accentPink;
        ctx.fillText('Shaku-cam', sideCx + 2, 266);
        ctx.fillStyle = isLightOuter && themeId === 'nordic_white' ? '#0058A3' : '#FFFFFF';
        ctx.fillText('Shaku-cam', sideCx, 263);
        ctx.restore();

        // Subtitle + date capsule
        ctx.fillStyle = inkSub;
        ctx.textAlign = 'center';
        ctx.font = '900 19px "Zen Maru Gothic", "Noto Sans TC", sans-serif';
        ctx.fillText('IKEA 鯊魚影相館', sideCx, 306);

        ctx.fillStyle = isLightOuter ? 'rgba(0,88,163,0.12)' : 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.roundRect(sideCx - 92, 326, 184, 34, 17);
        ctx.fill();
        ctx.fillStyle = inkPrimary;
        ctx.font = '800 17px Inter, sans-serif';
        ctx.fillText(`4-CUT · ${todayStr}`, sideCx, 349);

        // Mid-right vertical editorial magazine strip text
        ctx.save();
        ctx.translate(sideCx, 745);
        ctx.rotate(Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.28)' : 'rgba(255, 255, 255, 0.28)';
        ctx.font = '900 21px Inter, sans-serif';
        ctx.fillText('SWEDISH  SHARK  PHOTO  BOOTH  ·  LIMITED  EDITION', 0, 8);
        ctx.restore();

        // Editorial circular stamp seal between vertical typography and price tag
        ctx.save();
        ctx.translate(sideCx, 1210);
        ctx.rotate(-0.14);
        ctx.strokeStyle = isLightOuter ? 'rgba(0, 88, 163, 0.32)' : 'rgba(255, 219, 0, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 53, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isLightOuter ? 'rgba(0, 88, 163, 0.55)' : 'rgba(255, 219, 0, 0.80)';
        ctx.textAlign = 'center';
        ctx.font = '900 13px Inter, sans-serif';
        ctx.fillText('★ SHAKU STUDIO ★', 0, -10);
        ctx.font = '900 18px Inter, sans-serif';
        ctx.fillText('4-CUT', 0, 12);
        ctx.font = '800 12px Inter, sans-serif';
        ctx.fillText('EST. 2026', 0, 30);
        ctx.restore();

        // Decorative sparkles in right sidebar
        drawSparkleStar(ctx, sideL + 24, 415, 14, accentYellow);
        drawSparkleStar(ctx, sideL + sideW - 22, 1285, 16, accentPink);
    } else if (layout === '2x2') {
        // Top Story Hero Header above 2x2 card
        ctx.save();
        ctx.font = '400 84px "Berkshire Swash", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accentPink;
        ctx.fillText('Shaku-cam', W / 2 + 3, cardY - 148);
        ctx.fillStyle = isLightOuter && themeId === 'nordic_white' ? '#0058A3' : '#FFFFFF';
        ctx.fillText('Shaku-cam', W / 2, cardY - 152);
        ctx.restore();

        // Glossy Y2K pill below title
        const pillW = 450, pillH = 50;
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
        ctx.fillText(`🇸🇪 IKEA 鯊魚影相館 · 4-CUT · ${todayStr}`, W / 2, pillY + 33);

        // Bottom-left editorial magazine footer stamp below 2x2 card
        const footY = cardY + cardH + 115;
        ctx.textAlign = 'left';
        ctx.fillStyle = inkPrimary;
        ctx.font = '900 28px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText('SHAKU PHOTO STUDIO', cardX + 10, footY);
        ctx.fillStyle = inkSub;
        ctx.font = '700 20px Inter, "Noto Sans TC", sans-serif';
        ctx.fillText(`HONG KONG · 4-CUT COLLECTION · ${todayStr}`, cardX + 10, footY + 38);

        // Decorative pastel wave accent under bottom-left text
        ctx.strokeStyle = isLightOuter ? 'rgba(255, 77, 157, 0.45)' : 'rgba(255, 219, 0, 0.55)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cardX + 10, footY + 66);
        ctx.quadraticCurveTo(cardX + 110, footY + 52, cardX + 210, footY + 66);
        ctx.quadraticCurveTo(cardX + 310, footY + 80, cardX + 410, footY + 66);
        ctx.stroke();

        drawSparkleStar(ctx, cardX + 40, cardY - 175, 16, accentYellow);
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

    // Subtle top hanging hole (IKEA keychain tag detail)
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
        // Editorial 1x4 strip placed slightly left-of-center to showcase right magazine sidebar + vertical IKEA tag
        pad = 28;
        footerH = 164;
        const gap = 16, headerH = 68;
        const sw = 500, sh = 375;
        cardW = sw + pad * 2;
        cardH = headerH + sh * 4 + gap * 3 + footerH + 14;
        cardX = 124;
        cardY = Math.round((H - cardH) / 2);
        for (let i = 0; i < 4; i++) {
            slots.push({ x: cardX + pad, y: cardY + headerH + i * (sh + gap), w: sw, h: sh, idx: i });
        }
    } else {
        // 2x2 grid card mounted on 9:16 IG Story poster with generous top header & bottom showcase
        pad = 38;
        footerH = 196;
        const gap = 22, headerH = 76;
        const sw = 430, sh = 322;
        cardW = pad * 2 + sw * 2 + gap;
        cardH = headerH + sh * 2 + gap + footerH + 16;
        cardX = Math.round((W - cardW) / 2);
        cardY = 446;
        slots = [
            { x: cardX + pad, y: cardY + headerH, w: sw, h: sh, idx: 0 },
            { x: cardX + pad + sw + gap, y: cardY + headerH, w: sw, h: sh, idx: 1 },
            { x: cardX + pad, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 2 },
            { x: cardX + pad + sw + gap, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 3 }
        ];
    }

    // Backdrop: Single fills full 9:16; 4-Cut places shadowed strip/grid card over dreamy dot-free 9:16 poster
    let isDark;
    if (appMode === 'single') {
        isDark = drawCardBackdrop(ctx, 0, 0, W, H, currentTheme, 0);
    } else {
        drawStoryOuterWallpaper(ctx, W, H, currentTheme);
        drawEditorialPosterDecor(ctx, W, H, currentTheme, fourCutLayout, cardX, cardY, cardW, cardH, slots, document.getElementById('togglePriceTag').checked);
        ctx.save();
        ctx.shadowColor = 'rgba(0, 18, 46, 0.34)';
        ctx.shadowBlur = 42;
        ctx.shadowOffsetY = 16;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 24);
        ctx.fill();
        ctx.restore();

        isDark = drawCardBackdrop(ctx, cardX, cardY, cardW, cardH, currentTheme, 24);
    }

    // Photo Slots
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

        ctx.save();
        ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 14); ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y);
        ctx.restore();
    });

    // Footer & Editable Price Tag inside card
    const yStart = cardY + cardH - footerH + 10;
    const fScale = cardW / 560;
    const title = document.getElementById('inputTitle').value || 'Shaku 限量版';
    const subtitle = document.getElementById('inputSubtitle').value || '全場最可愛！';
    const currency = document.getElementById('inputCurrency').value || 'HK$';
    const price = document.getElementById('inputPrice').value || '149.90';
    const showPriceTag = document.getElementById('togglePriceTag').checked;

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
