/* ============================================================================
 * Skincare Desk Review Studio — Interactive 1080x1350 Canvas Engine
 * ============================================================================ */

(function () {
  'use strict';

  const { CANVAS_W, CANVAS_H, BUILTIN_FONTS, BACKDROPS, PALETTES, PRESETS, uid, makeText, makeShape } = window.SkincarePresets;
  const Shapes = window.SkincareShapes;

  const QUICK_SWATCHES = ['#FFFFFF', '#3A2E28', '#1C1917', '#9C523B', '#3F5A45', '#8C4E59', '#D9A773', '#F5E6D3'];
  const STORAGE_KEY = 'skincare_desk_studio_v1_draft';

  // ==================== STATE ====================
  const state = {
    backdropId: 'cafe-latte',
    photo: {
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
      fade: 0
    },
    scrimTop: 24,
    scrimBot: 24,
    scrimTone: 'dark',
    grain: 6,
    layers: [],
    selectedId: null,
    customFonts: [],
    mode: 'select', // 'select' | 'draw'
    penColor: '#FFFFFF',
    penWidth: 4,
    showGuides: true,
    zoomMode: 'fit',
    activePresetId: 'desk-callouts',
    activeShapeCat: 'all',
    activePalette: PALETTES[0]
  };

  // Undo/Redo history
  const history = { stack: [], index: -1, max: 40 };

  // Interaction state
  const interact = {
    action: null, // 'move' | 'resize' | 'rotate' | 'draw'
    handle: null, // 'tl' | 'tr' | 'bl' | 'br'
    startX: 0,
    startY: 0,
    origLayer: null,
    snapX: null,
    snapY: null,
    drawPoints: []
  };

  // Offscreen grain pattern cache
  let grainPatternCanvas = null;

  // Grapheme segmenter for safe Thai letter-spacing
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

  function cloneLayers(layers) {
    return JSON.parse(JSON.stringify(layers));
  }

  function getSelectedLayer() {
    return state.layers.find((l) => l.id === state.selectedId) || null;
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
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    gctx.putImageData(imgData, 0, 0);
    grainPatternCanvas = c;
    return c;
  }

  function splitGraphemes(str) {
    if (!graphemeSegmenter) return Array.from(str);
    return Array.from(graphemeSegmenter.segment(str), (s) => s.segment);
  }

  // ==================== HISTORY & PERSISTENCE ====================
  function pushHistory() {
    const snap = JSON.stringify({
      backdropId: state.backdropId,
      scrimTop: state.scrimTop,
      scrimBot: state.scrimBot,
      scrimTone: state.scrimTone,
      grain: state.grain,
      layers: state.layers.map((l) => {
        const copy = { ...l };
        delete copy._bounds;
        return copy;
      }),
      selectedId: state.selectedId
    });
    if (history.index >= 0 && history.stack[history.index] === snap) return;
    history.stack = history.stack.slice(0, history.index + 1);
    history.stack.push(snap);
    if (history.stack.length > history.max) history.stack.shift();
    history.index = history.stack.length - 1;
    updateUndoRedoButtons();
    autoSaveDraft(snap);
  }

  function restoreHistorySnapshot(snapStr) {
    const data = JSON.parse(snapStr);
    state.backdropId = data.backdropId || state.backdropId;
    state.scrimTop = data.scrimTop ?? 24;
    state.scrimBot = data.scrimBot ?? 24;
    state.scrimTone = data.scrimTone || 'dark';
    state.grain = data.grain ?? 6;
    state.layers = data.layers || [];
    state.selectedId = data.selectedId || null;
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

  function autoSaveDraft(snapStr) {
    try {
      localStorage.setItem(STORAGE_KEY, snapStr);
    } catch (_) {
      // Ignore quota errors
    }
  }

  // ==================== CANVAS FIT & ZOOM ====================
  function updateCanvasDisplaySize() {
    const padX = 40;
    const padY = 66;
    const availW = Math.max(240, stageContainer.clientWidth - padX);
    const availH = Math.max(300, stageContainer.clientHeight - padY);
    let scale;
    if (state.zoomMode === 'fit') {
      scale = Math.min(availW / CANVAS_W, availH / CANVAS_H, 0.85);
    } else {
      scale = state.zoomMode;
    }
    const cssW = Math.round(CANVAS_W * scale);
    const cssH = Math.round(CANVAS_H * scale);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    $('zoomLabel').textContent = state.zoomMode === 'fit' ? `Fit (${Math.round(scale * 100)}%)` : `${Math.round(scale * 100)}%`;
  }

  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    return { x, y };
  }

  // ==================== RENDERING ENGINE ====================
  function drawBackdropAndPhoto(targetCtx) {
    const bd = BACKDROPS.find((b) => b.id === state.backdropId) || BACKDROPS[0];

    // 1. Aesthetic Paper / Studio Backdrop
    const grad = targetCtx.createLinearGradient(0, 0, CANVAS_W * 0.4, CANVAS_H);
    grad.addColorStop(0, bd.bg1);
    grad.addColorStop(1, bd.bg2);
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle soft studio sunlight highlight when no photo is loaded
    if (!state.photo.img) {
      const sunGrad = targetCtx.createRadialGradient(CANVAS_W * 0.25, CANVAS_H * 0.22, 40, CANVAS_W * 0.45, CANVAS_H * 0.42, 820);
      sunGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
      sunGrad.addColorStop(1, 'rgba(255,255,255,0)');
      targetCtx.fillStyle = sunGrad;
      targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 2. Uploaded Skincare Desk Photo
    if (state.photo.img) {
      const img = state.photo.img;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const baseScale = state.photo.fit === 'cover'
        ? Math.max(CANVAS_W / iw, CANVAS_H / ih)
        : Math.min(CANVAS_W / iw, CANVAS_H / ih);
      const scale = baseScale * (state.photo.zoom / 100);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (CANVAS_W - dw) / 2 + state.photo.offX;
      const dy = (CANVAS_H - dh) / 2 + state.photo.offY;

      targetCtx.save();
      const filters = [
        `brightness(${state.photo.bright}%)`,
        `contrast(${state.photo.contrast}%)`,
        `saturate(${state.photo.sat}%)`
      ];
      if (state.photo.warmth > 0) filters.push(`sepia(${Math.round(state.photo.warmth * 0.9)}%)`);
      else if (state.photo.warmth < 0) filters.push(`hue-rotate(${Math.round(state.photo.warmth * 0.45)}deg)`);
      targetCtx.filter = filters.join(' ');
      targetCtx.drawImage(img, dx, dy, dw, dh);
      targetCtx.restore();

      // Matte fade wash
      if (state.photo.fade > 0) {
        targetCtx.save();
        targetCtx.fillStyle = `rgba(248, 242, 234, ${(state.photo.fade / 100) * 0.55})`;
        targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        targetCtx.restore();
      }
    }

    // 3. Readability Scrims (Top & Bottom soft gradients)
    const scrimRGB = state.scrimTone === 'light' ? '252,248,242' : '26,20,16';
    if (state.scrimTop > 0) {
      const gTop = targetCtx.createLinearGradient(0, 0, 0, CANVAS_H * 0.38);
      gTop.addColorStop(0, `rgba(${scrimRGB},${(state.scrimTop / 100) * 0.85})`);
      gTop.addColorStop(1, `rgba(${scrimRGB},0)`);
      targetCtx.fillStyle = gTop;
      targetCtx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.38);
    }
    if (state.scrimBot > 0) {
      const gBot = targetCtx.createLinearGradient(0, CANVAS_H * 0.62, 0, CANVAS_H);
      gBot.addColorStop(0, `rgba(${scrimRGB},0)`);
      gBot.addColorStop(1, `rgba(${scrimRGB},${(state.scrimBot / 100) * 0.85})`);
      targetCtx.fillStyle = gBot;
      targetCtx.fillRect(0, CANVAS_H * 0.62, CANVAS_W, CANVAS_H * 0.38);
    }

    // 4. Subtle Paper / Film Grain
    if (state.grain > 0) {
      targetCtx.save();
      targetCtx.globalAlpha = state.grain / 160;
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
    const fontSize = layer.fontSize || 44;
    const lineH = fontSize * (layer.lineHeight || 1.32);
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

    const padX = layer.bgStyle && layer.bgStyle !== 'none' ? (layer.bgPadX ?? 22) : 12;
    const padY = layer.bgStyle && layer.bgStyle !== 'none' ? (layer.bgPadY ?? 10) : 8;
    const boxW = maxW + padX * 2;
    const boxH = totalH + padY * 2;

    let boxX = -boxW / 2;
    if (layer.align === 'left') boxX = -padX;
    else if (layer.align === 'right') boxX = -maxW - padX;
    const boxY = -boxH / 2;

    // Cache local bounding box for selection & hit-testing
    layer._bounds = { x: boxX, y: boxY, w: boxW, h: boxH, cx: boxX + boxW / 2, cy: boxY + boxH / 2 };

    // Optional Text Background Styles
    if (layer.bgStyle && layer.bgStyle !== 'none') {
      const bgOp = layer.bgOpacity ?? 0.85;
      if (layer.bgStyle === 'highlighter') {
        targetCtx.save();
        targetCtx.fillStyle = hexToRgba(layer.bgColor || '#E8C5A3', bgOp);
        lines.forEach((ln, i) => {
          const lw = Math.max(30, widths[i]) + padX * 1.4;
          const cy = -totalH / 2 + lineH * i + lineH / 2;
          let hx = -lw / 2;
          if (layer.align === 'left') hx = -padX * 0.7;
          else if (layer.align === 'right') hx = -widths[i] - padX * 0.7;
          targetCtx.save();
          targetCtx.translate(hx + lw / 2, cy + fontSize * 0.06);
          targetCtx.rotate(-0.015);
          drawRoundRectPath(targetCtx, -lw / 2, -fontSize * 0.56, lw, fontSize * 1.1, Math.min(12, layer.bgRadius ?? 8));
          targetCtx.fill();
          targetCtx.restore();
        });
        targetCtx.restore();
      } else {
        targetCtx.save();
        const radius = layer.bgStyle === 'pill' ? 999 : (layer.bgStyle === 'glass' ? (layer.bgRadius ?? 20) : (layer.bgRadius ?? 12));
        drawRoundRectPath(targetCtx, boxX, boxY, boxW, boxH, radius);
        if (layer.bgStyle === 'outline') {
          targetCtx.strokeStyle = hexToRgba(layer.bgColor || '#FFFFFF', bgOp);
          targetCtx.lineWidth = 3;
          targetCtx.stroke();
        } else {
          if (layer.bgStyle === 'glass') {
            targetCtx.shadowColor = 'rgba(20, 14, 10, 0.14)';
            targetCtx.shadowBlur = 22;
            targetCtx.shadowOffsetY = 8;
          }
          targetCtx.fillStyle = hexToRgba(layer.bgColor || '#FFFFFF', bgOp);
          targetCtx.fill();
          if (layer.bgStyle === 'glass') {
            targetCtx.shadowBlur = 0;
            targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
            targetCtx.lineWidth = 2;
            targetCtx.stroke();
          }
        }
        targetCtx.restore();
      }
    }

    // Shadow for readability
    if (layer.shadowBlur > 0) {
      targetCtx.shadowColor = layer.shadowColor || 'rgba(22, 16, 12, 0.42)';
      targetCtx.shadowBlur = layer.shadowBlur;
      targetCtx.shadowOffsetX = 0;
      targetCtx.shadowOffsetY = layer.shadowOffsetY ?? 3;
    }

    // Draw lines
    const startY = -totalH / 2 + lineH / 2;
    lines.forEach((ln, i) => {
      const ly = startY + i * lineH;
      if (layer.strokeWidth > 0) {
        targetCtx.save();
        targetCtx.lineJoin = 'round';
        targetCtx.lineWidth = layer.strokeWidth * 2;
        targetCtx.strokeStyle = layer.strokeColor || '#2C231E';
        drawTextLine(targetCtx, ln, 0, ly, layer.align || 'center', layer.letterSpacing || 0, 'stroke');
        targetCtx.restore();
      }
      targetCtx.fillStyle = layer.color || '#FFFFFF';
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
      targetCtx.strokeStyle = layer.haloColor || '#2C231E';
      targetCtx.lineWidth = sw + layer.haloWidth * 2;
      applyDash();
      drawSmoothStrokePath(targetCtx, layer.points, w, h);
      targetCtx.stroke();
      targetCtx.restore();
    }

    targetCtx.strokeStyle = layer.strokeColor || '#FFFFFF';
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

  function renderScene(targetCtx, isExport) {
    targetCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawBackdropAndPhoto(targetCtx);

    for (const layer of state.layers) {
      if (layer.visible === false) continue;
      if (layer.type === 'text') drawTextLayer(targetCtx, layer);
      else if (layer.type === 'shape') drawShapeLayer(targetCtx, layer);
      else if (layer.type === 'freehand') drawFreehandLayer(targetCtx, layer);
    }

    if (isExport) return;

    // Live Freehand Pen Preview Stroke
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

    // IG 1:1 Profile Crop & Center Guides
    if (state.showGuides) {
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(232, 197, 163, 0.52)';
      targetCtx.lineWidth = 1.5;
      targetCtx.setLineDash([10, 10]);
      // IG 1:1 Square Feed Safe Zone (y=135 & y=1215)
      targetCtx.beginPath();
      targetCtx.moveTo(0, 135); targetCtx.lineTo(CANVAS_W, 135);
      targetCtx.moveTo(0, 1215); targetCtx.lineTo(CANVAS_W, 1215);
      targetCtx.stroke();

      // Subtle labels on IG crop line
      targetCtx.setLineDash([]);
      targetCtx.fillStyle = 'rgba(232, 197, 163, 0.85)';
      targetCtx.font = '600 16px "Montserrat", sans-serif';
      targetCtx.fillText('IG 1:1 GRID CROP', 18, 126);
      targetCtx.restore();
    }

    // Active Smart Snap Lines
    if (interact.snapX !== null || interact.snapY !== null) {
      targetCtx.save();
      targetCtx.strokeStyle = '#FF7E6B';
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

    // Selection Bounding Box & Handles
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

    // Selection dashed box
    targetCtx.strokeStyle = '#E8C5A3';
    targetCtx.lineWidth = 2.5;
    targetCtx.setLineDash([8, 6]);
    targetCtx.strokeRect(rx, ry, rw, rh);
    targetCtx.setLineDash([]);

    if (!layer.locked) {
      // Top rotation stem & knob
      const rotY = ry - 36;
      targetCtx.beginPath();
      targetCtx.moveTo(rx + rw / 2, ry);
      targetCtx.lineTo(rx + rw / 2, rotY);
      targetCtx.stroke();

      targetCtx.fillStyle = '#E8C5A3';
      targetCtx.strokeStyle = '#1C1612';
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      targetCtx.arc(rx + rw / 2, rotY, 10, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.stroke();

      // 4 corner resize handles
      const corners = [
        [rx, ry],
        [rx + rw, ry],
        [rx, ry + rh],
        [rx + rw, ry + rh]
      ];
      corners.forEach(([cx, cy]) => {
        targetCtx.fillStyle = '#FFFFFF';
        targetCtx.strokeStyle = '#1C1612';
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
    renderScene(ctx, false);
  }

  // ==================== HIT TESTING ====================
  function toLocalPoint(px, py, layer) {
    const dx = px - layer.x;
    const dy = py - layer.y;
    const rad = -((layer.rotation || 0) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x: dx * cos - dy * sin,
      y: dx * sin + dy * cos
    };
  }

  function hitTestSelectedHandles(px, py, layer) {
    if (!layer || layer.locked || !layer._bounds) return null;
    const lp = toLocalPoint(px, py, layer);
    const b = layer._bounds;
    const pad = 10;
    const rx = b.x - pad, ry = b.y - pad, rw = b.w + pad * 2, rh = b.h + pad * 2;
    const hitR = 22;

    // Rotation knob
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
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const layer = state.layers[i];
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

    // First test handles on currently selected layer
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

    // Otherwise test layers top-down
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
      // Hover cursor hint
      if (state.mode === 'draw') {
        canvas.style.cursor = 'crosshair';
      } else if (sel && hitTestSelectedHandles(pt.x, pt.y, sel)) {
        canvas.style.cursor = 'grab';
      } else if (hitTestLayerAt(pt.x, pt.y)) {
        canvas.style.cursor = 'move';
      } else {
        canvas.style.cursor = 'default';
      }
      return;
    }

    if (interact.action === 'move') {
      let nx = interact.origLayer.x + (pt.x - interact.startX);
      let ny = interact.origLayer.y + (pt.y - interact.startY);
      interact.snapX = null;
      interact.snapY = null;

      // Smart snap to center & IG safe-zone lines (hold Alt to bypass)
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
        sel.fontSize = Math.max(16, Math.min(180, Math.round((interact.origLayer.fontSize || 44) * ratio)));
      } else {
        sel.w = Math.max(32, Math.min(1080, Math.round((interact.origLayer.w || 200) * ratio)));
        sel.h = Math.max(20, Math.min(1350, Math.round((interact.origLayer.h || 140) * ratio)));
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
      haloColor: '#2C231E',
      haloWidth: 0,
      sketchDouble: false,
      opacity: 1,
      visible: true,
      locked: false
    };
    state.layers.push(layer);
    state.selectedId = layer.id;
    pushHistory();
    renderLayersPanel();
    syncInspector();
    render();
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
      strokeColor: pal.primary,
      haloColor: pal.halo,
      haloWidth: state.photo.img ? 1.5 : 0
    });
    state.layers.push(layer);
    setMode('select');
    selectLayer(layer.id);
    pushHistory();
    showToast(`เพิ่ม "${def.name}" แล้ว`);
  }

  function addTextPreset(kind) {
    const pal = state.activePalette || PALETTES[0];
    const font = $('globalFontSelect').value || 'LINESeedTH';
    let layer;
    if (kind === 'headline') {
      layer = makeText({
        role: 'headline', name: 'หัวข้อรีวิว', text: 'รีวิวโต๊ะสกินแคร์',
        x: 540, y: 240, fontFamily: font, fontSize: 68, fontWeight: '700',
        color: pal.primary, shadowBlur: state.photo.img ? 12 : 0
      });
    } else if (kind === 'note') {
      layer = makeText({
        role: 'body', name: 'โน้ตลายมือ', text: 'ซึมไว ไม่เหนอะหน้า\nผิวแพ้ง่ายใช้ได้ ✨',
        x: 540, y: 675, fontFamily: 'Mali', fontSize: 34, fontWeight: '600',
        color: pal.primary, shadowBlur: state.photo.img ? 10 : 0
      });
    } else if (kind === 'glass') {
      layer = makeText({
        role: 'body', name: 'การ์ดกระจกฝ้า', text: '01. เซรั่มไฮยา\nเติมน้ำให้ผิวอิ่มฟูตลอดวัน',
        x: 540, y: 720, fontFamily: font, fontSize: 30, fontWeight: '600', align: 'left',
        color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 26, bgPadY: 14, bgRadius: 20
      });
    } else if (kind === 'pill') {
      layer = makeText({
        role: 'tag', name: 'ป้ายแคปซูล', text: '★ MY FAVORITE',
        x: 540, y: 500, fontFamily: 'Montserrat', fontSize: 24, fontWeight: '700', letterSpacing: 3,
        color: '#3A2E28', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 26, bgPadY: 10
      });
    } else {
      layer = makeText({
        role: 'body', name: 'ข้อความไฮไลต์', text: 'ตัวนี้ห้ามพลาด ใช้หมดไป 3 ขวด!',
        x: 540, y: 840, fontFamily: font, fontSize: 34, fontWeight: '600',
        color: '#FFFFFF', bgStyle: 'highlighter', bgColor: '#9C523B', bgOpacity: 0.84, bgPadX: 20, bgPadY: 8, bgRadius: 10
      });
    }
    state.layers.push(layer);
    setMode('select');
    selectLayer(layer.id);
    pushHistory();
  }

  function duplicateSelected() {
    const sel = getSelectedLayer();
    if (!sel) return;
    const copy = JSON.parse(JSON.stringify(sel));
    delete copy._bounds;
    copy.id = uid(copy.type === 'text' ? 'txt' : 'shp');
    copy.x += 28;
    copy.y += 28;
    copy.name = copy.name + ' (สำเนา)';
    state.layers.push(copy);
    selectLayer(copy.id);
    pushHistory();
    showToast('คัดลอกเลเยอร์แล้ว');
  }

  function deleteLayerById(id) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx < 0) return;
    state.layers.splice(idx, 1);
    if (state.selectedId === id) state.selectedId = null;
    pushHistory();
    renderLayersPanel();
    syncInspector();
    render();
  }

  function moveLayerOrder(id, dir) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= state.layers.length) return;
    const [item] = state.layers.splice(idx, 1);
    state.layers.splice(target, 0, item);
    pushHistory();
    renderLayersPanel();
    render();
  }

  // ==================== PRESETS & PALETTES ====================
  function applyPreset(presetId) {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    state.activePresetId = presetId;
    if (!state.photo.img && p.backdrop) {
      state.backdropId = p.backdrop;
    }
    state.layers = p.build();
    state.selectedId = state.layers.length ? state.layers[state.layers.length - 1].id : null;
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
    state.layers.forEach((l) => {
      if (l.type === 'shape' || l.type === 'freehand') {
        l.strokeColor = pal.primary;
        if (l.haloWidth > 0) l.haloColor = pal.halo;
      } else if (l.type === 'text') {
        if (l.bgStyle === 'glass' || l.bgStyle === 'pill') {
          l.color = pal.primary === '#FFFFFF' ? '#3A2E28' : pal.primary;
        } else if (l.bgStyle === 'highlighter') {
          l.bgColor = pal.accent;
          l.color = '#241B17';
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

    // Render custom font pills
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
    state.layers.forEach((l) => {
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
        state.photo.img = img;
        state.photo.dataUrl = ev.target.result;
        state.photo.zoom = 100;
        state.photo.offX = 0;
        state.photo.offY = 0;
        syncPhotoAndBgUI();
        render();
        showToast('ใส่รูปโต๊ะสกินแคร์เรียบร้อย!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==================== UI BUILDERS ====================
  function renderPresetsList() {
    const container = $('presetList');
    container.innerHTML = '';
    PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-card' + (state.activePresetId === p.id ? ' active' : '');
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
      const thumb = Shapes.renderShapeThumbnail(s.id, 54, '#F4E8DA');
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
    grid.innerHTML = '';
    BACKDROPS.forEach((bd) => {
      const btn = document.createElement('button');
      btn.className = 'backdrop-btn' + (state.backdropId === bd.id ? ' active' : '');
      btn.innerHTML = `
        <span class="backdrop-swatch" style="background:linear-gradient(135deg,${bd.bg1},${bd.bg2})"></span>
        <span>${bd.name}</span>
      `;
      btn.addEventListener('click', () => {
        state.backdropId = bd.id;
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
    const list = $('layerList');
    $('layerCount').textContent = state.layers.length;
    list.innerHTML = '';

    // Display top layer first
    for (let i = state.layers.length - 1; i >= 0; i--) {
      const l = state.layers[i];
      const row = document.createElement('div');
      row.className = 'layer-item' + (l.id === state.selectedId ? ' selected' : '') + (l.visible === false ? ' hidden-layer' : '');
      const icon = l.type === 'text' ? 'Aa' : (l.type === 'freehand' ? '✏️' : '〰️');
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
    const quickEl = $('inspectorQuickActions');

    if (!sel) {
      $('inspectorTitle').textContent = 'ปรับแต่งองค์ประกอบ';
      emptyEl.style.display = 'block';
      txtEl.style.display = 'none';
      shpEl.style.display = 'none';
      quickEl.style.display = 'none';
      return;
    }

    quickEl.style.display = 'flex';
    emptyEl.style.display = 'none';

    if (sel.type === 'text') {
      $('inspectorTitle').textContent = 'ปรับแต่งข้อความ & ฟอนต์';
      txtEl.style.display = 'flex';
      shpEl.style.display = 'none';

      $('inpTextContent').value = sel.text || '';
      // Ensure current font exists in select
      const fontSel = $('inpFontFamily');
      if (!Array.from(fontSel.options).some((o) => o.value === sel.fontFamily)) {
        state.customFonts.unshift({ label: sel.fontFamily, family: sel.fontFamily });
        populateFontSelects();
      }
      fontSel.value = sel.fontFamily || 'LINESeedTH';
      $('inpFontSize').value = sel.fontSize || 44;
      $('inpFontSizeVal').textContent = sel.fontSize || 44;
      $('inpFontWeight').value = String(sel.fontWeight || '700');
      $('inpTextRole').value = sel.role || 'body';
      $('btnToggleItalic').classList.toggle('active', sel.fontStyle === 'italic');
      document.querySelectorAll('[data-align]').forEach((b) => {
        b.classList.toggle('active', b.dataset.align === (sel.align || 'center'));
      });
      $('inpLetterSp').value = sel.letterSpacing || 0;
      $('inpLetterSpVal').textContent = sel.letterSpacing || 0;
      $('inpLineH').value = sel.lineHeight || 1.32;
      $('inpLineHVal').textContent = Number(sel.lineHeight || 1.32).toFixed(2);
      $('inpTextColor').value = sel.color || '#FFFFFF';
      $('inpTextBgStyle').value = sel.bgStyle || 'none';
      $('inpTextBgColor').value = sel.bgColor || '#FFFFFF';
      $('inpTextBgOpacity').value = Math.round((sel.bgOpacity ?? 0.85) * 100);
      $('inpTextStrokeColor').value = sel.strokeColor || '#2C231E';
      $('inpTextStrokeW').value = sel.strokeWidth || 0;
      $('inpTextStrokeVal').textContent = sel.strokeWidth || 0;
      $('inpTextShadow').value = sel.shadowBlur || 0;
      $('inpTextShadowVal').textContent = sel.shadowBlur || 0;
      $('inpTextRot').value = sel.rotation || 0;
      $('inpTextRotVal').textContent = `${sel.rotation || 0}°`;
      $('inpTextOp').value = Math.round((sel.opacity ?? 1) * 100);
      $('inpTextOpVal').textContent = `${Math.round((sel.opacity ?? 1) * 100)}%`;
    } else {
      $('inspectorTitle').textContent = sel.type === 'freehand' ? 'ปรับแต่งเส้นวาดมือ' : `ปรับแต่งลายเส้น: ${sel.name}`;
      txtEl.style.display = 'none';
      shpEl.style.display = 'flex';

      $('inpStrokeColor').value = sel.strokeColor || '#FFFFFF';
      $('inpStrokeW').value = sel.strokeWidth || 4;
      $('inpStrokeWVal').textContent = `${sel.strokeWidth || 4}px`;
      $('inpLineStyle').value = sel.lineStyle || 'solid';
      $('inpSketchDouble').checked = Boolean(sel.sketchDouble);
      $('inpHaloColor').value = sel.haloColor || '#2C231E';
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

      // Dynamic parameter (stars / score ring)
      const def = sel.type === 'shape' ? Shapes.MAP[sel.shapeId] : null;
      if (def && def.supportsParam) {
        const p = def.supportsParam;
        $('shapeParamRow').style.display = 'flex';
        $('shapeParamLabel').textContent = p.label;
        const inp = $('inpShapeParam');
        inp.min = p.min;
        inp.max = p.max;
        inp.step = p.step;
        const val = sel.paramValue ?? p.defaultValue;
        inp.value = val;
        $('shapeParamVal').textContent = `${val}${p.suffix || ''}`;
      } else {
        $('shapeParamRow').style.display = 'none';
      }
    }
  }

  function syncPhotoAndBgUI() {
    const hasPhoto = Boolean(state.photo.img);
    $('photoControls').style.display = hasPhoto ? 'flex' : 'none';
    $('btnRemovePhoto').style.display = hasPhoto ? 'inline-flex' : 'none';
    $('btnFitCover').classList.toggle('active', state.photo.fit === 'cover');
    $('btnFitContain').classList.toggle('active', state.photo.fit === 'contain');
    $('bgZoom').value = state.photo.zoom; $('bgZoomVal').textContent = `${state.photo.zoom}%`;
    $('bgOffX').value = state.photo.offX; $('bgOffXVal').textContent = state.photo.offX;
    $('bgOffY').value = state.photo.offY; $('bgOffYVal').textContent = state.photo.offY;
    $('bgBright').value = state.photo.bright; $('bgBrightVal').textContent = `${state.photo.bright}%`;
    $('bgContrast').value = state.photo.contrast; $('bgContrastVal').textContent = `${state.photo.contrast}%`;
    $('bgWarmth').value = state.photo.warmth; $('bgWarmthVal').textContent = state.photo.warmth;
    $('bgSat').value = state.photo.sat; $('bgSatVal').textContent = `${state.photo.sat}%`;
    $('bgFade').value = state.photo.fade; $('bgFadeVal').textContent = `${state.photo.fade}%`;
    $('scrimTop').value = state.scrimTop; $('scrimTopVal').textContent = `${state.scrimTop}%`;
    $('scrimBot').value = state.scrimBot; $('scrimBotVal').textContent = `${state.scrimBot}%`;
    $('scrimTone').value = state.scrimTone;
    $('bgGrain').value = state.grain; $('grainVal').textContent = `${state.grain}%`;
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
  function exportImage(format) {
    const out = document.createElement('canvas');
    out.width = CANVAS_W;
    out.height = CANVAS_H;
    const octx = out.getContext('2d');
    renderScene(octx, true);

    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const filename = `skincare-review-1080x1350-${stamp}.${ext}`;

    const trigger = (url, revoke) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`บันทึกภาพ ${ext.toUpperCase()} (1080×1350) แล้ว!`);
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

  function saveProjectJson() {
    const payload = {
      version: 1,
      canvas: { width: CANVAS_W, height: CANVAS_H },
      backdropId: state.backdropId,
      scrimTop: state.scrimTop,
      scrimBot: state.scrimBot,
      scrimTone: state.scrimTone,
      grain: state.grain,
      photoSettings: {
        fit: state.photo.fit,
        zoom: state.photo.zoom,
        offX: state.photo.offX,
        offY: state.photo.offY,
        bright: state.photo.bright,
        contrast: state.photo.contrast,
        warmth: state.photo.warmth,
        sat: state.photo.sat,
        fade: state.photo.fade
      },
      customFonts: state.customFonts,
      layers: state.layers.map((l) => {
        const c = { ...l };
        delete c._bounds;
        return c;
      })
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skincare-review-template.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('บันทึกไฟล์เทมเพลต JSON แล้ว');
  }

  function loadProjectJson(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        state.backdropId = data.backdropId || 'warm-cream';
        state.scrimTop = data.scrimTop ?? 24;
        state.scrimBot = data.scrimBot ?? 24;
        state.scrimTone = data.scrimTone || 'dark';
        state.grain = data.grain ?? 6;
        if (data.photoSettings) Object.assign(state.photo, data.photoSettings);
        if (Array.isArray(data.customFonts)) {
          data.customFonts.forEach((f) => {
            if (!state.customFonts.some((x) => x.family === f.family)) state.customFonts.push(f);
          });
          populateFontSelects();
        }
        state.layers = Array.isArray(data.layers) ? data.layers : [];
        state.selectedId = null;
        pushHistory();
        syncPhotoAndBgUI();
        renderLayersPanel();
        syncInspector();
        render();
        showToast('โหลดเทมเพลต JSON เรียบร้อย!');
      } catch (err) {
        console.error(err);
        showToast('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        $(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    // Topbar actions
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
    $('btnSaveJson').addEventListener('click', saveProjectJson);
    $('btnLoadJson').addEventListener('click', () => $('jsonFileInput').click());
    $('btnExportPng').addEventListener('click', () => exportImage('png'));
    $('btnExportJpg').addEventListener('click', () => exportImage('jpg'));

    // Hidden inputs
    $('photoFileInput').addEventListener('change', (e) => {
      if (e.target.files[0]) loadPhotoFile(e.target.files[0]);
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

    // Text tab actions
    $('btnAddHeadline').addEventListener('click', () => addTextPreset('headline'));
    $('btnAddNote').addEventListener('click', () => addTextPreset('note'));
    $('btnAddGlassCard').addEventListener('click', () => addTextPreset('glass'));
    $('btnAddPillTag').addEventListener('click', () => addTextPreset('pill'));
    $('btnAddHighlight').addEventListener('click', () => addTextPreset('highlight'));

    $('btnUploadFont').addEventListener('click', () => $('fontFileInput').click());
    $('btnInlineUploadFont').addEventListener('click', () => $('fontFileInput').click());
    $('btnAddSystemFont').addEventListener('click', addSystemFontName);
    $('systemFontInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addSystemFontName(); });

    $('btnApplyFontHeadline').addEventListener('click', () => applyGlobalFont('headline'));
    $('btnApplyFontBody').addEventListener('click', () => applyGlobalFont('body'));
    $('btnApplyFontAll').addEventListener('click', () => applyGlobalFont('all'));

    // Photo dropzone & drag onto canvas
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
      state.photo.img = null;
      state.photo.dataUrl = null;
      syncPhotoAndBgUI();
      render();
      showToast('นำรูปพื้นหลังออกแล้ว');
    });

    $('btnFitCover').addEventListener('click', () => { state.photo.fit = 'cover'; syncPhotoAndBgUI(); render(); });
    $('btnFitContain').addEventListener('click', () => { state.photo.fit = 'contain'; syncPhotoAndBgUI(); render(); });

    const bindPhotoSlider = (id, key, valId, suffix) => {
      $(id).addEventListener('input', (e) => {
        state.photo[key] = parseFloat(e.target.value);
        $(valId).textContent = `${state.photo[key]}${suffix || ''}`;
        render();
      });
    };
    bindPhotoSlider('bgZoom', 'zoom', 'bgZoomVal', '%');
    bindPhotoSlider('bgOffX', 'offX', 'bgOffXVal', '');
    bindPhotoSlider('bgOffY', 'offY', 'bgOffYVal', '');
    bindPhotoSlider('bgBright', 'bright', 'bgBrightVal', '%');
    bindPhotoSlider('bgContrast', 'contrast', 'bgContrastVal', '%');
    bindPhotoSlider('bgWarmth', 'warmth', 'bgWarmthVal', '');
    bindPhotoSlider('bgSat', 'sat', 'bgSatVal', '%');
    bindPhotoSlider('bgFade', 'fade', 'bgFadeVal', '%');

    $('btnResetPhoto').addEventListener('click', () => {
      Object.assign(state.photo, { zoom: 100, offX: 0, offY: 0, bright: 100, contrast: 100, warmth: 0, sat: 100, fade: 0 });
      syncPhotoAndBgUI();
      render();
    });

    $('scrimTop').addEventListener('input', (e) => { state.scrimTop = parseInt(e.target.value, 10); $('scrimTopVal').textContent = `${state.scrimTop}%`; render(); });
    $('scrimBot').addEventListener('input', (e) => { state.scrimBot = parseInt(e.target.value, 10); $('scrimBotVal').textContent = `${state.scrimBot}%`; render(); });
    $('scrimTone').addEventListener('change', (e) => { state.scrimTone = e.target.value; pushHistory(); render(); });
    $('bgGrain').addEventListener('input', (e) => { state.grain = parseInt(e.target.value, 10); $('grainVal').textContent = `${state.grain}%`; render(); });

    // Zoom controls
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
      if (!state.layers.length) return;
      state.layers = [];
      state.selectedId = null;
      pushHistory();
      renderLayersPanel();
      syncInspector();
      render();
      showToast('ล้างของตกแต่งทั้งหมดแล้ว');
    });

    // Text Inspector bindings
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

    // Shape / Freehand Inspector bindings
    const updateSelShape = (fn, commit) => {
      const sel = getSelectedLayer();
      if (!sel || sel.type === 'text') return;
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

    // Modal controls
    $('btnModalCancel').addEventListener('click', () => closeTextModal(false));
    $('btnModalSave').addEventListener('click', () => closeTextModal(true));
    $('modalTextInput').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') closeTextModal(true);
      else if (e.key === 'Escape') closeTextModal(false);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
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
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteLayerById(sel.id);
        return;
      }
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
    renderPresetsList();
    renderPaletteGrid();
    renderShapeLibrary();
    renderBackdropGrid();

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
      if (sel && sel.type !== 'text') {
        sel.strokeColor = hex;
        $('inpStrokeColor').value = hex;
        pushHistory();
        render();
      }
    });

    bindEvents();

    // Try restoring saved draft or load default Skincare Desk Callout preset
    let restored = false;
    try {
      const draft = localStorage.getItem(STORAGE_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed && Array.isArray(parsed.layers) && parsed.layers.length > 0) {
          restoreHistorySnapshot(draft);
          history.stack = [draft];
          history.index = 0;
          updateUndoRedoButtons();
          restored = true;
        }
      }
    } catch (_) {
      // Ignore corrupt draft
    }

    if (!restored) {
      applyPreset('desk-callouts');
    }

    updateCanvasDisplaySize();

    // Re-render smoothly when Google Fonts or local LINE Seed TH finishes loading
    if (document.fonts) {
      document.fonts.ready.then(render);
      document.fonts.addEventListener('loadingdone', render);
    }
  }

  init();
})();
