// ==========================================
// 12. PHOTO EDITOR & EXPORT
// ==========================================
function switchEditorTab(tab, forceOpen = false) {
    if (!forceOpen && activeEditorTab === tab) {
        closeEditorToolDrawer();
        return;
    }
    activeEditorTab = tab;
    const drawer = document.getElementById('editorToolDrawer');
    if (drawer) drawer.classList.remove('hidden');

    const titles = {
        sticker: '🦈 點選貼紙加入預覽圖（可拖曳／雙指縮放）',
        filter: '🎨 相片濾鏡（7 款像素級濾鏡）',
        theme: '🖼️ IKEA 鯊魚主題相框（5 款）',
        price: '🏷️ 自訂 IKEA 價錢牌'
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
    const drawer = document.getElementById('editorToolDrawer');
    if (drawer) drawer.classList.add('hidden');
    ['sticker', 'filter', 'theme', 'price'].forEach(t => {
        const btn = document.getElementById(`edTab-${t}`);
        if (btn) btn.className = 'py-2 rounded-full text-xs font-black text-ikeaBlue bg-white/75 border border-ikeaBlue/15 transition-all';
    });
}

function renderEditorThemeButtons() {
    const el = document.getElementById('editorThemeGrid');
    el.innerHTML = THEMES.map(t => `
        <button onclick="setTheme('${t.id}')" class="shrink-0 whitespace-nowrap px-3 py-2 rounded-2xl border text-left flex items-center gap-1.5 transition-all active:scale-95 ${
            currentTheme === t.id
                ? 'bg-gradient-to-r from-[#0058A3] to-[#0E74CE] text-ikeaYellow border-white shadow-md'
                : 'bg-white/85 text-ikeaBlue border-ikeaBlue/15 hover:bg-white'
        }">
            <span class="text-base">${t.emoji}</span>
            <span class="text-xs font-black">${t.name}</span>
        </button>
    `).join('');
}

function setTheme(themeId) {
    currentTheme = themeId;
    renderEditorThemeButtons();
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

function drawStoryOuterWallpaper(ctx, W, H, themeId) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    if (themeId === 'ikea_tag') {
        g.addColorStop(0, '#0058A3'); g.addColorStop(1, '#003666');
    } else if (themeId === 'nordic_white') {
        g.addColorStop(0, '#E2E8F0'); g.addColorStop(1, '#CBD5E1');
    } else if (themeId === 'deep_sea') {
        g.addColorStop(0, '#00274D'); g.addColorStop(1, '#0369A1');
    } else if (themeId === 'sakura_pink') {
        g.addColorStop(0, '#FBCFE8'); g.addColorStop(1, '#F472B6');
    } else { // vintage_black
        g.addColorStop(0, '#1F2937'); g.addColorStop(1, '#030712');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle decorative dot texture on outer 9:16 IG Story margin
    ctx.save();
    ctx.fillStyle = themeId === 'nordic_white' ? 'rgba(51,65,85,0.08)' : 'rgba(255,255,255,0.08)';
    for (let gx = 48; gx < W; gx += 72) {
        for (let gy = 48; gy < H; gy += 72) {
            ctx.beginPath();
            ctx.arc(gx, gy, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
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
        // Classic 1x4 strip with 4:3 landscape slots mounted on 9:16 IG Story poster
        pad = 28;
        footerH = 168;
        const gap = 16, headerH = 68;
        const sw = 500, sh = 375;
        cardW = sw + pad * 2;
        cardH = headerH + sh * 4 + gap * 3 + footerH + 14;
        cardX = Math.round((W - cardW) / 2);
        cardY = Math.round((H - cardH) / 2);
        for (let i = 0; i < 4; i++) {
            slots.push({ x: cardX + pad, y: cardY + headerH + i * (sh + gap), w: sw, h: sh, idx: i });
        }
    } else {
        // 2x2 grid card mounted on 9:16 IG Story poster
        pad = 38;
        footerH = 200;
        const gap = 22, headerH = 76;
        const sw = 430, sh = 322;
        cardW = pad * 2 + sw * 2 + gap;
        cardH = headerH + sh * 2 + gap + footerH + 16;
        cardX = Math.round((W - cardW) / 2);
        cardY = Math.round((H - cardH) / 2);
        slots = [
            { x: cardX + pad, y: cardY + headerH, w: sw, h: sh, idx: 0 },
            { x: cardX + pad + sw + gap, y: cardY + headerH, w: sw, h: sh, idx: 1 },
            { x: cardX + pad, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 2 },
            { x: cardX + pad + sw + gap, y: cardY + headerH + sh + gap, w: sw, h: sh, idx: 3 }
        ];
    }

    // Backdrop: Single fills full 9:16; 4-Cut places shadowed strip/grid card over 9:16 wallpaper
    let isDark;
    if (appMode === 'single') {
        isDark = drawCardBackdrop(ctx, 0, 0, W, H, currentTheme, 0);
    } else {
        drawStoryOuterWallpaper(ctx, W, H, currentTheme);
        if (fourCutLayout === '2x2') {
            ctx.save();
            ctx.fillStyle = currentTheme === 'nordic_white' ? '#1E293B' : '#FFFFFF';
            ctx.font = '900 44px Inter, "Noto Sans TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🦈 SHAKU-CAM · 4-CUT', W / 2, cardY - 120);
            ctx.font = '700 24px "Noto Sans TC", sans-serif';
            ctx.globalAlpha = 0.85;
            ctx.fillText('IKEA 鯊魚影相館 · IG STORY 9:16', W / 2, cardY - 70);
            ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = 36;
        ctx.shadowOffsetY = 14;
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
        const tagW = Math.min(280, Math.round(cardW * 0.38));
        const tagH = Math.round(Math.min(120, footerH * 0.56));
        const tagX = cardX + cardW - pad - tagW;
        const tagY = yStart + 22;

        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(tagX, tagY, tagW, tagH);
        ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 3.5;
        ctx.strokeRect(tagX, tagY, tagW, tagH);

        ctx.fillStyle = '#111827';
        ctx.font = `900 ${Math.round(tagH * 0.17)}px Inter, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(currency, tagX + 12, tagY + Math.round(tagH * 0.31));

        ctx.font = `900 ${Math.round(tagH * (price.length > 6 ? 0.27 : 0.38))}px Inter, "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(price, tagX + tagW - 12, tagY + Math.round(tagH * 0.62));

        ctx.fillStyle = '#0058A3';
        ctx.font = `900 ${Math.round(tagH * 0.14)}px "Noto Sans TC", sans-serif`;
        ctx.fillText('Shaku 影相館限定', tagX + tagW - 12, tagY + Math.round(tagH * 0.87));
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
