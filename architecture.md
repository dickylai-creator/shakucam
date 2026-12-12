# Shaku-cam (`鯊魚影相館`) Architecture

Shaku-cam is a 100% client-side, zero-build static web application designed for **GitHub Pages** (`.nojekyll` enabled). All UI, Canvas 2D rendering, pixel filtering, AR face tracking, and PNG export run directly in the browser without a bundler or backend.

---

## 1. Directory & File Chunks

| File | Lines | Responsibility | Key Symbols / DOM IDs |
| --- | ---: | --- | --- |
| `index.html` | 565 | Semantic HTML layout, PWA meta tags, Tailwind CDN config, cache-busted stylesheet & ordered script tags | `#modeScreen`, `#cameraScreen`, `#editorScreen`, `#cameraHelpModal`, `#savePreviewModal`, `#toastBox` |
| `manifest.json` | 10 | PWA web app manifest (`display: standalone`) for Add to Home Screen full-screen mode | — |
| `assets/sample-*.png` | — | Landing screen sample finished photo previews (`sample-single.png`, `sample-fourcut.png`) | `#modeScreen` |
| `css/styles.css` | 120 | Full-screen camera stage, glassmorphism pills/sheets, keyframe animations, shutter button & canvas touch styles | `#cameraScreen`, `#cameraCanvas`, `.glass-pill`, `.glass-sheet`, `.native-shutter-btn`, `#editorCanvas` |
| `js/data.js` | 119 | Static catalogs & presets | `POSES`, `FILTERS`, `THEMES`, `STICKER_CATALOG`, `HEADGEAR_STYLES`, `REVIEWS` |
| `js/state.js` | 60 | Shared mutable global application state | `appMode`, `currentPoseId`, `capturedCanvases`, `sharkHeadgearEnabled`, `trackedFaces`, `liveStickers`, `editorStickers` |
| `js/i18n.js` | 430 | Auto phone-language detection (`zh`/`en` UI), trilingual iOS-safe Web Speech coach (`yue` Cantonese / `cmn` Mandarin / `en` English) & voice commands | `detectDeviceLanguages`, `t`, `applyUILanguage`, `toggleUILang`, `unlockSpeechEngine`, `speakCoach`, `speakCoachCommand`, `setVoiceLang`, `cycleVoiceCoach` |
| `js/ui-nav.js` | 155 | Screen navigation, fullscreen toggle, collapsible camera bottom drawer & toast notifications | `openModeScreen`, `enterCameraMode`, `returnToCamera`, `openEditor`, `toggleFullscreenMode`, `toggleDrawerTab`, `closeDrawer`, `showToast` |
| `js/pose-coach.js` | 327 | Pose selection, center SVG overlays (shark / human outline / combo), Cantonese `zh-HK` speech synthesis & 4-cut slot strip | `selectPose`, `pickRandomPose`, `getSharkPoseSVG`, `getHumanOutlineSVG`, `renderCenterOverlay`, `setOverlayMode`, `toggleVoiceCoach`, `selectSlot`, `setFourCutLayout`, `renderFourCutMiniSlots` |
| `js/stickers.js` | 335 | Vector shark & sticker Canvas 2D drawing, live on-screen stickers, editor stickers, and unified mouse/touch drag handling | `drawPureCanvasShark`, `drawStickerVector`, `addLiveSticker`, `modifySelectedLiveSticker`, `deleteSelectedLiveSticker`, `clearLiveStickers`, `addSticker`, `setupCanvasStickerDragging`, `setupCameraCanvasStickerDragging`, `setupEditorCanvasDragging` |
| `js/ar-headgear.js` | 593 | AR shark headgear toggle/styles/tuning, MediaPipe BlazeFace & native `FaceDetector` integration, persistent multi-face tracker & 7 headgear renderers | `toggleSharkHeadgear`, `renderHeadgearStyleButtons`, `setHeadgearStyle`, `initFaceTrackers`, `detectFacesOnUploadedPhoto`, `updateTrackedFaces`, `detectLiveFaces`, `drawSharkHeadgear` |
| `js/filters-capture.js` | 244 | 7 pixel-level `ImageData` filters, countdown timer, shutter audio/flash, 4-cut auto sequence & frame capture | `renderDrawerFilterStrip`, `renderEditorFilterButtons`, `setFilter`, `applyPixelFilter`, `cycleTimer`, `startAutoFourCutSequence`, `triggerShutterCapture`, `captureCurrentFrame` |
| `js/camera.js` | 272 | `getUserMedia` camera lifecycle, front/rear & mirror switching, native camera/gallery upload, animated demo studio fallback & `requestAnimationFrame` viewfinder loop | `startCamera`, `stopCamera`, `toggleMirror`, `switchCameraFacing`, `handlePhotoUpload`, `drawDemoStudioToCanvas`, `drawCameraSourceToCanvas`, `startRenderLoop` |
| `js/editor.js` | 224 | Post-capture composite editor (themes, editable IKEA price tag, barcode, stickers) & PNG / clipboard / preview modal export | `switchEditorTab`, `setTheme`, `renderEditorCanvas`, `getCleanExportCanvas`, `downloadFinalPNG`, `openSavePreviewModal`, `copyFinalImageToClipboard` |
| `js/main.js` | 12 | Application bootstrap on `window.onload` | `window.onload` |

---

## 2. Script Load Order & Global State Contract

All scripts are loaded as classic `<script>` tags in `index.html` (no ES module bundler needed for local `file://` or GitHub Pages compatibility), so they share the global scope and **must remain in dependency order**:

```text
data.js ─▶ state.js ─▶ i18n.js ─▶ ui-nav.js ─▶ pose-coach.js ─▶ stickers.js ─▶ ar-headgear.js ─▶ filters-capture.js ─▶ camera.js ─▶ editor.js ─▶ main.js
```

- **`js/data.js` & `js/state.js`** load first so constants and global state variables are initialized before any module references them.
- **UI & Feature Modules** (`ui-nav.js` through `editor.js`) define global functions wired to HTML `onclick`/`oninput`/`onchange` attributes and cross-module calls.
- **`js/main.js`** runs last on `window.onload` to hydrate the landing mascot, headgear buttons, live sticker/filter strips, default pose, and canvas drag listeners.
- **`js/ar-headgear.js`** lazy-loads `@mediapipe/tasks-vision` dynamically via `import(...)` only when the user enables AR headgear or uploads a photo for face detection.

---

## 3. Screen Flow & Rendering Pipeline

```mermaid
flowchart LR
    M["#modeScreen\n(Single / 4-Cut)"] -->|enterCameraMode| C["#cameraScreen\n(#cameraCanvas + #centerOverlay)"]
    C -->|triggerShutterCapture / startAutoFourCutSequence| E["#editorScreen\n(#editorCanvas)"]
    E -->|returnToCamera| C
    C -->|openModeScreen| M
    E -->|openModeScreen| M
```

### Live Viewfinder & Capture Pipeline (`camera.js` + `filters-capture.js`)
1. **Live loop (`startRenderLoop` in `js/camera.js`)**:
   - Calls `drawCameraSourceToCanvas(...)` (live `<video>`, uploaded photo, or animated demo studio) and updates face tracking if AR is active.
   - Applies `applyPixelFilter(...)` on `#cameraCanvas` if `currentFilter !== 'original'`.
   - Draws `drawSharkHeadgear(...)` for each tracked face (`js/ar-headgear.js`).
   - Draws `liveStickers` via `drawStickerVector(...)` with selection outline when selected (`js/stickers.js`).
   - In `fourcut` mode, draws `drawFourCutViewfinderMask(...)` showing the exact centered `4:3` landscape capture window on screen.
2. **Shutter capture (`captureCurrentFrame` in `js/filters-capture.js`)**:
   - Renders an **unfiltered** offscreen `cleanFrame` via `drawCameraSourceToCanvas(...)` + AR headgear + `liveStickers` (with `isSelected = false`).
   - In `fourcut` mode, crops the exact `4:3` window (`getFourCutCropRect`) to `800×600` (`4:3` landscape) so what you frame inside the viewfinder matches the classic `1×4` / `2×2` 人生四格 slots; in `single` mode, preserves the full portrait/landscape aspect ratio (`longSide = 960px`).
   - `renderEditorCanvas()` (`js/editor.js`) composites every mode into a **9:16 IG Story (`1080×1920`)** PNG—full-bleed portrait card for Single mode, and a shadowed `1×4` strip (`500×375` landscape slots) or `2×2` grid (`430×322` landscape slots) over a themed 9:16 backdrop for 4-Cut mode, applying the chosen pixel filter once. `shareToInstagram()` shares the `1080×1920` file via Web Share API Level 2 (`navigator.share({ files })`, falling back to PNG download on unsupported browsers).

---

## 4. External Runtime Dependencies

- **Tailwind CSS Play CDN**: `https://cdn.tailwindcss.com` (inline theme colors `ikeaBlue`, `ikeaYellow`, `ikeaBg`, `shakuBlue`, `coralAccent`, `charcoal`)
- **Google Fonts**: `Berkshire Swash`, `Zen Maru Gothic`, `Inter` & `Noto Sans TC`
- **MediaPipe Tasks Vision (lazy-loaded on AR enable / photo upload)**:
  - ESM bundle & WASM: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/...`
  - Model: `blaze_face_short_range.tflite` from `storage.googleapis.com`
  - Fallback: Browser native `window.FaceDetector` when available.

---

## 5. Quick Reference: Where to Edit X

| Task | File(s) to Edit |
| --- | --- |
| Add or edit Pose Coach poses / Cantonese tips | `js/data.js` (`POSES`) + `js/pose-coach.js` (`getSharkPoseSVG`, `getHumanOutlineSVG`) |
| Add a new AR Shark Headgear style | `js/data.js` (`HEADGEAR_STYLES`) + `js/ar-headgear.js` (`drawSharkHeadgear`) |
| Add a new sticker (shared by live camera & editor) | `js/data.js` (`STICKER_CATALOG`) + `js/stickers.js` (`drawStickerVector`) |
| Add or tune a pixel filter | `js/data.js` (`FILTERS`) + `js/filters-capture.js` (`applyPixelFilter`) |
| Add or modify a photo frame theme or IKEA price tag | `js/data.js` (`THEMES`) + `js/editor.js` (`renderEditorCanvas`) |
| Change camera layout, modals, or drawer HTML | `index.html` + `css/styles.css` + `js/ui-nav.js` |
