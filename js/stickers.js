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
    const wideTypes = ['washi_tape', 'shark_stamp', 'heart_shark'];
    const scale = wideTypes.includes(type) ? 3.2 : 3.65;
    drawStickerVector(ctx, { type, x: 0.5, y: 0.5, scale, rot: 0 }, size, size, false);
    const url = c.toDataURL('image/png');
    stickerPreviewCache[type] = url;
    return url;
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

function drawStickerVector(ctx, sticker, canvasW, canvasH, isSelected) {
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
        const w = base * 1.1, h = base * 0.85;
        ctx.fillStyle = '#0058A3'; ctx.strokeStyle = '#003D73'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + 10, w, h, 8); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFDB00'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, -h / 2 + 12, w * 0.24, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = '#FFDB00'; ctx.font = `900 ${Math.round(base * 0.22)}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.fillText('FRAKTA', 0, 14);
    } else if (t === 'meatballs') {
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 10, base * 0.62, base * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#78350F';
        [[-18, 0], [0, -8], [18, 0], [-10, 12], [12, 12]].forEach(([mx, my]) => {
            ctx.beginPath(); ctx.arc(mx * (base / 90), my * (base / 90), base * 0.14, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#DC2626';
        ctx.beginPath(); ctx.arc(base * 0.26, base * 0.12, base * 0.1, 0, Math.PI * 2); ctx.fill();
    } else if (t === 'shark_stamp') {
        const w = base * 1.4, h = base * 0.62;
        ctx.fillStyle = '#0058A3'; ctx.strokeStyle = '#FFDB00'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFDB00'; ctx.font = `900 ${Math.round(base * 0.23)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center'; ctx.fillText('🦈 鯊魚認證!', 0, base * 0.08);
    } else if (t === 'pink_heart') {
        ctx.fillStyle = '#FF5A5F'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
        const r = base * 0.45;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.8);
        ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.35);
        ctx.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.8);
        ctx.fill(); ctx.stroke();
    } else if (t === 'price_bolt') {
        ctx.fillStyle = '#FFDB00'; ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 3.5;
        const r = base * 0.55;
        ctx.beginPath();
        ctx.moveTo(r * 0.15, -r); ctx.lineTo(-r * 0.55, r * 0.1); ctx.lineTo(0, r * 0.1);
        ctx.lineTo(-r * 0.15, r); ctx.lineTo(r * 0.55, -r * 0.1); ctx.lineTo(0, -r * 0.1);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (t === 'cute_crown') {
        ctx.fillStyle = '#FFDB00'; ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 3.5;
        const w = base * 0.9, h = base * 0.55;
        ctx.beginPath();
        ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 4); ctx.lineTo(-w / 5, h * 0.05);
        ctx.lineTo(0, -h / 2); ctx.lineTo(w / 5, h * 0.05); ctx.lineTo(w / 2, -h / 4); ctx.lineTo(w / 2, h / 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (t === 'washi_tape') {
        const w = base * 1.5, h = base * 0.36;
        ctx.fillStyle = 'rgba(255, 219, 0, 0.85)'; ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 2;
        ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = '#0058A3'; ctx.font = `900 ${Math.round(base * 0.16)}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.fillText('SHAKU TAPE', 0, base * 0.05);
    } else { // sparkles
        ctx.fillStyle = '#FFDB00'; ctx.strokeStyle = '#0058A3'; ctx.lineWidth = 2;
        [[-26, -16, 16], [22, -22, 12], [6, 20, 18]].forEach(([sx, sy, sr]) => {
            const x = sx * (base / 90), y = sy * (base / 90), r = sr * (base / 90);
            ctx.beginPath();
            ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y);
            ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.stroke();
        });
    }

    if (isSelected) {
        const box = base * 0.78;
        ctx.strokeStyle = '#FF5A5F'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.strokeRect(-box, -box, box * 2, box * 2);
        ctx.setLineDash([]);
    }
    ctx.restore();
}

function renderStickerPicker() {
    const el = document.getElementById('stickerPickerGrid');
    if (!el) return;
    el.innerHTML = STICKER_CATALOG.map(s => {
        const sname = getStickerName(s);
        return `
            <button onclick="addSticker('${s.id}')" title="${sname}" class="p-1.5 rounded-2xl bg-sky-100/55 hover:bg-white/95 border border-ikeaBlue/10 shadow-sm flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform">
                <img src="${getStickerPreviewDataURL(s.id)}" alt="${sname}" class="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_2px_4px_rgba(0,88,163,0.22)] pointer-events-none">
                <span class="text-[10px] font-black text-ikeaBlue/90 truncate w-full text-center leading-tight">${sname}</span>
            </button>
        `;
    }).join('');
}

function addSticker(type) {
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
    editorStickers = editorStickers.filter(s => s.id !== selectedStickerId);
    selectedStickerId = null;
    document.getElementById('selectedStickerControls').classList.add('hidden');
    renderEditorCanvas(true);
}

function clearAllStickers() {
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
