/* ============================================================================
 * Skincare Desk Review Studio — SIBLING Blue & White · Carousel Canvas Engine
 * Exact 1080x1350 IG 4:5 Portrait + Multi-Slide + Overlay Images + Custom Fonts
 * ============================================================================ */

(function () {
  'use strict';

  const { CANVAS_W, CANVAS_H, BUILTIN_FONTS, BACKDROPS, PALETTES, PRESETS, uid, makeText, makeShape, makeImage } = window.SkincarePresets;
  const Shapes = window.SkincareShapes;

  const QUICK_SWATCHES = ['#FFFFFF', '#4E97CA', '#1D4D8C', '#182430', '#A9DCFC', '#FF8FC7', '#F6BE2C', '#4DA888'];
  const STORAGE_KEY = 'skincare_desk_studio_v2_sibling';

  // Cache for overlay HTMLImageElement instances by dataURL/src
  const overlayImageCache = new Map();

  function createDefaultPhotoState() {
    return {
      img: null,
      dataUrl: null,
      fit: 'cover',
      zoom: 100,
      offX: 0,
      offY: 0,
      bright: 100,
      contrast: 100,
      warmth: 0,
      sat: 100,
      fade: 0,
      blur: 0
    };
  }

  function createSlideFromPreset(presetId, slideNumber) {
    const p = PRESETS.find((x) => x.id === presetId) || PRESETS[0];
    const photo = createDefaultPhotoState();
    photo.blur = p.bgBlur || 0;
    return {
      id: uid('slide'),
      name: `สไลด์ ${slideNumber}`,
      activePresetId: p.id,
      backdropId: p.backdrop || 'sibling-sky',
      photo,
      scrimTop: p.scrimTop ?? 0,
      scrimBot: p.scrimBot ?? 0,
      scrimTone: 'light',
      grain: 0,
      layers: p.build()
    };
  }

  // ==================== STATE ====================
  const state = {
    view: 'home', // 'home' | 'studio'
    pendingOpenStudioAfterUpload: false,
    slides: [],
    activeSlideIndex: 0,
    selectedId: null,
    customFonts: [],
    mode: 'select', // 'select' | 'draw'
    penColor: '#4E97CA',
    penWidth: 5,
    showGuides: true,
    zoomMode: 'fit',
    activeShapeCat: 'all',
    activePalette: PALETTES[0]
  };

  function currentSlide() {
    return state.slides[state.activeSlideIndex];
  }

  // Undo/Redo history (per current slide state)
  const history = { stack: [], index: -1, max: 40 };

  // Interaction state
  const interact = {
    action: null, // 'move' | 'resize' | 'rotate' | 'draw'
    handle: null,
    startX: 0,
    startY: 0,
    origLayer: null,
    snapX: null,
    snapY: null,
    drawPoints: []
  };

  let grainPatternCanvas = null;

  const graphemeSegmenter = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('th', { granularity: 'grapheme' })
    : null;

  // ==================== DOM REFS ====================
  const $ = (id) => document.getElementById(id);
  const canvas = $('studioCanvas');
  const ctx = canvas.getContext('2d');
  const stageContainer = $('stageContainer');
  const canvasFrame = $('canvasFrame');

  // ==================== HELPERS ====================
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function hexToRgba(hex, alpha) {
    if (!hex || hex[0] !== '#') return `rgba(255,255,255,${alpha})`;
    let c = hex.slice(1);
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function getSelectedLayer() {
    const slide = currentSlide();
    if (!slide) return null;
    return slide.layers.find((l) => l.id === state.selectedId) || null;
  }

  function getGrainCanvas() {
    if (grainPatternCanvas) return grainPatternCanvas;
    const c = document.createElement('canvas');
    c.width = 140;
    c.height = 140;
    const gctx = c.getContext('2d');
    const imgData = gctx.createImageData(140, 140);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * 255;
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
    }
    gctx.putImageData(imgData, 0, 0);
    grainPatternCanvas = c;
    return c;
  }

  function splitGraphemes(str) {
    if (!graphemeSegmenter) return Array.from(str);
    return Array.from(graphemeSegmenter.segment(str), (s) => s.segment);
  }

  function getCachedImage(src, onLoad) {
    if (!src) return null;
    const existing = overlayImageCache.get(src);
    if (existing) return existing.complete ? existing : null;
    const img = new Image();
    img.onload = () => {
      if (onLoad) onLoad(img);
      render();
    };
    img.src = src;
    overlayImageCache.set(src, img);
    return img.complete ? img : null;
  }

  // ==================== HISTORY & PERSISTENCE ====================
  function serializeSlideLite(slide) {
    return {
      activePresetId: slide.activePresetId,
      backdropId: slide.backdropId,
      scrimTop: slide.scrimTop,
      scrimBot: slide.scrimBot,
      scrimTone: slide.scrimTone,
      grain: slide.grain,
      photoSettings: {
        fit: slide.photo.fit,
        zoom: slide.photo.zoom,
        offX: slide.photo.offX,
        offY: slide.photo.offY,
        bright: slide.photo.bright,
        contrast: slide.photo.contrast,
        warmth: slide.photo.warmth,
        sat: slide.photo.sat,
        fade: slide.photo.fade,
        blur: slide.photo.blur
      },
      layers: slide.layers.map((l) => {
        const copy = { ...l };
        delete copy._bounds;
        return copy;
      }),
      selectedId: state.selectedId
    };
  }

  function pushHistory() {
    const slide = currentSlide();
    if (!slide) return;
    const snap = JSON.stringify(serializeSlideLite(slide));
    if (history.index >= 0 && history.stack[history.index] === snap) return;
    history.stack = history.stack.slice(0, history.index + 1);
    history.stack.push(snap);
    if (history.stack.length > history.max) history.stack.shift();
    history.index = history.stack.length - 1;
    updateUndoRedoButtons();
    autoSaveDraft();
  }

  function resetHistoryForSlide() {
    history.stack = [];
    history.index = -1;
    pushHistory();
  }

  function restoreHistorySnapshot(snapStr) {
    const slide = currentSlide();
    if (!slide) return;
    const data = JSON.parse(snapStr);
    slide.activePresetId = data.activePresetId || slide.activePresetId;
    slide.backdropId = data.backdropId || slide.backdropId;
    slide.scrimTop = data.scrimTop ?? 0;
    slide.scrimBot = data.scrimBot ?? 0;
    slide.scrimTone = data.scrimTone || 'light';
    slide.grain = data.grain ?? 0;
    if (data.photoSettings) Object.assign(slide.photo, data.photoSettings);
    slide.layers = data.layers || [];
    state.selectedId = data.selectedId || null;
    renderPresetsList();
    syncPhotoAndBgUI();
    renderLayersPanel();
    syncInspector();
    render();
  }

  function undo() {
    if (history.index <= 0) return;
    history.index--;
    restoreHistorySnapshot(history.stack[history.index]);
    updateUndoRedoButtons();
    showToast('ย้อนกลับแล้ว');
  }

  function redo() {
    if (history.index >= history.stack.length - 1) return;
    history.index++;
    restoreHistorySnapshot(history.stack[history.index]);
    updateUndoRedoButtons();
    showToast('ทำซ้ำแล้ว');
  }

  function updateUndoRedoButtons() {
    $('btnUndo').disabled = history.index <= 0;
    $('btnRedo').disabled = history.index >= history.stack.length - 1;
  }

  function autoSaveDraft() {
    try {
      const payload = {
        activeSlideIndex: state.activeSlideIndex,
        customFonts: state.customFonts,
        slides: state.slides.map((s) => ({
          id: s.id,
          name: s.name,
          ...serializeSlideLite(s)
        }))
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage quota exceeded (e.g. large inline images)
    }
  }

  // ==================== CANVAS FIT & ZOOM ====================
  function updateCanvasDisplaySize() {
    const padX = 40;
    const padY = 104;
    const availW = Math.max(220, stageContainer.clientWidth - padX);
    const availH = Math.max(260, stageContainer.clientHeight - padY);
    let scale;
    if (state.zoomMode === 'fit') {
      scale = Math.min(availW / CANVAS_W, availH / CANVAS_H, 0.82);
    } else {
      scale = state.zoomMode;
    }
    canvas.style.width = Math.round(CANVAS_W * scale) + 'px';
    canvas.style.height = Math.round(CANVAS_H * scale) + 'px';
    $('zoomLabel').textContent = state.zoomMode === 'fit' ? `Fit (${Math.round(scale * 100)}%)` : `${Math.round(scale * 100)}%`;
  }

  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H
    };
  }

  // ==================== RENDERING ENGINE ====================
  function drawBackdropAndPhoto(targetCtx, slide) {
    const bd = BACKDROPS.find((b) => b.id === slide.backdropId) || BACKDROPS[0];

    // 1. Clean SIBLING Sky-Blue / White Backdrop
    const grad = targetCtx.createLinearGradient(0, 0, CANVAS_W * 0.35, CANVAS_H);
    grad.addColorStop(0, bd.bg1);
    grad.addColorStop(1, bd.bg2);
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (!slide.photo.img) {
      const glow = targetCtx.createRadialGradient(CANVAS_W * 0.25, CANVAS_H * 0.2, 40, CANVAS_W * 0.5, CANVAS_H * 0.45, 860);
      glow.addColorStop(0, 'rgba(255,255,255,0.55)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      targetCtx.fillStyle = glow;
      targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 2. Uploaded Desk Photo (with optional dreamy Blur for Outro Slide 7!)
    if (slide.photo.img) {
      const img = slide.photo.img;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const baseScale = slide.photo.fit === 'cover'
        ? Math.max(CANVAS_W / iw, CANVAS_H / ih)
        : Math.min(CANVAS_W / iw, CANVAS_H / ih);
      // Slight overscan when blurred so edges stay crisp and solid
      const blurOverscan = slide.photo.blur > 0 ? 1 + slide.photo.blur * 0.008 : 1;
      const scale = baseScale * (slide.photo.zoom / 100) * blurOverscan;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (CANVAS_W - dw) / 2 + slide.photo.offX;
      const dy = (CANVAS_H - dh) / 2 + slide.photo.offY;

      targetCtx.save();
      const filters = [
        `brightness(${slide.photo.bright}%)`,
        `contrast(${slide.photo.contrast}%)`,
        `saturate(${slide.photo.sat}%)`
      ];
      if (slide.photo.warmth > 0) filters.push(`sepia(${Math.round(slide.photo.warmth * 0.9)}%)`);
      else if (slide.photo.warmth < 0) filters.push(`hue-rotate(${Math.round(slide.photo.warmth * 0.45)}deg)`);
      if (slide.photo.blur > 0) filters.push(`blur(${slide.photo.blur}px)`);
      targetCtx.filter = filters.join(' ');
      targetCtx.drawImage(img, dx, dy, dw, dh);
      targetCtx.restore();

      if (slide.photo.fade > 0) {
        targetCtx.save();
        targetCtx.fillStyle = `rgba(246, 251, 255, ${(slide.photo.fade / 100) * 0.6})`;
        targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        targetCtx.restore();
      }
    }

    // 3. Readability Scrims
    const scrimRGB = slide.scrimTone === 'light' ? '245,250,255' : '22,45,66';
    if (slide.scrimTop > 0) {
      const gTop = targetCtx.createLinearGradient(0, 0, 0, CANVAS_H * 0.38);
      gTop.addColorStop(0, `rgba(${scrimRGB},${(slide.scrimTop / 100) * 0.88})`);
      gTop.addColorStop(1, `rgba(${scrimRGB},0)`);
      targetCtx.fillStyle = gTop;
      targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.38);
    }
    if (slide.scrimBot > 0) {
      const gBot = targetCtx.createLinearGradient(0, CANVAS_H * 0.62, 0, CANVAS_H);
      gBot.addColorStop(0, `rgba(${scrimRGB},0)`);
      gBot.addColorStop(1, `rgba(${scrimRGB},${(slide.scrimBot / 100) * 0.88})`);
      targetCtx.fillStyle = gBot;
      targetCtx.fillRect(0, CANVAS_H * 0.62, CANVAS_W, CANVAS_H * 0.38);
    }

    // 4. Optional Film Grain
    if (slide.grain > 0) {
      targetCtx.save();
      targetCtx.globalAlpha = slide.grain / 160;
      const pat = targetCtx.createPattern(getGrainCanvas(), 'repeat');
      if (pat) {
        targetCtx.fillStyle = pat;
        targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      targetCtx.restore();
    }
  }

  function measureLineWidth(targetCtx, text, letterSpacing) {
    if (!letterSpacing) return targetCtx.measureText(text).width;
    const clusters = splitGraphemes(text);
    if (clusters.length === 0) return 0;
    let total = 0;
    for (let i = 0; i < clusters.length; i++) {
      total += targetCtx.measureText(clusters[i]).width;
      if (i < clusters.length - 1) total += letterSpacing;
    }
    return total;
  }

  function drawTextLine(targetCtx, text, x, y, align, letterSpacing, mode) {
    if (!letterSpacing) {
      if (mode === 'stroke') targetCtx.strokeText(text, x, y);
      else targetCtx.fillText(text, x, y);
      return;
    }
    const clusters = splitGraphemes(text);
    const totalW = measureLineWidth(targetCtx, text, letterSpacing);
    let curX = x;
    if (align === 'center') curX = x - totalW / 2;
    else if (align === 'right') curX = x - totalW;

    targetCtx.save();
    targetCtx.textAlign = 'left';
    for (let i = 0; i < clusters.length; i++) {
      const ch = clusters[i];
      if (mode === 'stroke') targetCtx.strokeText(ch, curX, y);
      else targetCtx.fillText(ch, curX, y);
      curX += targetCtx.measureText(ch).width + letterSpacing;
    }
    targetCtx.restore();
  }

  function drawRoundRectPath(targetCtx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    targetCtx.beginPath();
    targetCtx.moveTo(x + rr, y);
    targetCtx.lineTo(x + w - rr, y);
    targetCtx.quadraticCurveTo(x + w, y, x + w, y + rr);
    targetCtx.lineTo(x + w, y + h - rr);
    targetCtx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    targetCtx.lineTo(x + rr, y + h);
    targetCtx.quadraticCurveTo(x, y + h, x, y + h - rr);
    targetCtx.lineTo(x, y + rr);
    targetCtx.quadraticCurveTo(x, y, x + rr, y);
    targetCtx.closePath();
  }

  function drawTextLayer(targetCtx, layer) {
    const lines = (layer.text || '').split('\n');
    const fontSize = layer.fontSize || 40;
    const lineH = fontSize * (layer.lineHeight || 1.35);
    const fontStyle = layer.fontStyle === 'italic' ? 'italic ' : '';
    const fontWeight = layer.fontWeight || '700';
    const fontStr = `${fontStyle}${fontWeight} ${fontSize}px "${layer.fontFamily || 'LINESeedTH'}", "LINESeedTH", "Prompt", sans-serif`;

    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    targetCtx.globalAlpha = layer.opacity ?? 1;
    targetCtx.font = fontStr;
    targetCtx.textBaseline = 'middle';
    targetCtx.textAlign = layer.align || 'center';

    const widths = lines.map((ln) => measureLineWidth(targetCtx, ln, layer.letterSpacing || 0));
    const maxW = Math.max(40, ...widths);
    const totalH = Math.max(fontSize, lines.length * lineH);

    let padX = 12;
    let padY = 8;
    if (layer.bgStyle === 'brand-tag') {
      padX = layer.bgPadX ?? 14;
      padY = layer.bgPadY ?? 6;
    } else if (layer.bgStyle === 'cloud-card') {
      padX = layer.bgPadX ?? 28;
      padY = layer.bgPadY ?? 24;
    } else if (layer.bgStyle && layer.bgStyle !== 'none') {
      padX = layer.bgPadX ?? 24;
      padY = layer.bgPadY ?? 12;
    }

    const boxW = maxW + padX * 2;
    const boxH = totalH + padY * 2;

    let boxX = -boxW / 2;
    if (layer.align === 'left') boxX = -padX;
    else if (layer.align === 'right') boxX = -maxW - padX;
    const boxY = -boxH / 2;

    layer._bounds = { x: boxX, y: boxY, w: boxW, h: boxH, cx: boxX + boxW / 2, cy: boxY + boxH / 2 };

    // Text Card / Tag Background Styles
    if (layer.bgStyle && layer.bgStyle !== 'none') {
      const bgOp = layer.bgOpacity ?? 0.92;
      if (layer.bgStyle === 'highlighter') {
        targetCtx.save();
        targetCtx.fillStyle = hexToRgba(layer.bgColor || '#BCE3FA', bgOp);
        lines.forEach((ln, i) => {
          const lw = Math.max(30, widths[i]) + padX * 1.3;
          const cy = -totalH / 2 + lineH * i + lineH / 2;
          let hx = -lw / 2;
          if (layer.align === 'left') hx = -padX * 0.6;
          else if (layer.align === 'right') hx = -widths[i] - padX * 0.6;
          targetCtx.save();
          targetCtx.translate(hx + lw / 2, cy + fontSize * 0.06);
          targetCtx.rotate(-0.014);
          drawRoundRectPath(targetCtx, -lw / 2, -fontSize * 0.56, lw, fontSize * 1.1, Math.min(12, layer.bgRadius ?? 8));
          targetCtx.fill();
          targetCtx.restore();
        });
        targetCtx.restore();
      } else {
        targetCtx.save();
        let radius = layer.bgRadius ?? 16;
        if (layer.bgStyle === 'pill') radius = 999;
        else if (layer.bgStyle === 'brand-tag') radius = Math.min(6, layer.bgRadius ?? 4);
        else if (layer.bgStyle === 'cloud-card') radius = Math.max(28, layer.bgRadius ?? 40);

        drawRoundRectPath(targetCtx, boxX, boxY, boxW, boxH, radius);

        if (layer.bgStyle === 'outline') {
          targetCtx.strokeStyle = hexToRgba(layer.bgColor || '#4E97CA', bgOp);
          targetCtx.lineWidth = 3;
          targetCtx.stroke();
        } else {
          if (layer.bgStyle === 'cloud-card') {
            // Iconic soft diffused cloud drop shadow like slides 2-6
            targetCtx.shadowColor = 'rgba(26, 48, 70, 0.16)';
            targetCtx.shadowBlur = 32;
            targetCtx.shadowOffsetX = 0;
            targetCtx.shadowOffsetY = 10;
          } else if (layer.bgStyle === 'glass') {
            targetCtx.shadowColor = 'rgba(24, 54, 79, 0.12)';
            targetCtx.shadowBlur = 22;
            targetCtx.shadowOffsetY = 8;
          } else if (layer.bgStyle === 'brand-tag') {
            targetCtx.shadowColor = 'rgba(24, 54, 79, 0.10)';
            targetCtx.shadowBlur = 10;
            targetCtx.shadowOffsetY = 3;
          }
          targetCtx.fillStyle = hexToRgba(layer.bgColor || '#FFFFFF', bgOp);
          targetCtx.fill();
          if (layer.bgStyle === 'glass') {
            targetCtx.shadowBlur = 0;
            targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            targetCtx.lineWidth = 2;
            targetCtx.stroke();
          }
        }
        targetCtx.restore();
      }
    }

    if (layer.shadowBlur > 0) {
      targetCtx.shadowColor = layer.shadowColor || 'rgba(22, 42, 60, 0.35)';
      targetCtx.shadowBlur = layer.shadowBlur;
      targetCtx.shadowOffsetX = 0;
      targetCtx.shadowOffsetY = layer.shadowOffsetY ?? 3;
    }

    const startY = -totalH / 2 + lineH / 2;
    lines.forEach((ln, i) => {
      const ly = startY + i * lineH;
      if (layer.strokeWidth > 0) {
        targetCtx.save();
        targetCtx.lineJoin = 'round';
        targetCtx.lineCap = 'round';
        targetCtx.lineWidth = layer.strokeWidth * 2.2;
        targetCtx.strokeStyle = layer.strokeColor || '#162736';
        drawTextLine(targetCtx, ln, 0, ly, layer.align || 'center', layer.letterSpacing || 0, 'stroke');
        targetCtx.restore();
      }
      targetCtx.fillStyle = layer.color || '#182430';
      drawTextLine(targetCtx, ln, 0, ly, layer.align || 'center', layer.letterSpacing || 0, 'fill');
    });

    targetCtx.restore();
  }

  function drawShapeLayer(targetCtx, layer) {
    const w = layer.w || 200;
    const h = layer.h || 140;
    layer._bounds = { x: -w / 2, y: -h / 2, w, h, cx: 0, cy: 0 };

    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    targetCtx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
    targetCtx.globalAlpha = layer.opacity ?? 1;
    Shapes.renderShapeToCanvas(targetCtx, layer.shapeId, w, h, layer);
    targetCtx.restore();
  }

  function drawImageLayer(targetCtx, layer) {
    const w = layer.w || 400;
    const h = layer.h || 400;
    layer._bounds = { x: -w / 2, y: -h / 2, w, h, cx: 0, cy: 0 };
    const img = getCachedImage(layer.src);
    if (!img) return;

    const r = layer.borderRadius || 0;
    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    targetCtx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
    targetCtx.globalAlpha = layer.opacity ?? 1;

    // Optional soft drop shadow under overlay card
    if (layer.shadowBlur > 0) {
      targetCtx.save();
      targetCtx.shadowColor = 'rgba(20, 42, 64, 0.24)';
      targetCtx.shadowBlur = layer.shadowBlur;
      targetCtx.shadowOffsetY = Math.round(layer.shadowBlur * 0.28);
      targetCtx.fillStyle = '#FFFFFF';
      drawRoundRectPath(targetCtx, -w / 2, -h / 2, w, h, r);
      targetCtx.fill();
      targetCtx.restore();
    }

    // Clipped rounded image
    targetCtx.save();
    drawRoundRectPath(targetCtx, -w / 2, -h / 2, w, h, r);
    targetCtx.clip();
    targetCtx.drawImage(img, -w / 2, -h / 2, w, h);
    targetCtx.restore();

    // Optional clean white frame border
    if (layer.frameBorder) {
      drawRoundRectPath(targetCtx, -w / 2, -h / 2, w, h, r);
      targetCtx.strokeStyle = '#FFFFFF';
      targetCtx.lineWidth = 10;
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  function drawSmoothStrokePath(targetCtx, pts, scaleX, scaleY) {
    if (!pts || pts.length < 2) return;
    targetCtx.beginPath();
    targetCtx.moveTo(pts[0].x * scaleX, pts[0].y * scaleY);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = ((pts[i].x + pts[i + 1].x) / 2) * scaleX;
      const my = ((pts[i].y + pts[i + 1].y) / 2) * scaleY;
      targetCtx.quadraticCurveTo(pts[i].x * scaleX, pts[i].y * scaleY, mx, my);
    }
    const last = pts[pts.length - 1];
    targetCtx.lineTo(last.x * scaleX, last.y * scaleY);
  }

  function drawFreehandLayer(targetCtx, layer) {
    const w = Math.max(24, layer.w || 100);
    const h = Math.max(24, layer.h || 100);
    layer._bounds = { x: -w / 2, y: -h / 2, w, h, cx: 0, cy: 0 };

    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    targetCtx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
    targetCtx.globalAlpha = layer.opacity ?? 1;
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    const sw = layer.strokeWidth || 4;
    const applyDash = () => {
      if (layer.lineStyle === 'dashed') targetCtx.setLineDash([sw * 3.2, sw * 2.4]);
      else if (layer.lineStyle === 'dotted') targetCtx.setLineDash([sw * 0.4, sw * 2.4]);
      else targetCtx.setLineDash([]);
    };

    if (layer.haloWidth > 0) {
      targetCtx.save();
      targetCtx.strokeStyle = layer.haloColor || '#FFFFFF';
      targetCtx.lineWidth = sw + layer.haloWidth * 2;
      applyDash();
      drawSmoothStrokePath(targetCtx, layer.points, w, h);
      targetCtx.stroke();
      targetCtx.restore();
    }

    targetCtx.strokeStyle = layer.strokeColor || '#4E97CA';
    targetCtx.lineWidth = sw;
    applyDash();
    drawSmoothStrokePath(targetCtx, layer.points, w, h);
    targetCtx.stroke();

    if (layer.sketchDouble) {
      targetCtx.globalAlpha *= 0.4;
      targetCtx.lineWidth = Math.max(1.2, sw * 0.58);
      targetCtx.translate(sw * 0.7, -sw * 0.55);
      drawSmoothStrokePath(targetCtx, layer.points, w, h);
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  function renderSlideToContext(targetCtx, slide, isExport) {
    targetCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawBackdropAndPhoto(targetCtx, slide);

    for (const layer of slide.layers) {
      if (layer.visible === false) continue;
      if (layer.type === 'text') drawTextLayer(targetCtx, layer);
      else if (layer.type === 'shape') drawShapeLayer(targetCtx, layer);
      else if (layer.type === 'image') drawImageLayer(targetCtx, layer);
      else if (layer.type === 'freehand') drawFreehandLayer(targetCtx, layer);
    }

    if (isExport) return;

    // Live Freehand Pen Preview
    if (interact.action === 'draw' && interact.drawPoints.length > 1) {
      targetCtx.save();
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.strokeStyle = state.penColor;
      targetCtx.lineWidth = state.penWidth;
      drawSmoothStrokePath(targetCtx, interact.drawPoints, 1, 1);
      targetCtx.stroke();
      targetCtx.restore();
    }

    // IG 1:1 Profile Crop Guides
    if (state.showGuides) {
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(46, 120, 176, 0.45)';
      targetCtx.lineWidth = 1.6;
      targetCtx.setLineDash([10, 10]);
      targetCtx.beginPath();
      targetCtx.moveTo(0, 135); targetCtx.lineTo(CANVAS_W, 135);
      targetCtx.moveTo(0, 1215); targetCtx.lineTo(CANVAS_W, 1215);
      targetCtx.stroke();

      targetCtx.setLineDash([]);
      targetCtx.fillStyle = 'rgba(46, 120, 176, 0.85)';
      targetCtx.font = '700 15px "Montserrat", sans-serif';
      targetCtx.fillText('IG 1:1 GRID CROP', 18, 125);
      targetCtx.restore();
    }

    // Smart Snap Lines
    if (interact.snapX !== null || interact.snapY !== null) {
      targetCtx.save();
      targetCtx.strokeStyle = '#3693D6';
      targetCtx.lineWidth = 2;
      targetCtx.setLineDash([8, 6]);
      if (interact.snapX !== null) {
        targetCtx.beginPath();
        targetCtx.moveTo(interact.snapX, 0);
        targetCtx.lineTo(interact.snapX, CANVAS_H);
        targetCtx.stroke();
      }
      if (interact.snapY !== null) {
        targetCtx.beginPath();
        targetCtx.moveTo(0, interact.snapY);
        targetCtx.lineTo(CANVAS_W, interact.snapY);
        targetCtx.stroke();
      }
      targetCtx.restore();
    }

    // Selection Overlay
    const sel = getSelectedLayer();
    if (sel && sel.visible !== false && sel._bounds && state.mode === 'select') {
      drawSelectionOverlay(targetCtx, sel);
    }
  }

  function drawSelectionOverlay(targetCtx, layer) {
    const b = layer._bounds;
    const pad = 10;
    const rx = b.x - pad;
    const ry = b.y - pad;
    const rw = b.w + pad * 2;
    const rh = b.h + pad * 2;

    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate(((layer.rotation || 0) * Math.PI) / 180);

    targetCtx.strokeStyle = '#2E78B0';
    targetCtx.lineWidth = 2.5;
    targetCtx.setLineDash([8, 6]);
    targetCtx.strokeRect(rx, ry, rw, rh);
    targetCtx.setLineDash([]);

    if (!layer.locked) {
      const rotY = ry - 36;
      targetCtx.beginPath();
      targetCtx.moveTo(rx + rw / 2, ry);
      targetCtx.lineTo(rx + rw / 2, rotY);
      targetCtx.stroke();

      targetCtx.fillStyle = '#4E97CA';
      targetCtx.strokeStyle = '#FFFFFF';
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      targetCtx.arc(rx + rw / 2, rotY, 10, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.stroke();

      const corners = [
        [rx, ry],
        [rx + rw, ry],
        [rx, ry + rh],
        [rx + rw, ry + rh]
      ];
      corners.forEach(([cx, cy]) => {
        targetCtx.fillStyle = '#FFFFFF';
        targetCtx.strokeStyle = '#2E78B0';
        targetCtx.lineWidth = 2.5;
        targetCtx.beginPath();
        targetCtx.rect(cx - 8, cy - 8, 16, 16);
        targetCtx.fill();
        targetCtx.stroke();
      });
    }

    targetCtx.restore();
  }

  function render() {
    const slide = currentSlide();
    if (!slide) return;
    renderSlideToContext(ctx, slide, false);
  }

  // ==================== HIT TESTING ====================
  function toLocalPoint(px, py, layer) {
    const dx = px - layer.x;
    const dy = py - layer.y;
    const rad = -((layer.rotation || 0) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return { x: dx * cos - dy * sin, y: dx * sin + dy * cos };
  }

  function hitTestSelectedHandles(px, py, layer) {
    if (!layer || layer.locked || !layer._bounds) return null;
    const lp = toLocalPoint(px, py, layer);
    const b = layer._bounds;
    const pad = 10;
    const rx = b.x - pad, ry = b.y - pad, rw = b.w + pad * 2, rh = b.h + pad * 2;
    const hitR = 22;

    if (Math.hypot(lp.x - (rx + rw / 2), lp.y - (ry - 36)) <= hitR) {
      return { type: 'rotate' };
    }
    const corners = [
      { id: 'tl', x: rx, y: ry },
      { id: 'tr', x: rx + rw, y: ry },
      { id: 'bl', x: rx, y: ry + rh },
      { id: 'br', x: rx + rw, y: ry + rh }
    ];
    for (const c of corners) {
      if (Math.hypot(lp.x - c.x, lp.y - c.y) <= hitR) {
        return { type: 'resize', handle: c.id };
      }
    }
    return null;
  }

  function hitTestLayerAt(px, py) {
    const slide = currentSlide();
    if (!slide) return null;
    for (let i = slide.layers.length - 1; i >= 0; i--) {
      const layer = slide.layers[i];
      if (layer.visible === false || !layer._bounds) continue;
      const lp = toLocalPoint(px, py, layer);
      const b = layer._bounds;
      const pad = 14;
      if (lp.x >= b.x - pad && lp.x <= b.x + b.w + pad && lp.y >= b.y - pad && lp.y <= b.y + b.h + pad) {
        return layer;
      }
    }
    return null;
  }

  // ==================== POINTER INTERACTION ====================
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const pt = clientToCanvas(e.clientX, e.clientY);

    if (state.mode === 'draw') {
      interact.action = 'draw';
      interact.drawPoints = [pt];
      render();
      return;
    }

    const sel = getSelectedLayer();
    if (sel && sel.visible !== false) {
      const h = hitTestSelectedHandles(pt.x, pt.y, sel);
      if (h) {
        interact.action = h.type;
        interact.handle = h.handle || null;
        interact.startX = pt.x;
        interact.startY = pt.y;
        interact.origLayer = JSON.parse(JSON.stringify(sel));
        return;
      }
    }

    const hit = hitTestLayerAt(pt.x, pt.y);
    if (hit) {
      selectLayer(hit.id);
      if (!hit.locked) {
        interact.action = 'move';
        interact.startX = pt.x;
        interact.startY = pt.y;
        interact.origLayer = JSON.parse(JSON.stringify(hit));
      }
    } else {
      selectLayer(null);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = clientToCanvas(e.clientX, e.clientY);

    if (interact.action === 'draw') {
      const prev = interact.drawPoints[interact.drawPoints.length - 1];
      if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 4) {
        interact.drawPoints.push(pt);
        render();
      }
      return;
    }

    const sel = getSelectedLayer();
    if (!interact.action || !sel || !interact.origLayer) {
      if (state.mode === 'draw') canvas.style.cursor = 'crosshair';
      else if (sel && hitTestSelectedHandles(pt.x, pt.y, sel)) canvas.style.cursor = 'grab';
      else if (hitTestLayerAt(pt.x, pt.y)) canvas.style.cursor = 'move';
      else canvas.style.cursor = 'default';
      return;
    }

    if (interact.action === 'move') {
      let nx = interact.origLayer.x + (pt.x - interact.startX);
      let ny = interact.origLayer.y + (pt.y - interact.startY);
      interact.snapX = null;
      interact.snapY = null;

      if (!e.altKey) {
        const snapThresh = 12;
        if (Math.abs(nx - CANVAS_W / 2) < snapThresh) { nx = CANVAS_W / 2; interact.snapX = CANVAS_W / 2; }
        if (Math.abs(ny - CANVAS_H / 2) < snapThresh) { ny = CANVAS_H / 2; interact.snapY = CANVAS_H / 2; }
        else if (Math.abs(ny - 135) < snapThresh) { ny = 135; interact.snapY = 135; }
        else if (Math.abs(ny - 1215) < snapThresh) { ny = 1215; interact.snapY = 1215; }
      }

      sel.x = Math.round(nx);
      sel.y = Math.round(ny);
      render();
      $('statusLeft').textContent = `${sel.name} · X: ${sel.x}, Y: ${sel.y}`;
    } else if (interact.action === 'rotate') {
      const ang = Math.atan2(pt.y - sel.y, pt.x - sel.x) * (180 / Math.PI) + 90;
      let deg = Math.round(ang);
      if (e.shiftKey) deg = Math.round(deg / 15) * 15;
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      sel.rotation = deg;
      syncInspector();
      render();
    } else if (interact.action === 'resize') {
      const startDist = Math.max(12, Math.hypot(interact.startX - sel.x, interact.startY - sel.y));
      const curDist = Math.max(12, Math.hypot(pt.x - sel.x, pt.y - sel.y));
      const ratio = curDist / startDist;

      if (sel.type === 'text') {
        sel.fontSize = Math.max(16, Math.min(180, Math.round((interact.origLayer.fontSize || 40) * ratio)));
      } else {
        sel.w = Math.max(36, Math.min(1080, Math.round((interact.origLayer.w || 200) * ratio)));
        sel.h = Math.max(24, Math.min(1350, Math.round((interact.origLayer.h || 140) * ratio)));
      }
      syncInspector();
      render();
    }
  });

  canvas.addEventListener('pointerup', () => {
    if (interact.action === 'draw') {
      finalizeFreehandStroke();
    } else if (interact.action) {
      interact.snapX = null;
      interact.snapY = null;
      pushHistory();
      render();
    }
    interact.action = null;
    interact.handle = null;
    interact.origLayer = null;
  });

  canvas.addEventListener('dblclick', (e) => {
    if (state.mode !== 'select') return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    const hit = hitTestLayerAt(pt.x, pt.y);
    if (hit && hit.type === 'text') {
      selectLayer(hit.id);
      openTextModal(hit);
    }
  });

  function finalizeFreehandStroke() {
    const pts = interact.drawPoints;
    interact.drawPoints = [];
    if (pts.length < 3) {
      render();
      return;
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    });
    const w = Math.max(24, maxX - minX);
    const h = Math.max(24, maxY - minY);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const normPts = pts.map((p) => ({ x: (p.x - cx) / w, y: (p.y - cy) / h }));

    const layer = {
      id: uid('pen'),
      type: 'freehand',
      name: 'ลายเส้นวาดเอง',
      x: Math.round(cx),
      y: Math.round(cy),
      w: Math.round(w),
      h: Math.round(h),
      rotation: 0,
      flipX: false,
      flipY: false,
      points: normPts,
      strokeColor: state.penColor,
      strokeWidth: state.penWidth,
      lineStyle: 'solid',
      haloColor: '#FFFFFF',
      haloWidth: 0,
      sketchDouble: false,
      opacity: 1,
      visible: true,
      locked: false
    };
    currentSlide().layers.push(layer);
    state.selectedId = layer.id;
    pushHistory();
    renderLayersPanel();
    syncInspector();
    render();
  }

  // ==================== SLIDE CAROUSEL MANAGEMENT ====================
  function renderSlideBar() {
    const container = $('slidePills');
    container.innerHTML = '';
    state.slides.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.className = 'slide-pill' + (idx === state.activeSlideIndex ? ' active' : '');
      btn.textContent = `${idx + 1}. ${s.name.replace(/^สไลด์ \d+$/, `สไลด์ ${idx + 1}`)}`;
      btn.addEventListener('click', () => switchSlide(idx));
      container.appendChild(btn);
    });
    $('btnDelSlide').disabled = state.slides.length <= 1;
  }

  function switchSlide(index) {
    if (index < 0 || index >= state.slides.length) return;
    state.activeSlideIndex = index;
    state.selectedId = null;
    resetHistoryForSlide();
    renderSlideBar();
    renderPresetsList();
    syncPhotoAndBgUI();
    renderLayersPanel();
    syncInspector();
    render();
  }

  function addNewSlide() {
    if (state.slides.length >= 10) {
      showToast('สร้างได้สูงสุด 10 สไลด์ต่อโพสต์');
      return;
    }
    const nextNum = state.slides.length + 1;
    // Smart preset progression: Cover -> Duo Review -> Multi Review -> Outro
    const order = ['cover-fav-2026', 'review-duo-cards', 'review-multi-desk', 'review-duo-cards', 'outro-follow-cta'];
    const presetId = order[Math.min(state.slides.length, order.length - 1)];
    state.slides.push(createSlideFromPreset(presetId, nextNum));
    switchSlide(state.slides.length - 1);
    showToast(`เพิ่มสไลด์ที่ ${nextNum} แล้ว`);
  }

  function duplicateCurrentSlide() {
    if (state.slides.length >= 10) {
      showToast('สร้างได้สูงสุด 10 สไลด์ต่อโพสต์');
      return;
    }
    const cur = currentSlide();
    const copy = {
      id: uid('slide'),
      name: `สไลด์ ${state.slides.length + 1}`,
      activePresetId: cur.activePresetId,
      backdropId: cur.backdropId,
      photo: { ...cur.photo },
      scrimTop: cur.scrimTop,
      scrimBot: cur.scrimBot,
      scrimTone: cur.scrimTone,
      grain: cur.grain,
      layers: JSON.parse(JSON.stringify(cur.layers)).map((l) => {
        delete l._bounds;
        l.id = uid(l.type === 'text' ? 'txt' : l.type === 'image' ? 'img' : 'shp');
        return l;
      })
    };
    state.slides.splice(state.activeSlideIndex + 1, 0, copy);
    switchSlide(state.activeSlideIndex + 1);
    showToast('คัดลอกสไลด์เรียบร้อย');
  }

  function deleteCurrentSlide() {
    if (state.slides.length <= 1) return;
    state.slides.splice(state.activeSlideIndex, 1);
    const nextIdx = Math.min(state.activeSlideIndex, state.slides.length - 1);
    switchSlide(nextIdx);
    showToast('ลบสไลด์แล้ว');
  }

  // ==================== LAYER MANAGEMENT ====================
  function selectLayer(id) {
    state.selectedId = id;
    renderLayersPanel();
    syncInspector();
    render();
  }

  function addShapeLayer(shapeId) {
    const def = Shapes.MAP[shapeId];
    if (!def) return;
    const pal = state.activePalette || PALETTES[0];
    const layer = makeShape({
      shapeId,
      name: def.name,
      x: CANVAS_W / 2 + Math.round((Math.random() - 0.5) * 60),
      y: CANVAS_H / 2 + Math.round((Math.random() - 0.5) * 60),
      strokeColor: def.defaultColor || pal.primary,
      haloColor: pal.halo,
      haloWidth: 0
    });
    currentSlide().layers.push(layer);
    setMode('select');
    selectLayer(layer.id);
    pushHistory();
    showToast(`เพิ่ม "${def.name}" แล้ว`);
  }

  function addTextPreset(kind) {
    const font = $('globalFontSelect').value || 'Prompt';
    let layer;
    if (kind === 'cloud') {
      layer = makeText({
        role: 'body', name: 'การ์ดรีวิวขาวมน',
        text: 'เนื้อบางเบา เกลี่ยง่าย\nซึมไว ไม่เหนอะผิว\nผิวแพ้ง่ายใช้ได้',
        x: 540, y: 675, fontFamily: font, fontSize: 30, fontWeight: '500', lineHeight: 1.4,
        color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 28, bgPadY: 22, bgRadius: 38
      });
    } else if (kind === 'brand') {
      layer = makeText({
        role: 'tag', name: 'ป้ายชื่อแบรนด์', text: 'Sibling',
        x: 540, y: 1180, fontFamily: 'Plus Jakarta Sans', fontSize: 36, fontWeight: '700',
        color: '#4E97CA', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 16, bgPadY: 8, bgRadius: 4
      });
    } else if (kind === 'pop') {
      layer = makeText({
        role: 'headline', name: 'หัวข้อป๊อปขอบดำ', text: 'สกินแคร์ตัวโปรด',
        x: 540, y: 360, fontFamily: 'Kanit', fontSize: 96, fontWeight: '700',
        color: '#A9DCFC', strokeColor: '#162736', strokeWidth: 5,
        bgStyle: 'box', bgColor: '#FFFFFF', bgOpacity: 0.96, bgPadX: 38, bgPadY: 10, bgRadius: 16
      });
    } else if (kind === 'note') {
      layer = makeText({
        role: 'body', name: 'โน้ตลายมือ', text: 'มีตัวไหนบ้าง ?',
        x: 540, y: 675, rotation: -6, fontFamily: 'Mali', fontSize: 38, fontWeight: '700',
        color: '#FFFFFF', strokeColor: '#162736', strokeWidth: 3.5, shadowBlur: 6
      });
    } else if (kind === 'pill') {
      layer = makeText({
        role: 'tag', name: 'ป้ายแคปซูลฟ้า', text: '★ SIBLING PICK',
        x: 540, y: 500, fontFamily: 'Plus Jakarta Sans', fontSize: 26, fontWeight: '700', letterSpacing: 2,
        color: '#FFFFFF', bgStyle: 'pill', bgColor: '#4E97CA', bgOpacity: 0.96, bgPadX: 28, bgPadY: 11
      });
    } else {
      layer = makeText({
        role: 'body', name: 'ข้อความไฮไลต์', text: 'ตัวนี้ห้ามพลาด ใช้หมดไป 3 ขวด!',
        x: 540, y: 840, fontFamily: font, fontSize: 34, fontWeight: '600',
        color: '#182F44', bgStyle: 'highlighter', bgColor: '#BCE3FA', bgOpacity: 0.92, bgPadX: 20, bgPadY: 8, bgRadius: 10
      });
    }
    currentSlide().layers.push(layer);
    setMode('select');
    selectLayer(layer.id);
    pushHistory();
  }

  function addOverlayImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target.result;
      const img = new Image();
      img.onload = () => {
        overlayImageCache.set(src, img);
        const maxSide = 620;
        const ratio = Math.min(maxSide / img.naturalWidth, maxSide / img.naturalHeight, 1);
        const w = Math.round(img.naturalWidth * ratio);
        const h = Math.round(img.naturalHeight * ratio);
        const layer = makeImage({
          name: file.name.replace(/\.[^.]+$/, '').slice(0, 20) || 'รูปซ้อน',
          src,
          x: CANVAS_W / 2,
          y: CANVAS_H / 2 + 15,
          w,
          h,
          borderRadius: 18,
          shadowBlur: 28
        });
        currentSlide().layers.push(layer);
        setMode('select');
        selectLayer(layer.id);
        pushHistory();
        showToast('แทรกรูปซ้อนเรียบร้อย! ลากปรับขนาดได้เลย');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  }

  function duplicateSelected() {
    const sel = getSelectedLayer();
    if (!sel) return;
    const copy = JSON.parse(JSON.stringify(sel));
    delete copy._bounds;
    copy.id = uid(copy.type === 'text' ? 'txt' : copy.type === 'image' ? 'img' : 'shp');
    copy.x += 28;
    copy.y += 28;
    copy.name = copy.name + ' (สำเนา)';
    currentSlide().layers.push(copy);
    selectLayer(copy.id);
    pushHistory();
    showToast('คัดลอกเลเยอร์แล้ว');
  }

  function deleteLayerById(id) {
    const slide = currentSlide();
    const idx = slide.layers.findIndex((l) => l.id === id);
    if (idx < 0) return;
    slide.layers.splice(idx, 1);
    if (state.selectedId === id) state.selectedId = null;
    pushHistory();
    renderLayersPanel();
    syncInspector();
    render();
  }

  function moveLayerOrder(id, dir) {
    const slide = currentSlide();
    const idx = slide.layers.findIndex((l) => l.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= slide.layers.length) return;
    const [item] = slide.layers.splice(idx, 1);
    slide.layers.splice(target, 0, item);
    pushHistory();
    renderLayersPanel();
    render();
  }

  // ==================== PRESETS & PALETTES ====================
  function applyPreset(presetId) {
    const p = PRESETS.find((x) => x.id === presetId);
    const slide = currentSlide();
    if (!p || !slide) return;
    slide.activePresetId = presetId;
    if (!slide.photo.img && p.backdrop) {
      slide.backdropId = p.backdrop;
    }
    slide.photo.blur = p.bgBlur || 0;
    slide.scrimTop = p.scrimTop ?? 0;
    slide.scrimBot = p.scrimBot ?? 0;
    slide.layers = p.build();
    state.selectedId = slide.layers.length ? slide.layers[slide.layers.length - 1].id : null;
    pushHistory();
    renderPresetsList();
    syncPhotoAndBgUI();
    renderLayersPanel();
    syncInspector();
    render();
    showToast(`โหลดเทมเพลต "${p.name}" แล้ว`);
  }

  function applyColorPalette(pal) {
    state.activePalette = pal;
    const slide = currentSlide();
    slide.layers.forEach((l) => {
      if (l.type === 'shape' || l.type === 'freehand') {
        l.strokeColor = pal.primary;
        if (l.haloWidth > 0) l.haloColor = pal.halo;
      } else if (l.type === 'text') {
        if (l.bgStyle === 'brand-tag') {
          l.color = pal.primary === '#FFFFFF' ? '#4E97CA' : pal.primary;
        } else if (l.bgStyle === 'cloud-card' || l.bgStyle === 'glass') {
          l.color = '#182430';
        } else if (l.bgStyle === 'pill') {
          l.bgColor = pal.primary;
          l.color = pal.primary === '#FFFFFF' ? '#1B354B' : '#FFFFFF';
        } else if (l.bgStyle === 'box') {
          l.color = pal.primary;
        } else if (l.bgStyle === 'highlighter') {
          l.bgColor = pal.accent;
          l.color = '#182430';
        } else {
          l.color = pal.primary;
        }
      }
    });
    state.penColor = pal.primary;
    $('penColor').value = pal.primary;
    pushHistory();
    syncInspector();
    render();
    showToast(`เปลี่ยนโทนสี "${pal.name}" แล้ว`);
  }

  // ==================== FONTS (UPLOAD + SYSTEM + GLOBAL) ====================
  function getAllFontGroups() {
    const groups = {};
    if (state.customFonts.length > 0) {
      groups['ฟอนต์ที่เพิ่มเอง (Custom Fonts)'] = state.customFonts;
    }
    BUILTIN_FONTS.forEach((f) => {
      if (!groups[f.group]) groups[f.group] = [];
      groups[f.group].push(f);
    });
    return groups;
  }

  function populateFontSelects() {
    const groups = getAllFontGroups();
    [$('inpFontFamily'), $('globalFontSelect')].forEach((sel) => {
      const prev = sel.value;
      sel.innerHTML = '';
      Object.keys(groups).forEach((gName) => {
        const og = document.createElement('optgroup');
        og.label = gName;
        groups[gName].forEach((f) => {
          const opt = document.createElement('option');
          opt.value = f.family;
          opt.textContent = f.label;
          opt.style.fontFamily = `"${f.family}", sans-serif`;
          og.appendChild(opt);
        });
        sel.appendChild(og);
      });
      if (prev) sel.value = prev;
    });

    const pills = $('customFontPills');
    pills.innerHTML = '';
    state.customFonts.forEach((f) => {
      const span = document.createElement('span');
      span.className = 'font-pill';
      span.textContent = `✓ ${f.label}`;
      pills.appendChild(span);
    });
  }

  async function handleFontFileUpload(files) {
    let loadedName = null;
    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9ก-๙ _-]/g, '').trim() || 'CustomFont';
        const family = cleanName;
        const face = new FontFace(family, buf);
        await face.load();
        document.fonts.add(face);
        if (!state.customFonts.some((f) => f.family === family)) {
          state.customFonts.unshift({ label: `${cleanName} (อัปโหลด)`, family });
        }
        loadedName = family;
      } catch (err) {
        console.error(err);
        showToast(`โหลดฟอนต์ ${file.name} ไม่สำเร็จ`);
      }
    }
    if (loadedName) {
      populateFontSelects();
      $('globalFontSelect').value = loadedName;
      const sel = getSelectedLayer();
      if (sel && sel.type === 'text') {
        sel.fontFamily = loadedName;
        $('inpFontFamily').value = loadedName;
        pushHistory();
      }
      render();
      showToast(`เพิ่มฟอนต์ "${loadedName}" เรียบร้อย!`);
    }
  }

  function addSystemFontName() {
    const raw = $('systemFontInput').value.trim();
    if (!raw) return;
    if (!state.customFonts.some((f) => f.family === raw)) {
      state.customFonts.unshift({ label: `${raw} (ในเครื่อง)`, family: raw });
    }
    $('systemFontInput').value = '';
    populateFontSelects();
    $('globalFontSelect').value = raw;
    const sel = getSelectedLayer();
    if (sel && sel.type === 'text') {
      sel.fontFamily = raw;
      $('inpFontFamily').value = raw;
      pushHistory();
    }
    render();
    showToast(`เพิ่มฟอนต์ "${raw}" เข้าลิสต์แล้ว`);
  }

  function applyGlobalFont(targetRole) {
    const family = $('globalFontSelect').value;
    if (!family) return;
    let count = 0;
    currentSlide().layers.forEach((l) => {
      if (l.type !== 'text') return;
      if (targetRole === 'all' || l.role === targetRole || (targetRole === 'body' && l.role !== 'headline')) {
        l.fontFamily = family;
        count++;
      }
    });
    if (count > 0) {
      pushHistory();
      syncInspector();
      render();
      showToast(`เปลี่ยนฟอนต์เป็น "${family}" แล้ว (${count} จุด)`);
    } else {
      showToast('ยังไม่มีข้อความในหมวดนี้');
    }
  }

  // ==================== PHOTO UPLOAD ====================
  function loadPhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const slide = currentSlide();
        slide.photo.img = img;
        slide.photo.dataUrl = ev.target.result;
        slide.photo.zoom = 100;
        slide.photo.offX = 0;
        slide.photo.offY = 0;
        syncPhotoAndBgUI();
        render();
        if (state.pendingOpenStudioAfterUpload) {
          state.pendingOpenStudioAfterUpload = false;
          showView('studio');
        }
        showToast('ใส่รูปโต๊ะสกินแคร์เรียบร้อย!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==================== UI BUILDERS ====================
  function renderPresetsList() {
    const container = $('presetList');
    const slide = currentSlide();
    container.innerHTML = '';
    PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-card' + (slide && slide.activePresetId === p.id ? ' active' : '');
      btn.innerHTML = `
        <div class="preset-ico">${p.icon}</div>
        <div class="preset-meta">
          <div class="preset-name">${p.name}</div>
          <div class="preset-desc">${p.desc}</div>
        </div>
      `;
      btn.addEventListener('click', () => applyPreset(p.id));
      container.appendChild(btn);
    });
  }

  function renderPaletteGrid() {
    const container = $('paletteGrid');
    container.innerHTML = '';
    PALETTES.forEach((pal) => {
      const btn = document.createElement('button');
      btn.className = 'palette-btn';
      btn.innerHTML = `
        <span class="palette-dots">
          <span class="palette-dot" style="background:${pal.primary}"></span>
          <span class="palette-dot" style="background:${pal.accent}"></span>
        </span>
        <span style="overflow:hidden;text-overflow:ellipsis">${pal.name}</span>
      `;
      btn.addEventListener('click', () => applyColorPalette(pal));
      container.appendChild(btn);
    });
  }

  function renderShapeLibrary() {
    const pills = $('shapeCatPills');
    pills.innerHTML = '';
    Shapes.CATEGORIES.forEach((cat) => {
      const b = document.createElement('button');
      b.className = 'cat-pill' + (state.activeShapeCat === cat.id ? ' active' : '');
      b.textContent = cat.label;
      b.addEventListener('click', () => {
        state.activeShapeCat = cat.id;
        renderShapeLibrary();
      });
      pills.appendChild(b);
    });

    const grid = $('shapeGrid');
    grid.innerHTML = '';
    const items = state.activeShapeCat === 'all'
      ? Shapes.LIST
      : Shapes.LIST.filter((s) => s.category === state.activeShapeCat);

    items.forEach((s) => {
      const tile = document.createElement('button');
      tile.className = 'shape-tile';
      tile.title = `คลิกเพื่อวาง: ${s.name}`;
      const thumb = Shapes.renderShapeThumbnail(s.id, 54, '#2E78B0');
      const label = document.createElement('span');
      label.textContent = s.name;
      tile.appendChild(thumb);
      tile.appendChild(label);
      tile.addEventListener('click', () => addShapeLayer(s.id));
      grid.appendChild(tile);
    });
  }

  function renderBackdropGrid() {
    const grid = $('backdropGrid');
    const slide = currentSlide();
    grid.innerHTML = '';
    BACKDROPS.forEach((bd) => {
      const btn = document.createElement('button');
      btn.className = 'backdrop-btn' + (slide && slide.backdropId === bd.id ? ' active' : '');
      btn.innerHTML = `
        <span class="backdrop-swatch" style="background:linear-gradient(135deg,${bd.bg1},${bd.bg2})"></span>
        <span>${bd.name}</span>
      `;
      btn.addEventListener('click', () => {
        currentSlide().backdropId = bd.id;
        pushHistory();
        renderBackdropGrid();
        render();
      });
      grid.appendChild(btn);
    });
  }

  function renderSwatches(containerId, onPick) {
    const c = $(containerId);
    c.innerHTML = '';
    QUICK_SWATCHES.forEach((hex) => {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.background = hex;
      b.title = hex;
      b.addEventListener('click', () => onPick(hex));
      c.appendChild(b);
    });
  }

  function renderLayersPanel() {
    const slide = currentSlide();
    const list = $('layerList');
    $('layerCount').textContent = slide ? slide.layers.length : 0;
    list.innerHTML = '';
    if (!slide) return;

    for (let i = slide.layers.length - 1; i >= 0; i--) {
      const l = slide.layers[i];
      const row = document.createElement('div');
      row.className = 'layer-item' + (l.id === state.selectedId ? ' selected' : '') + (l.visible === false ? ' hidden-layer' : '');
      const icon = l.type === 'text' ? 'Aa' : l.type === 'image' ? '🖼️' : l.type === 'freehand' ? '✏️' : '〰️';
      row.innerHTML = `
        <span class="layer-badge">${icon}</span>
        <span class="layer-name">${l.name || 'เลเยอร์'}</span>
        <div class="layer-actions">
          <button class="ico-btn act-up" title="เลื่อนขึ้น">▲</button>
          <button class="ico-btn act-down" title="เลื่อนลง">▼</button>
          <button class="ico-btn act-vis" title="ซ่อน/แสดง">${l.visible === false ? '🙈' : '👁️'}</button>
          <button class="ico-btn act-lock" title="ล็อก">${l.locked ? '🔒' : '🔓'}</button>
        </div>
      `;
      row.addEventListener('click', (e) => {
        if (e.target.closest('.ico-btn')) return;
        selectLayer(l.id);
      });
      row.querySelector('.act-up').addEventListener('click', () => moveLayerOrder(l.id, 1));
      row.querySelector('.act-down').addEventListener('click', () => moveLayerOrder(l.id, -1));
      row.querySelector('.act-vis').addEventListener('click', () => {
        l.visible = l.visible === false ? true : false;
        pushHistory();
        renderLayersPanel();
        render();
      });
      row.querySelector('.act-lock').addEventListener('click', () => {
        l.locked = !l.locked;
        pushHistory();
        renderLayersPanel();
        render();
      });
      list.appendChild(row);
    }
  }

  function syncInspector() {
    const sel = getSelectedLayer();
    const emptyEl = $('emptyInspector');
    const txtEl = $('textInspector');
    const shpEl = $('shapeInspector');
    const imgEl = $('imageInspector');
    const quickEl = $('inspectorQuickActions');

    if (!sel) {
      $('inspectorTitle').textContent = 'ปรับแต่งองค์ประกอบ';
      emptyEl.style.display = 'block';
      txtEl.style.display = 'none';
      shpEl.style.display = 'none';
      imgEl.style.display = 'none';
      quickEl.style.display = 'none';
      return;
    }

    quickEl.style.display = 'flex';
    emptyEl.style.display = 'none';

    if (sel.type === 'text') {
      $('inspectorTitle').textContent = 'ปรับแต่งข้อความ & ฟอนต์';
      txtEl.style.display = 'flex';
      shpEl.style.display = 'none';
      imgEl.style.display = 'none';

      $('inpTextContent').value = sel.text || '';
      const fontSel = $('inpFontFamily');
      if (!Array.from(fontSel.options).some((o) => o.value === sel.fontFamily)) {
        state.customFonts.unshift({ label: sel.fontFamily, family: sel.fontFamily });
        populateFontSelects();
      }
      fontSel.value = sel.fontFamily || 'LINESeedTH';
      $('inpFontSize').value = sel.fontSize || 40;
      $('inpFontSizeVal').textContent = sel.fontSize || 40;
      $('inpFontWeight').value = String(sel.fontWeight || '700');
      $('inpTextRole').value = sel.role || 'body';
      $('btnToggleItalic').classList.toggle('active', sel.fontStyle === 'italic');
      document.querySelectorAll('[data-align]').forEach((b) => {
        b.classList.toggle('active', b.dataset.align === (sel.align || 'center'));
      });
      $('inpLetterSp').value = sel.letterSpacing || 0;
      $('inpLetterSpVal').textContent = sel.letterSpacing || 0;
      $('inpLineH').value = sel.lineHeight || 1.35;
      $('inpLineHVal').textContent = Number(sel.lineHeight || 1.35).toFixed(2);
      $('inpTextColor').value = sel.color || '#182430';
      $('inpTextBgStyle').value = sel.bgStyle || 'none';
      $('inpTextBgColor').value = sel.bgColor || '#FFFFFF';
      $('inpTextBgOpacity').value = Math.round((sel.bgOpacity ?? 0.92) * 100);
      $('inpTextStrokeColor').value = sel.strokeColor || '#162736';
      $('inpTextStrokeW').value = sel.strokeWidth || 0;
      $('inpTextStrokeVal').textContent = sel.strokeWidth || 0;
      $('inpTextShadow').value = sel.shadowBlur || 0;
      $('inpTextShadowVal').textContent = sel.shadowBlur || 0;
      $('inpTextRot').value = sel.rotation || 0;
      $('inpTextRotVal').textContent = `${sel.rotation || 0}°`;
      $('inpTextOp').value = Math.round((sel.opacity ?? 1) * 100);
      $('inpTextOpVal').textContent = `${Math.round((sel.opacity ?? 1) * 100)}%`;
    } else if (sel.type === 'image') {
      $('inspectorTitle').textContent = `ปรับแต่งรูปซ้อน: ${sel.name}`;
      txtEl.style.display = 'none';
      shpEl.style.display = 'none';
      imgEl.style.display = 'flex';

      $('inpImgW').value = Math.round(sel.w || 400);
      $('inpImgWVal').textContent = Math.round(sel.w || 400);
      $('inpImgH').value = Math.round(sel.h || 400);
      $('inpImgHVal').textContent = Math.round(sel.h || 400);
      $('inpImgRad').value = sel.borderRadius || 0;
      $('inpImgRadVal').textContent = `${sel.borderRadius || 0}px`;
      $('inpImgShad').value = sel.shadowBlur || 0;
      $('inpImgShadVal').textContent = sel.shadowBlur || 0;
      $('inpImgBorder').checked = Boolean(sel.frameBorder);
      $('inpImgRot').value = sel.rotation || 0;
      $('inpImgRotVal').textContent = `${sel.rotation || 0}°`;
      $('inpImgOp').value = Math.round((sel.opacity ?? 1) * 100);
      $('inpImgOpVal').textContent = `${Math.round((sel.opacity ?? 1) * 100)}%`;
    } else {
      $('inspectorTitle').textContent = sel.type === 'freehand' ? 'ปรับแต่งเส้นวาดมือ' : `ปรับแต่งลายเส้น: ${sel.name}`;
      txtEl.style.display = 'none';
      shpEl.style.display = 'flex';
      imgEl.style.display = 'none';

      $('inpStrokeColor').value = sel.strokeColor || '#4E97CA';
      $('inpStrokeW').value = sel.strokeWidth || 4;
      $('inpStrokeWVal').textContent = `${sel.strokeWidth || 4}px`;
      $('inpLineStyle').value = sel.lineStyle || 'solid';
      $('inpSketchDouble').checked = Boolean(sel.sketchDouble);
      $('inpHaloColor').value = sel.haloColor || '#FFFFFF';
      $('inpHaloW').value = sel.haloWidth || 0;
      $('inpHaloWVal').textContent = `${sel.haloWidth || 0}px`;
      $('inpFillColor').value = sel.fillColor || '#FFFFFF';
      $('inpFillOp').value = Math.round((sel.fillOpacity || 0) * 100);
      $('inpFillOpVal').textContent = `${Math.round((sel.fillOpacity || 0) * 100)}%`;
      $('shapeFillRow').style.display = sel.type === 'freehand' ? 'none' : 'flex';

      $('inpShapeW').value = Math.round(sel.w || 200);
      $('inpShapeWVal').textContent = Math.round(sel.w || 200);
      $('inpShapeH').value = Math.round(sel.h || 140);
      $('inpShapeHVal').textContent = Math.round(sel.h || 140);
      $('inpShapeRot').value = sel.rotation || 0;
      $('inpShapeRotVal').textContent = `${sel.rotation || 0}°`;
      $('inpShapeOp').value = Math.round((sel.opacity ?? 1) * 100);
      $('inpShapeOpVal').textContent = `${Math.round((sel.opacity ?? 1) * 100)}%`;

      const def = sel.type === 'shape' ? Shapes.MAP[sel.shapeId] : null;
      if (def && def.supportsParam) {
        const p = def.supportsParam;
        $('shapeParamRow').style.display = 'flex';
        $('shapeParamLabel').textContent = p.label;
        const inp = $('inpShapeParam');
        inp.min = p.min; inp.max = p.max; inp.step = p.step;
        const val = sel.paramValue ?? p.defaultValue;
        inp.value = val;
        $('shapeParamVal').textContent = `${val}${p.suffix || ''}`;
      } else {
        $('shapeParamRow').style.display = 'none';
      }
    }
  }

  function syncPhotoAndBgUI() {
    const slide = currentSlide();
    if (!slide) return;
    const p = slide.photo;
    const hasPhoto = Boolean(p.img);
    $('photoControls').style.display = hasPhoto ? 'flex' : 'none';
    $('btnRemovePhoto').style.display = hasPhoto ? 'inline-flex' : 'none';
    $('btnFitCover').classList.toggle('active', p.fit === 'cover');
    $('btnFitContain').classList.toggle('active', p.fit === 'contain');
    $('bgBlur').value = p.blur || 0; $('bgBlurVal').textContent = `${p.blur || 0}px`;
    $('bgZoom').value = p.zoom; $('bgZoomVal').textContent = `${p.zoom}%`;
    $('bgOffX').value = p.offX; $('bgOffXVal').textContent = p.offX;
    $('bgOffY').value = p.offY; $('bgOffYVal').textContent = p.offY;
    $('bgBright').value = p.bright; $('bgBrightVal').textContent = `${p.bright}%`;
    $('bgContrast').value = p.contrast; $('bgContrastVal').textContent = `${p.contrast}%`;
    $('bgWarmth').value = p.warmth; $('bgWarmthVal').textContent = p.warmth;
    $('bgSat').value = p.sat; $('bgSatVal').textContent = `${p.sat}%`;
    $('bgFade').value = p.fade; $('bgFadeVal').textContent = `${p.fade}%`;
    $('scrimTop').value = slide.scrimTop; $('scrimTopVal').textContent = `${slide.scrimTop}%`;
    $('scrimBot').value = slide.scrimBot; $('scrimBotVal').textContent = `${slide.scrimBot}%`;
    $('scrimTone').value = slide.scrimTone;
    $('bgGrain').value = slide.grain; $('grainVal').textContent = `${slide.grain}%`;
    renderBackdropGrid();
  }

  function setMode(mode) {
    state.mode = mode;
    $('btnModeSelect').classList.toggle('active', mode === 'select');
    $('btnModeDraw').classList.toggle('active', mode === 'draw');
    $('drawBanner').classList.toggle('show', mode === 'draw');
    $('btnTogglePenCard').textContent = mode === 'draw' ? 'หยุดวาด' : 'เริ่มวาด';
    canvas.style.cursor = mode === 'draw' ? 'crosshair' : 'default';
    render();
  }

  // ==================== HOME PAGE VIEW & LIVE PREVIEWS ====================
  function activateLeftTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
  }

  function showView(viewName, skipHash) {
    state.view = viewName === 'studio' ? 'studio' : 'home';
    document.body.classList.toggle('view-home', state.view === 'home');
    document.body.classList.toggle('view-studio', state.view === 'studio');

    if (!skipHash) {
      const targetHash = state.view === 'studio' ? '#studio' : '#home';
      if (window.location.hash !== targetHash) {
        try {
          window.history.pushState(null, '', targetHash);
        } catch (_) {
          window.location.hash = targetHash;
        }
      }
    }

    if (state.view === 'studio') {
      requestAnimationFrame(() => {
        updateCanvasDisplaySize();
        render();
      });
    } else {
      $('btnHomeContinue').style.display = 'inline-flex';
      window.scrollTo({ top: 0, behavior: 'auto' });
      renderHomeLivePreviews();
    }
  }

  function renderPresetMiniCanvas(canvasEl, presetId) {
    if (!canvasEl) return;
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    const cctx = canvasEl.getContext('2d');
    const mockSlide = createSlideFromPreset(presetId, 1);
    cctx.save();
    cctx.scale(canvasEl.width / CANVAS_W, canvasEl.height / CANVAS_H);
    renderSlideToContext(cctx, mockSlide, true);
    cctx.restore();
  }

  function renderHomeLivePreviews() {
    renderPresetMiniCanvas($('heroCardLeft'), 'review-duo-cards');
    renderPresetMiniCanvas($('heroCardCenter'), 'cover-fav-2026');
    renderPresetMiniCanvas($('heroCardRight'), 'outro-follow-cta');

    document.querySelectorAll('[data-home-preset-canvas]').forEach((c) => {
      renderPresetMiniCanvas(c, c.dataset.homePresetCanvas);
    });
  }

  function openStudioWithPreset(presetId) {
    const existingIdx = state.slides.findIndex((s) => s.activePresetId === presetId);
    if (existingIdx >= 0) {
      switchSlide(existingIdx);
    } else {
      applyPreset(presetId);
    }
    showView('studio');
  }

  function buildHomeGallery() {
    const grid = $('homeTemplateGrid');
    grid.innerHTML = '';
    PRESETS.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'tpl-card';
      card.innerHTML = `
        <div class="tpl-thumb-wrap">
          <canvas width="324" height="405" data-home-preset-canvas="${p.id}"></canvas>
          <div class="tpl-hover-pill">ใช้เทมเพลตนี้ →</div>
        </div>
        <div class="tpl-body">
          <div class="tpl-name">${p.icon} ${p.name}</div>
          <div class="tpl-desc">${p.desc}</div>
        </div>
      `;
      card.addEventListener('click', () => openStudioWithPreset(p.id));
      grid.appendChild(card);
    });

    const featuredShapes = [
      'doodle-coil', 'doodle-spiral', 'doodle-burst-rays', 'doodle-crayon-star',
      'doodle-bow', 'doodle-eyes', 'doodle-pointer-hand', 'doodle-heart-fill',
      'arrow-curve-right', 'arrow-loopy', 'circle-oval', 'icon-dropper',
      'icon-droplets', 'icon-sun', 'icon-moon', 'icon-stars'
    ];
    const sGrid = $('homeStickerGrid');
    sGrid.innerHTML = '';
    featuredShapes.forEach((id) => {
      const def = Shapes.MAP[id];
      if (!def) return;
      const item = document.createElement('div');
      item.className = 'home-sticker-item';
      item.title = `เปิดสตูดิโอและวาง "${def.name}"`;
      item.appendChild(Shapes.renderShapeThumbnail(id, 58, '#2E78B0'));
      const lbl = document.createElement('span');
      lbl.textContent = def.name;
      item.appendChild(lbl);
      item.addEventListener('click', () => {
        showView('studio');
        activateLeftTab('shapes');
        addShapeLayer(id);
      });
      sGrid.appendChild(item);
    });
  }

  // ==================== MODAL INLINE TEXT EDIT ====================
  function openTextModal(layer) {
    $('modalTextInput').value = layer.text || '';
    $('textModal').classList.add('open');
    setTimeout(() => {
      $('modalTextInput').focus();
      $('modalTextInput').select();
    }, 30);
  }

  function closeTextModal(save) {
    const sel = getSelectedLayer();
    if (save && sel && sel.type === 'text') {
      sel.text = $('modalTextInput').value;
      sel.name = sel.text.split('\n')[0].slice(0, 22) || 'ข้อความ';
      pushHistory();
      renderLayersPanel();
      syncInspector();
      render();
    }
    $('textModal').classList.remove('open');
  }

  // ==================== EXPORT & JSON SAVE/LOAD ====================
  function exportSingleSlide(slide, format, customFilename) {
    const out = document.createElement('canvas');
    out.width = CANVAS_W;
    out.height = CANVAS_H;
    const octx = out.getContext('2d');
    renderSlideToContext(octx, slide, true);

    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const filename = customFilename || `skincare-review-1080x1350-${stamp}.${ext}`;

    const trigger = (url, revoke) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (out.toBlob) {
      out.toBlob((blob) => {
        if (!blob) return trigger(out.toDataURL(mime, 0.95), false);
        trigger(URL.createObjectURL(blob), true);
      }, mime, 0.95);
    } else {
      trigger(out.toDataURL(mime, 0.95), false);
    }
  }

  function exportAllSlides() {
    state.slides.forEach((slide, idx) => {
      setTimeout(() => {
        const num = String(idx + 1).padStart(2, '0');
        exportSingleSlide(slide, 'png', `skincare-carousel-slide-${num}-1080x1350.png`);
      }, idx * 240);
    });
    showToast(`กำลังบันทึกครบทั้ง ${state.slides.length} สไลด์ (1080×1350)!`);
  }

  function saveProjectJson() {
    const payload = {
      version: 2,
      canvas: { width: CANVAS_W, height: CANVAS_H },
      activeSlideIndex: state.activeSlideIndex,
      customFonts: state.customFonts,
      slides: state.slides.map((s) => ({
        id: s.id,
        name: s.name,
        ...serializeSlideLite(s)
      }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skincare-carousel-project.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('บันทึกโปรเจกต์ JSON แล้ว');
  }

  function loadProjectJson(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (Array.isArray(data.customFonts)) {
          data.customFonts.forEach((f) => {
            if (!state.customFonts.some((x) => x.family === f.family)) state.customFonts.push(f);
          });
          populateFontSelects();
        }
        if (Array.isArray(data.slides) && data.slides.length > 0) {
          state.slides = data.slides.map((s, idx) => {
            const photo = createDefaultPhotoState();
            if (s.photoSettings) Object.assign(photo, s.photoSettings);
            return {
              id: s.id || uid('slide'),
              name: s.name || `สไลด์ ${idx + 1}`,
              activePresetId: s.activePresetId || 'blank-clean',
              backdropId: s.backdropId || 'sibling-sky',
              photo,
              scrimTop: s.scrimTop ?? 0,
              scrimBot: s.scrimBot ?? 0,
              scrimTone: s.scrimTone || 'light',
              grain: s.grain ?? 0,
              layers: Array.isArray(s.layers) ? s.layers : []
            };
          });
          switchSlide(Math.min(data.activeSlideIndex || 0, state.slides.length - 1));
        } else if (Array.isArray(data.layers)) {
          // Backwards-compatible v1 single-slide JSON
          const slide = currentSlide();
          slide.backdropId = data.backdropId || 'sibling-sky';
          slide.layers = data.layers;
          if (data.photoSettings) Object.assign(slide.photo, data.photoSettings);
          switchSlide(state.activeSlideIndex);
        }
        showToast('โหลดโปรเจกต์ JSON เรียบร้อย!');
      } catch (err) {
        console.error(err);
        showToast('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Home navigation & CTAs
    $('btnHomeOpenStudioTop').addEventListener('click', () => showView('studio'));
    $('btnHomeContinue').addEventListener('click', () => showView('studio'));
    $('btnHomeStartStudio').addEventListener('click', () => showView('studio'));
    $('btnHomeStartBottom').addEventListener('click', () => showView('studio'));
    $('btnHomeUploadStart').addEventListener('click', () => {
      state.pendingOpenStudioAfterUpload = true;
      $('photoFileInput').click();
    });
    $('btnHomeOpenBlank').addEventListener('click', () => {
      applyPreset('blank-clean');
      showView('studio');
    });
    $('btnHomeOpenShapes').addEventListener('click', () => {
      showView('studio');
      activateLeftTab('shapes');
    });
    document.querySelectorAll('[data-open-preset]').forEach((el) => {
      el.addEventListener('click', () => openStudioWithPreset(el.dataset.openPreset));
    });

    $('btnBackHome').addEventListener('click', () => showView('home'));
    $('brandLogoHome').addEventListener('click', () => showView('home'));
    $('brandTextHome').addEventListener('click', () => showView('home'));

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#studio') showView('studio', true);
      else if (window.location.hash === '#home' || window.location.hash === '') showView('home', true);
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => activateLeftTab(btn.dataset.tab));
    });

    // Topbar
    $('btnModeSelect').addEventListener('click', () => setMode('select'));
    $('btnModeDraw').addEventListener('click', () => setMode('draw'));
    $('btnExitDraw').addEventListener('click', () => setMode('select'));
    $('btnTogglePenCard').addEventListener('click', () => setMode(state.mode === 'draw' ? 'select' : 'draw'));

    $('btnUndo').addEventListener('click', undo);
    $('btnRedo').addEventListener('click', redo);
    $('btnGuides').addEventListener('click', () => {
      state.showGuides = !state.showGuides;
      $('btnGuides').classList.toggle('active', state.showGuides);
      render();
    });

    $('btnQuickUpload').addEventListener('click', () => $('photoFileInput').click());
    $('btnAddOverlayImg').addEventListener('click', () => $('overlayFileInput').click());
    $('btnAddOverlayImg2').addEventListener('click', () => $('overlayFileInput').click());
    $('btnSaveJson').addEventListener('click', saveProjectJson);
    $('btnLoadJson').addEventListener('click', () => $('jsonFileInput').click());
    $('btnExportPng').addEventListener('click', () => {
      exportSingleSlide(currentSlide(), 'png');
      showToast('บันทึกภาพ PNG (1080×1350) แล้ว!');
    });
    $('btnExportJpg').addEventListener('click', () => {
      exportSingleSlide(currentSlide(), 'jpg');
      showToast('บันทึกภาพ JPG (1080×1350) แล้ว!');
    });

    // Slide bar
    $('btnAddSlide').addEventListener('click', addNewSlide);
    $('btnDupSlide').addEventListener('click', duplicateCurrentSlide);
    $('btnDelSlide').addEventListener('click', deleteCurrentSlide);
    $('btnExportAllSlides').addEventListener('click', exportAllSlides);

    // Hidden file inputs
    $('photoFileInput').addEventListener('change', (e) => {
      if (e.target.files[0]) loadPhotoFile(e.target.files[0]);
      e.target.value = '';
    });
    $('overlayFileInput').addEventListener('change', (e) => {
      if (e.target.files[0]) addOverlayImageFile(e.target.files[0]);
      e.target.value = '';
    });
    $('fontFileInput').addEventListener('change', (e) => {
      if (e.target.files.length) handleFontFileUpload(e.target.files);
      e.target.value = '';
    });
    $('jsonFileInput').addEventListener('change', (e) => {
      if (e.target.files[0]) loadProjectJson(e.target.files[0]);
      e.target.value = '';
    });

    // Pen settings
    $('penColor').addEventListener('input', (e) => { state.penColor = e.target.value; });
    $('penWidth').addEventListener('input', (e) => {
      state.penWidth = parseFloat(e.target.value);
      $('penWidthVal').textContent = `${state.penWidth}px`;
    });

    // Text quick-add buttons
    $('btnAddCloudCard').addEventListener('click', () => addTextPreset('cloud'));
    $('btnAddBrandTag').addEventListener('click', () => addTextPreset('brand'));
    $('btnAddPopTitle').addEventListener('click', () => addTextPreset('pop'));
    $('btnAddNote').addEventListener('click', () => addTextPreset('note'));
    $('btnAddPillTag').addEventListener('click', () => addTextPreset('pill'));
    $('btnAddHighlight').addEventListener('click', () => addTextPreset('highlight'));

    $('btnUploadFont').addEventListener('click', () => $('fontFileInput').click());
    $('btnInlineUploadFont').addEventListener('click', () => $('fontFileInput').click());
    $('btnAddSystemFont').addEventListener('click', addSystemFontName);
    $('systemFontInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addSystemFontName(); });

    $('btnApplyFontHeadline').addEventListener('click', () => applyGlobalFont('headline'));
    $('btnApplyFontBody').addEventListener('click', () => applyGlobalFont('body'));
    $('btnApplyFontAll').addEventListener('click', () => applyGlobalFont('all'));

    // Photo dropzone
    const setupDrop = (el) => {
      el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('dragover'); });
      el.addEventListener('dragleave', () => el.classList.remove('dragover'));
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        el.classList.remove('dragover');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) loadPhotoFile(file);
      });
    };
    setupDrop($('photoDropzone'));
    setupDrop(canvasFrame);
    $('photoDropzone').addEventListener('click', () => $('photoFileInput').click());

    $('btnRemovePhoto').addEventListener('click', () => {
      const slide = currentSlide();
      slide.photo.img = null;
      slide.photo.dataUrl = null;
      syncPhotoAndBgUI();
      render();
      showToast('นำรูปพื้นหลังออกแล้ว');
    });

    $('btnFitCover').addEventListener('click', () => { currentSlide().photo.fit = 'cover'; syncPhotoAndBgUI(); render(); });
    $('btnFitContain').addEventListener('click', () => { currentSlide().photo.fit = 'contain'; syncPhotoAndBgUI(); render(); });

    const bindPhotoSlider = (id, key, valId, suffix) => {
      $(id).addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        currentSlide().photo[key] = val;
        $(valId).textContent = `${val}${suffix || ''}`;
        render();
      });
    };
    bindPhotoSlider('bgBlur', 'blur', 'bgBlurVal', 'px');
    bindPhotoSlider('bgZoom', 'zoom', 'bgZoomVal', '%');
    bindPhotoSlider('bgOffX', 'offX', 'bgOffXVal', '');
    bindPhotoSlider('bgOffY', 'offY', 'bgOffYVal', '');
    bindPhotoSlider('bgBright', 'bright', 'bgBrightVal', '%');
    bindPhotoSlider('bgContrast', 'contrast', 'bgContrastVal', '%');
    bindPhotoSlider('bgWarmth', 'warmth', 'bgWarmthVal', '');
    bindPhotoSlider('bgSat', 'sat', 'bgSatVal', '%');
    bindPhotoSlider('bgFade', 'fade', 'bgFadeVal', '%');

    $('btnResetPhoto').addEventListener('click', () => {
      Object.assign(currentSlide().photo, { blur: 0, zoom: 100, offX: 0, offY: 0, bright: 100, contrast: 100, warmth: 0, sat: 100, fade: 0 });
      syncPhotoAndBgUI();
      render();
    });

    $('scrimTop').addEventListener('input', (e) => { currentSlide().scrimTop = parseInt(e.target.value, 10); $('scrimTopVal').textContent = `${currentSlide().scrimTop}%`; render(); });
    $('scrimBot').addEventListener('input', (e) => { currentSlide().scrimBot = parseInt(e.target.value, 10); $('scrimBotVal').textContent = `${currentSlide().scrimBot}%`; render(); });
    $('scrimTone').addEventListener('change', (e) => { currentSlide().scrimTone = e.target.value; pushHistory(); render(); });
    $('bgGrain').addEventListener('input', (e) => { currentSlide().grain = parseInt(e.target.value, 10); $('grainVal').textContent = `${currentSlide().grain}%`; render(); });

    // Zoom
    $('btnZoomFit').addEventListener('click', () => { state.zoomMode = 'fit'; updateCanvasDisplaySize(); });
    $('btnZoom50').addEventListener('click', () => { state.zoomMode = 0.5; updateCanvasDisplaySize(); });
    $('btnZoom75').addEventListener('click', () => { state.zoomMode = 0.75; updateCanvasDisplaySize(); });
    $('btnZoom100').addEventListener('click', () => { state.zoomMode = 1; updateCanvasDisplaySize(); });

    // Inspector quick actions
    $('btnCenterX').addEventListener('click', () => {
      const sel = getSelectedLayer();
      if (!sel) return;
      sel.x = CANVAS_W / 2;
      pushHistory();
      render();
    });
    $('btnDupLayer').addEventListener('click', duplicateSelected);
    $('btnDelLayer').addEventListener('click', () => { if (state.selectedId) deleteLayerById(state.selectedId); });
    $('btnClearLayers').addEventListener('click', () => {
      const slide = currentSlide();
      if (!slide.layers.length) return;
      slide.layers = [];
      state.selectedId = null;
      pushHistory();
      renderLayersPanel();
      syncInspector();
      render();
      showToast('ล้างของตกแต่งทั้งหมดในสไลด์นี้แล้ว');
    });

    // Text Inspector
    const updateSelText = (fn, commit) => {
      const sel = getSelectedLayer();
      if (!sel || sel.type !== 'text') return;
      fn(sel);
      render();
      if (commit) pushHistory();
    };

    $('inpTextContent').addEventListener('input', (e) => {
      updateSelText((s) => {
        s.text = e.target.value;
        s.name = s.text.split('\n')[0].slice(0, 22) || 'ข้อความ';
        renderLayersPanel();
      });
    });
    $('inpTextContent').addEventListener('change', pushHistory);
    $('inpFontFamily').addEventListener('change', (e) => updateSelText((s) => { s.fontFamily = e.target.value; }, true));
    $('inpFontSize').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpFontSizeVal').textContent = v;
      updateSelText((s) => { s.fontSize = v; });
    });
    $('inpFontSize').addEventListener('change', pushHistory);
    $('inpFontWeight').addEventListener('change', (e) => updateSelText((s) => { s.fontWeight = e.target.value; }, true));
    $('inpTextRole').addEventListener('change', (e) => updateSelText((s) => { s.role = e.target.value; }, true));
    $('btnToggleItalic').addEventListener('click', () => {
      updateSelText((s) => {
        s.fontStyle = s.fontStyle === 'italic' ? 'normal' : 'italic';
        $('btnToggleItalic').classList.toggle('active', s.fontStyle === 'italic');
      }, true);
    });
    document.querySelectorAll('[data-align]').forEach((b) => {
      b.addEventListener('click', () => {
        updateSelText((s) => {
          s.align = b.dataset.align;
          document.querySelectorAll('[data-align]').forEach((x) => x.classList.toggle('active', x.dataset.align === s.align));
        }, true);
      });
    });
    $('inpLetterSp').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('inpLetterSpVal').textContent = v;
      updateSelText((s) => { s.letterSpacing = v; });
    });
    $('inpLetterSp').addEventListener('change', pushHistory);
    $('inpLineH').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('inpLineHVal').textContent = v.toFixed(2);
      updateSelText((s) => { s.lineHeight = v; });
    });
    $('inpLineH').addEventListener('change', pushHistory);
    $('inpTextColor').addEventListener('input', (e) => updateSelText((s) => { s.color = e.target.value; }));
    $('inpTextColor').addEventListener('change', pushHistory);
    $('inpTextBgStyle').addEventListener('change', (e) => updateSelText((s) => { s.bgStyle = e.target.value; }, true));
    $('inpTextBgColor').addEventListener('input', (e) => updateSelText((s) => { s.bgColor = e.target.value; }));
    $('inpTextBgColor').addEventListener('change', pushHistory);
    $('inpTextBgOpacity').addEventListener('input', (e) => updateSelText((s) => { s.bgOpacity = parseInt(e.target.value, 10) / 100; }));
    $('inpTextBgOpacity').addEventListener('change', pushHistory);
    $('inpTextStrokeColor').addEventListener('input', (e) => updateSelText((s) => { s.strokeColor = e.target.value; }));
    $('inpTextStrokeW').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('inpTextStrokeVal').textContent = v;
      updateSelText((s) => { s.strokeWidth = v; });
    });
    $('inpTextStrokeW').addEventListener('change', pushHistory);
    $('inpTextShadow').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpTextShadowVal').textContent = v;
      updateSelText((s) => { s.shadowBlur = v; });
    });
    $('inpTextShadow').addEventListener('change', pushHistory);
    $('inpTextRot').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpTextRotVal').textContent = `${v}°`;
      updateSelText((s) => { s.rotation = v; });
    });
    $('inpTextRot').addEventListener('change', pushHistory);
    $('inpTextOp').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpTextOpVal').textContent = `${v}%`;
      updateSelText((s) => { s.opacity = v / 100; });
    });
    $('inpTextOp').addEventListener('change', pushHistory);

    // Shape / Freehand Inspector
    const updateSelShape = (fn, commit) => {
      const sel = getSelectedLayer();
      if (!sel || (sel.type !== 'shape' && sel.type !== 'freehand')) return;
      fn(sel);
      render();
      if (commit) pushHistory();
    };

    $('inpStrokeColor').addEventListener('input', (e) => updateSelShape((s) => { s.strokeColor = e.target.value; }));
    $('inpStrokeColor').addEventListener('change', pushHistory);
    $('inpStrokeW').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('inpStrokeWVal').textContent = `${v}px`;
      updateSelShape((s) => { s.strokeWidth = v; });
    });
    $('inpStrokeW').addEventListener('change', pushHistory);
    $('inpLineStyle').addEventListener('change', (e) => updateSelShape((s) => { s.lineStyle = e.target.value; }, true));
    $('inpSketchDouble').addEventListener('change', (e) => updateSelShape((s) => { s.sketchDouble = e.target.checked; }, true));
    $('inpHaloColor').addEventListener('input', (e) => updateSelShape((s) => { s.haloColor = e.target.value; }));
    $('inpHaloW').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      $('inpHaloWVal').textContent = `${v}px`;
      updateSelShape((s) => { s.haloWidth = v; });
    });
    $('inpHaloW').addEventListener('change', pushHistory);
    $('inpFillColor').addEventListener('input', (e) => updateSelShape((s) => { s.fillColor = e.target.value; }));
    $('inpFillOp').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpFillOpVal').textContent = `${v}%`;
      updateSelShape((s) => { s.fillOpacity = v / 100; });
    });
    $('inpFillOp').addEventListener('change', pushHistory);
    $('inpShapeParam').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      updateSelShape((s) => {
        s.paramValue = v;
        const def = Shapes.MAP[s.shapeId];
        $('shapeParamVal').textContent = `${v}${def && def.supportsParam && def.supportsParam.suffix ? def.supportsParam.suffix : ''}`;
      });
    });
    $('inpShapeParam').addEventListener('change', pushHistory);

    $('inpShapeW').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpShapeWVal').textContent = v;
      updateSelShape((s) => { s.w = v; });
    });
    $('inpShapeW').addEventListener('change', pushHistory);
    $('inpShapeH').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpShapeHVal').textContent = v;
      updateSelShape((s) => { s.h = v; });
    });
    $('inpShapeH').addEventListener('change', pushHistory);
    $('inpShapeRot').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpShapeRotVal').textContent = `${v}°`;
      updateSelShape((s) => { s.rotation = v; });
    });
    $('inpShapeRot').addEventListener('change', pushHistory);
    $('inpShapeOp').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      $('inpShapeOpVal').textContent = `${v}%`;
      updateSelShape((s) => { s.opacity = v / 100; });
    });
    $('inpShapeOp').addEventListener('change', pushHistory);
    $('btnFlipX').addEventListener('click', () => updateSelShape((s) => { s.flipX = !s.flipX; }, true));
    $('btnFlipY').addEventListener('click', () => updateSelShape((s) => { s.flipY = !s.flipY; }, true));

    // Overlay Image Inspector
    const updateSelImg = (fn, commit) => {
      const sel = getSelectedLayer();
      if (!sel || sel.type !== 'image') return;
      fn(sel);
      render();
      if (commit) pushHistory();
    };
    $('inpImgW').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgWVal').textContent = v; updateSelImg((s) => { s.w = v; }); });
    $('inpImgW').addEventListener('change', pushHistory);
    $('inpImgH').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgHVal').textContent = v; updateSelImg((s) => { s.h = v; }); });
    $('inpImgH').addEventListener('change', pushHistory);
    $('inpImgRad').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgRadVal').textContent = `${v}px`; updateSelImg((s) => { s.borderRadius = v; }); });
    $('inpImgRad').addEventListener('change', pushHistory);
    $('inpImgShad').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgShadVal').textContent = v; updateSelImg((s) => { s.shadowBlur = v; }); });
    $('inpImgShad').addEventListener('change', pushHistory);
    $('inpImgBorder').addEventListener('change', (e) => updateSelImg((s) => { s.frameBorder = e.target.checked; }, true));
    $('inpImgRot').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgRotVal').textContent = `${v}°`; updateSelImg((s) => { s.rotation = v; }); });
    $('inpImgRot').addEventListener('change', pushHistory);
    $('inpImgOp').addEventListener('input', (e) => { const v = parseInt(e.target.value, 10); $('inpImgOpVal').textContent = `${v}%`; updateSelImg((s) => { s.opacity = v / 100; }); });
    $('inpImgOp').addEventListener('change', pushHistory);
    $('btnImgFlipX').addEventListener('click', () => updateSelImg((s) => { s.flipX = !s.flipX; }, true));
    $('btnImgFlipY').addEventListener('click', () => updateSelImg((s) => { s.flipY = !s.flipY; }, true));

    // Modal
    $('btnModalCancel').addEventListener('click', () => closeTextModal(false));
    $('btnModalSave').addEventListener('click', () => closeTextModal(true));
    $('modalTextInput').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') closeTextModal(true);
      else if (e.key === 'Escape') closeTextModal(false);
    });

    // Keyboard shortcuts (active only in Studio view)
    window.addEventListener('keydown', (e) => {
      if (state.view !== 'studio') return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return; }
      if (e.key === 'Escape') {
        if ($('textModal').classList.contains('open')) closeTextModal(false);
        else if (state.mode === 'draw') setMode('select');
        else selectLayer(null);
        return;
      }
      if (e.key.toLowerCase() === 'p') { setMode('draw'); return; }
      if (e.key.toLowerCase() === 'v') { setMode('select'); return; }

      const sel = getSelectedLayer();
      if (!sel) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteLayerById(sel.id); return; }
      const step = e.shiftKey ? 12 : 2;
      if (e.key === 'ArrowLeft') { e.preventDefault(); sel.x -= step; render(); pushHistory(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); sel.x += step; render(); pushHistory(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel.y -= step; render(); pushHistory(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel.y += step; render(); pushHistory(); }
    });

    window.addEventListener('resize', updateCanvasDisplaySize);
  }

  // ==================== INIT ====================
  function init() {
    populateFontSelects();
    renderPaletteGrid();
    renderShapeLibrary();
    buildHomeGallery();

    renderSwatches('penSwatches', (hex) => { state.penColor = hex; $('penColor').value = hex; });
    renderSwatches('textColorSwatches', (hex) => {
      const sel = getSelectedLayer();
      if (sel && sel.type === 'text') {
        sel.color = hex;
        $('inpTextColor').value = hex;
        pushHistory();
        render();
      }
    });
    renderSwatches('shapeColorSwatches', (hex) => {
      const sel = getSelectedLayer();
      if (sel && (sel.type === 'shape' || sel.type === 'freehand')) {
        sel.strokeColor = hex;
        $('inpStrokeColor').value = hex;
        pushHistory();
        render();
      }
    });

    bindEvents();

    // Restore multi-slide draft or initialize with 3 ready-to-edit carousel slides (Cover, Duo Review, Outro)
    let restored = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          if (Array.isArray(parsed.customFonts)) {
            state.customFonts = parsed.customFonts;
            populateFontSelects();
          }
          state.slides = parsed.slides.map((s, idx) => {
            const photo = createDefaultPhotoState();
            if (s.photoSettings) Object.assign(photo, s.photoSettings);
            return {
              id: s.id || uid('slide'),
              name: s.name || `สไลด์ ${idx + 1}`,
              activePresetId: s.activePresetId || 'cover-fav-2026',
              backdropId: s.backdropId || 'sibling-sky',
              photo,
              scrimTop: s.scrimTop ?? 0,
              scrimBot: s.scrimBot ?? 0,
              scrimTone: s.scrimTone || 'light',
              grain: s.grain ?? 0,
              layers: Array.isArray(s.layers) ? s.layers : []
            };
          });
          switchSlide(Math.min(parsed.activeSlideIndex || 0, state.slides.length - 1));
          restored = true;
        }
      }
    } catch (_) {
      // Ignore corrupt draft
    }

    if (!restored) {
      state.slides = [
        createSlideFromPreset('cover-fav-2026', 1),
        createSlideFromPreset('review-duo-cards', 2),
        createSlideFromPreset('review-multi-desk', 3),
        createSlideFromPreset('outro-follow-cta', 4)
      ];
      switchSlide(0);
    }

    if (window.location.hash === '#studio') {
      showView('studio', true);
    } else {
      showView('home', true);
      if (restored) $('btnHomeContinue').style.display = 'inline-flex';
    }

    updateCanvasDisplaySize();

    if (document.fonts) {
      const redrawAll = () => {
        render();
        renderHomeLivePreviews();
      };
      document.fonts.ready.then(redrawAll);
      document.fonts.addEventListener('loadingdone', redrawAll);
    }
  }

  init();
})();
