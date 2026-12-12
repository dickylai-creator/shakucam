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
        let tagW, tagH, tagX, tagY, tiltDeg;
        if (appMode === 'single') {
            tagW = 244;
            tagH = 406;
            tagX = W - pad - tagW + 6;
            tagY = H - tagH - 36;
            tiltDeg = -3;
        } else if (fourCutLayout === '1x4') {
            // Pin vertical IKEA price tag stylishly on the right edge of the 1x4 strip
            tagW = 228;
            tagH = 380;
            tagX = Math.min(W - tagW - 22, cardX + cardW - 14);
            tagY = cardY + cardH - tagH - 14;
            tiltDeg = -4;
        } else {
            // Pin vertical IKEA price tag at bottom-right of 2x2 card extending cleanly into bottom Story margin
            tagW = 238;
            tagH = 396;
            tagX = cardX + cardW - tagW - 16;
            tagY = cardY + cardH - 204;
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
