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
            ? 'py-2 rounded-xl text-xs font-black bg-ikeaBlue text-ikeaYellow shadow-sm'
            : 'py-2 rounded-xl text-xs font-black text-slate-600 bg-slate-100';
    });
}

function closeEditorToolDrawer() {
    activeEditorTab = null;
    const drawer = document.getElementById('editorToolDrawer');
    if (drawer) drawer.classList.add('hidden');
    ['sticker', 'filter', 'theme', 'price'].forEach(t => {
        const btn = document.getElementById(`edTab-${t}`);
        if (btn) btn.className = 'py-2 rounded-xl text-xs font-black text-slate-600 bg-slate-100';
    });
}

function renderEditorThemeButtons() {
    const el = document.getElementById('editorThemeGrid');
    el.innerHTML = THEMES.map(t => `
        <button onclick="setTheme('${t.id}')" class="shrink-0 whitespace-nowrap p-2.5 rounded-xl border-2 text-left flex items-center gap-1.5 ${
            currentTheme === t.id ? 'bg-ikeaBlue text-white border-ikeaBlue shadow-sm' : 'bg-slate-50 text-charcoal border-slate-200'
        }">
            <span class="text-lg">${t.emoji}</span>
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

function renderEditorCanvas(showSelectionUI = true, targetCanvas = null) {
    const canvas = targetCanvas || document.getElementById('editorCanvas');
    const ctx = canvas.getContext('2d');

    const refCanvas = capturedCanvases.find(Boolean);
    const photoRatio = refCanvas ? (refCanvas.width / refCanvas.height) : (4 / 3);

    let W, H, slots = [];
    const pad = 40, gap = 22, headerH = 56, footerH = 165;

    if (appMode === 'single') {
        let sw, sh;
        if (photoRatio >= 1) {
            sw = 800;
            sh = Math.round(sw / photoRatio);
        } else {
            sh = 860;
            sw = Math.round(sh * photoRatio);
        }
        W = Math.max(600, sw + pad * 2);
        H = sh + pad + headerH + footerH;
        const sx = Math.round((W - sw) / 2);
        slots = [{ x: sx, y: headerH + 10, w: sw, h: sh, idx: 0 }];
    } else if (fourCutLayout === '1x4') {
        const sw = 440;
        const sh = Math.min(840, Math.round(sw / photoRatio));
        W = Math.max(560, sw + pad * 2);
        H = headerH + sh * 4 + gap * 3 + footerH + 20;
        const sx = Math.round((W - sw) / 2);
        for (let i = 0; i < 4; i++) slots.push({ x: sx, y: headerH + 10 + i * (sh + gap), w: sw, h: sh, idx: i });
    } else {
        const sw = photoRatio < 1 ? 360 : 420;
        const sh = Math.min(720, Math.round(sw / photoRatio));
        W = pad * 2 + sw * 2 + gap;
        H = headerH + sh * 2 + gap + footerH + 20;
        slots = [
            { x: pad, y: headerH + 10, w: sw, h: sh, idx: 0 },
            { x: pad + sw + gap, y: headerH + 10, w: sw, h: sh, idx: 1 },
            { x: pad, y: headerH + 10 + sh + gap, w: sw, h: sh, idx: 2 },
            { x: pad + sw + gap, y: headerH + 10 + sh + gap, w: sw, h: sh, idx: 3 }
        ];
    }

    canvas.width = W;
    canvas.height = H;

    // Theme Backdrop
    const isDark = currentTheme === 'deep_sea' || currentTheme === 'vintage_black';
    if (currentTheme === 'ikea_tag') {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#0058A3'; ctx.fillRect(0, 0, W, 14);
        ctx.fillStyle = '#FFDB00'; ctx.fillRect(0, 14, W, 8);
        ctx.fillStyle = '#0058A3'; ctx.font = '900 22px Inter, "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('🇸🇪 SHAKU PHOTO STUDIO · IKEA 鯊魚影相館', W / 2, 48);
    } else if (currentTheme === 'nordic_white') {
        ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, W - 20, H - 20);
        ctx.fillStyle = '#334155'; ctx.font = '900 20px Inter, "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('🤍 NORDIC MINIMAL · SHAKU STUDIO', W / 2, 44);
    } else if (currentTheme === 'deep_sea') {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#0284C7'); g.addColorStop(1, '#003B73');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#FFDB00'; ctx.font = '900 22px Inter, "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('🌊 DEEP SEA SHAKU PARTY', W / 2, 42);
    } else if (currentTheme === 'sakura_pink') {
        ctx.fillStyle = '#FCE7F3'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#DB2777'; ctx.font = '900 22px Inter, "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('🌸 SAKURA SHAKU CLUB ✨', W / 2, 44);
    } else { // vintage_black
        ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#FFDB00'; ctx.font = '900 22px Inter, "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('🎞️ VINTAGE FILM · SHAKU 4-CUT', W / 2, 44);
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
        ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 12); ctx.clip();
        ctx.drawImage(tmp, slot.x, slot.y);
        ctx.restore();
    });

    // Footer & Editable Price Tag
    const yStart = H - footerH + 10;
    const title = document.getElementById('inputTitle').value || 'Shaku 限量版';
    const subtitle = document.getElementById('inputSubtitle').value || '全場最可愛！';
    const currency = document.getElementById('inputCurrency').value || 'HK$';
    const price = document.getElementById('inputPrice').value || '149.90';
    const showPriceTag = document.getElementById('togglePriceTag').checked;

    ctx.fillStyle = isDark ? '#FFDB00' : '#0058A3';
    ctx.fillRect(pad, yStart, W - pad * 2, 5);

    ctx.textAlign = 'left';
    ctx.fillStyle = isDark ? '#FFFFFF' : '#111827';
    ctx.font = '900 28px Inter, "Noto Sans TC", sans-serif';
    ctx.fillText(title, pad, yStart + 44);

    ctx.fillStyle = isDark ? '#BAE6FD' : '#4B5563';
    ctx.font = '700 16px "Noto Sans TC", sans-serif';
    ctx.fillText(`${subtitle} · ${new Date().toLocaleDateString('zh-HK')}`, pad, yStart + 74);

    // Vector Barcode
    ctx.fillStyle = isDark ? '#FFFFFF' : '#111827';
    const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3];
    let bx = pad;
    bars.forEach((bw, idx) => {
        if (idx % 2 === 0) ctx.fillRect(bx, yStart + 92, bw * 2, 26);
        bx += bw * 2 + 2;
    });

    if (showPriceTag) {
        const tagW = Math.min(210, W * 0.40);
        const tagH = 88;
        const tagX = W - pad - tagW;
        const tagY = yStart + 24;

        ctx.fillStyle = '#FFDB00';
        ctx.fillRect(tagX, tagY, tagW, tagH);
        ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 3.5;
        ctx.strokeRect(tagX, tagY, tagW, tagH);

        ctx.fillStyle = '#111827';
        ctx.font = '900 15px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(currency, tagX + 12, tagY + 28);

        ctx.font = `900 ${price.length > 6 ? 24 : 34}px Inter, "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(price, tagX + tagW - 12, tagY + 54);

        ctx.fillStyle = '#0058A3';
        ctx.font = '900 12px "Noto Sans TC", sans-serif';
        ctx.fillText('Shaku 影相館限定', tagX + tagW - 12, tagY + 76);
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
    document.getElementById('savePreviewImg').src = getCleanExportCanvas().toDataURL('image/png');
    const m = document.getElementById('savePreviewModal');
    m.classList.remove('hidden');
    m.classList.add('flex');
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
