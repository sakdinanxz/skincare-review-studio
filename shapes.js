/* ============================================================================
 * Skincare Desk Review Studio — Vector Line-Art & Cute Doodle Sticker Library
 * 58 Bespoke Shapes (100% Canvas 2D vectors, crisp at 1080x1350)
 * ============================================================================ */

(function (global) {
  'use strict';

  const SHAPE_CATEGORIES = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'doodles', label: 'สติกเกอร์ป๊อป' },
    { id: 'arrows', label: 'ลูกศรชี้จุด' },
    { id: 'frames', label: 'กรอบ & วงเน้น' },
    { id: 'lines', label: 'เส้นคั่น' },
    { id: 'skincare', label: 'สกินแคร์ & รีวิว' }
  ];

  // Helper: 4-point sparkle
  function pathSparkle(ctx, cx, cy, r) {
    const inner = r * 0.22;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + inner * 0.4, cy - inner * 0.4, cx + r, cy);
    ctx.quadraticCurveTo(cx + inner * 0.4, cy + inner * 0.4, cx, cy + r);
    ctx.quadraticCurveTo(cx - inner * 0.4, cy + inner * 0.4, cx - r, cy);
    ctx.quadraticCurveTo(cx - inner * 0.4, cy - inner * 0.4, cx, cy - r);
    ctx.closePath();
  }

  // Helper: 5-point star
  function pathFiveStar(ctx, cx, cy, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  // Helper: open arrowhead
  function drawArrowHead(ctx, tipX, tipY, angle, size) {
    const spread = 0.52;
    ctx.beginPath();
    ctx.moveTo(tipX - Math.cos(angle - spread) * size, tipY - Math.sin(angle - spread) * size);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(tipX - Math.cos(angle + spread) * size, tipY - Math.sin(angle + spread) * size);
    ctx.stroke();
  }

  // Helper: rounded rect path
  function pathRoundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  const SHAPES = [
    // ==================== POP REVIEW DOODLES & STICKERS (FROM REF) ====================
    {
      id: 'doodle-coil',
      name: 'เส้นม้วนเกลียวป๊อป',
      category: 'doodles',
      defaultW: 190,
      defaultH: 135,
      defaultColor: '#FF4CA8',
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.44, h * 0.22);
        ctx.bezierCurveTo(-w * 0.48, -h * 0.26, -w * 0.08, -h * 0.26, -w * 0.14, h * 0.26);
        ctx.bezierCurveTo(-w * 0.18, h * 0.48, -w * 0.34, h * 0.34, -w * 0.24, -h * 0.04);
        ctx.bezierCurveTo(-w * 0.12, -h * 0.42, w * 0.22, -h * 0.34, w * 0.12, h * 0.12);
        ctx.bezierCurveTo(w * 0.06, h * 0.36, -w * 0.04, h * 0.18, w * 0.08, -h * 0.14);
        ctx.bezierCurveTo(w * 0.18, -h * 0.42, w * 0.36, -h * 0.42, w * 0.45, -h * 0.34);
        ctx.stroke();
      }
    },
    {
      id: 'doodle-spiral',
      name: 'ก้นหอยขดน่ารัก',
      category: 'doodles',
      defaultW: 115,
      defaultH: 115,
      defaultColor: '#1E56A0',
      draw(ctx, w, h) {
        const maxR = Math.min(w, h) * 0.44;
        const turns = 3.4;
        const steps = 110;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const a = t * turns * Math.PI * 2;
          const r = t * maxR;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    {
      id: 'doodle-burst-rays',
      name: 'แฉก 3 ขีดเน้นขวด',
      category: 'doodles',
      defaultW: 135,
      defaultH: 115,
      defaultColor: '#F5B82E',
      draw(ctx, w, h) {
        // 3 playful hand-drawn petal/ray strokes radiating from left-bottom
        const drawLoopRay = (x1, y1, cx1, cy1, x2, y2, cx2, cy2) => {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(cx1, cy1, x2, y2);
          ctx.quadraticCurveTo(cx2, cy2, x1, y1);
          ctx.stroke();
        };
        drawLoopRay(-w * 0.34, -h * 0.04, -w * 0.16, -h * 0.44, -w * 0.04, -h * 0.42, -w * 0.1, -h * 0.14);
        drawLoopRay(-w * 0.22, h * 0.12, w * 0.16, -h * 0.22, w * 0.28, -h * 0.1, w * 0.08, h * 0.14);
        drawLoopRay(-w * 0.18, h * 0.32, w * 0.26, h * 0.22, w * 0.4, h * 0.34, w * 0.12, h * 0.44);
      }
    },
    {
      id: 'doodle-crayon-star',
      name: 'ดาวสีเทียนป๊อป',
      category: 'doodles',
      defaultW: 135,
      defaultH: 135,
      defaultColor: '#F6BE2C',
      draw(ctx, w, h) {
        const r = Math.min(w, h) * 0.34;
        ctx.save();
        pathFiveStar(ctx, 0, 0, r, r * 0.48);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
        ctx.stroke();
        // Little pop dashes around the star
        const rays = 6;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
          ctx.lineTo(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    {
      id: 'doodle-cute-cluster',
      name: 'ชุดดูเดิลหัวใจ+วิ้ง',
      category: 'doodles',
      defaultW: 170,
      defaultH: 115,
      defaultColor: '#5DA6D8',
      draw(ctx, w, h) {
        // Little plus left
        ctx.beginPath();
        ctx.moveTo(-w * 0.38, -h * 0.06); ctx.lineTo(-w * 0.26, -h * 0.06);
        ctx.moveTo(-w * 0.32, -h * 0.16); ctx.lineTo(-w * 0.32, h * 0.04);
        ctx.stroke();
        // Little heart top-center
        ctx.save();
        ctx.translate(0, -h * 0.14);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.2);
        ctx.bezierCurveTo(-w * 0.16, 0, -w * 0.14, -h * 0.22, 0, -h * 0.08);
        ctx.bezierCurveTo(w * 0.14, -h * 0.22, w * 0.16, 0, 0, h * 0.2);
        ctx.stroke();
        ctx.restore();
        // Little swirl bottom-left
        ctx.beginPath();
        ctx.arc(-w * 0.08, h * 0.24, Math.min(w, h) * 0.14, 0, Math.PI * 1.8);
        ctx.stroke();
        // Cute tilted heart right
        ctx.save();
        ctx.translate(w * 0.3, h * 0.12);
        ctx.rotate(0.22);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.18);
        ctx.bezierCurveTo(-w * 0.14, 0, -w * 0.12, -h * 0.2, 0, -h * 0.06);
        ctx.bezierCurveTo(w * 0.12, -h * 0.2, w * 0.14, 0, 0, h * 0.18);
        ctx.stroke();
        ctx.restore();
      }
    },
    {
      id: 'doodle-bow',
      name: 'โบว์ริบบิ้นน่ารัก',
      category: 'doodles',
      defaultW: 140,
      defaultH: 105,
      defaultColor: '#6AAAD6',
      draw(ctx, w, h) {
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        // Left bow loop
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-w * 0.36, -h * 0.45, -w * 0.5, h * 0.22, -w * 0.04, h * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Right bow loop
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(w * 0.36, -h * 0.45, w * 0.5, h * 0.22, w * 0.04, h * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Ribbon tails
        ctx.beginPath();
        ctx.moveTo(-w * 0.04, h * 0.06);
        ctx.quadraticCurveTo(-w * 0.24, h * 0.28, -w * 0.32, h * 0.44);
        ctx.lineTo(-w * 0.12, h * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w * 0.04, h * 0.06);
        ctx.quadraticCurveTo(w * 0.24, h * 0.28, w * 0.32, h * 0.44);
        ctx.lineTo(w * 0.12, h * 0.36);
        ctx.closePath();
        ctx.fill();
        // Center knot highlight
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    {
      id: 'doodle-eyes',
      name: 'ตาแอบมองน่ารัก',
      category: 'doodles',
      defaultW: 140,
      defaultH: 96,
      defaultColor: '#2B221E',
      draw(ctx, w, h) {
        const drawEye = (cx, cy) => {
          ctx.save();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(cx, cy, w * 0.2, h * 0.38, -0.06, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Pupil looking left-down
          ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath();
          ctx.ellipse(cx - w * 0.06, cy + h * 0.04, w * 0.1, h * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
          // Catchlight
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx - w * 0.09, cy - h * 0.04, Math.max(2, w * 0.03), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        drawEye(-w * 0.23, -h * 0.02);
        drawEye(w * 0.22, h * 0.04);
      }
    },
    {
      id: 'doodle-pointer-hand',
      name: 'มือกดติดตาม Follow',
      category: 'doodles',
      defaultW: 105,
      defaultH: 120,
      defaultColor: '#181818',
      draw(ctx, w, h) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        // Cute cartoon click hand
        ctx.beginPath();
        ctx.moveTo(-w * 0.12, -h * 0.42);
        ctx.lineTo(w * 0.04, -h * 0.42);
        ctx.lineTo(w * 0.04, -h * 0.04);
        ctx.lineTo(w * 0.16, -h * 0.08);
        ctx.lineTo(w * 0.16, h * 0.02);
        ctx.lineTo(w * 0.28, -h * 0.02);
        ctx.lineTo(w * 0.28, h * 0.08);
        ctx.lineTo(w * 0.36, h * 0.06);
        ctx.lineTo(w * 0.36, h * 0.34);
        ctx.quadraticCurveTo(w * 0.36, h * 0.44, w * 0.18, h * 0.44);
        ctx.lineTo(-w * 0.14, h * 0.44);
        ctx.quadraticCurveTo(-w * 0.26, h * 0.44, -w * 0.34, h * 0.22);
        ctx.lineTo(-w * 0.38, h * 0.06);
        ctx.quadraticCurveTo(-w * 0.38, -h * 0.04, -w * 0.24, 0);
        ctx.lineTo(-w * 0.12, h * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Click rays at fingertip
        ctx.beginPath();
        ctx.moveTo(-w * 0.26, -h * 0.36); ctx.lineTo(-w * 0.38, -h * 0.46);
        ctx.moveTo(-w * 0.04, -h * 0.46); ctx.lineTo(-w * 0.04, -h * 0.54);
        ctx.moveTo(w * 0.18, -h * 0.36); ctx.lineTo(w * 0.3, -h * 0.46);
        ctx.stroke();
        ctx.restore();
      }
    },
    {
      id: 'doodle-sparkle-fill',
      name: 'ดาววิ้งทึบป๊อป',
      category: 'doodles',
      defaultW: 120,
      defaultH: 120,
      defaultColor: '#FFD046',
      draw(ctx, w, h) {
        const s = Math.min(w, h);
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        pathSparkle(ctx, -s * 0.08, 0, s * 0.34);
        ctx.fill();
        pathSparkle(ctx, s * 0.28, -s * 0.26, s * 0.17);
        ctx.fill();
        pathSparkle(ctx, s * 0.24, s * 0.26, s * 0.15);
        ctx.fill();
        ctx.restore();
      }
    },
    {
      id: 'doodle-heart-fill',
      name: 'หัวใจป๊อปมีเงา',
      category: 'doodles',
      defaultW: 110,
      defaultH: 100,
      defaultColor: '#FF6EA8',
      draw(ctx, w, h) {
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.38);
        ctx.bezierCurveTo(-w * 0.52, h * 0.04, -w * 0.48, -h * 0.42, -w * 0.18, -h * 0.38);
        ctx.bezierCurveTo(-w * 0.04, -h * 0.36, 0, -h * 0.22, 0, -h * 0.16);
        ctx.bezierCurveTo(0, -h * 0.22, w * 0.06, -h * 0.38, w * 0.2, -h * 0.38);
        ctx.bezierCurveTo(w * 0.5, -h * 0.38, w * 0.5, h * 0.04, 0, h * 0.38);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute white shine dot
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(-w * 0.2, -h * 0.15, w * 0.07, h * 0.11, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    {
      id: 'doodle-badge-star',
      name: 'ตราประทับแนะนำ',
      category: 'doodles',
      defaultW: 170,
      defaultH: 170,
      defaultColor: '#5DA6D8',
      draw(ctx, w, h, opts) {
        const spikes = 16;
        const outerR = Math.min(w, h) * 0.45;
        const innerR = outerR * 0.84;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i / (spikes * 2)) * Math.PI * 2;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'doodle-swirl-tail',
      name: 'ขดหางหยิกจิ๋ว',
      category: 'doodles',
      defaultW: 90,
      defaultH: 110,
      defaultColor: '#F5C443',
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, -h * 0.42);
        ctx.bezierCurveTo(w * 0.36, -h * 0.34, w * 0.36, h * 0.02, -w * 0.14, 0);
        ctx.bezierCurveTo(-w * 0.34, 0, -w * 0.26, -h * 0.18, 0, -h * 0.14);
        ctx.bezierCurveTo(w * 0.34, -h * 0.08, w * 0.34, h * 0.34, -w * 0.16, h * 0.42);
        ctx.stroke();
      }
    },

    // ==================== ARROWS & POINTERS ====================
    {
      id: 'arrow-curve-right',
      name: 'ลูกศรโค้งขวา',
      category: 'arrows',
      defaultW: 210,
      defaultH: 130,
      draw(ctx, w, h) {
        const x1 = -w * 0.44, y1 = -h * 0.34;
        const cx = w * 0.14, cy = -h * 0.42;
        const x2 = w * 0.42, y2 = h * 0.34;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        const angle = Math.atan2(y2 - cy, x2 - cx);
        drawArrowHead(ctx, x2, y2, angle, Math.min(w, h) * 0.22);
      }
    },
    {
      id: 'arrow-curve-left',
      name: 'ลูกศรโค้งซ้าย',
      category: 'arrows',
      defaultW: 210,
      defaultH: 130,
      draw(ctx, w, h) {
        const x1 = w * 0.44, y1 = -h * 0.34;
        const cx = -w * 0.14, cy = -h * 0.42;
        const x2 = -w * 0.42, y2 = h * 0.34;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        const angle = Math.atan2(y2 - cy, x2 - cx);
        drawArrowHead(ctx, x2, y2, angle, Math.min(w, h) * 0.22);
      }
    },
    {
      id: 'arrow-curve-up',
      name: 'ลูกศรโค้งขึ้น',
      category: 'arrows',
      defaultW: 200,
      defaultH: 130,
      draw(ctx, w, h) {
        const x1 = -w * 0.44, y1 = h * 0.35;
        const cx = -w * 0.12, cy = -h * 0.42;
        const x2 = w * 0.42, y2 = -h * 0.28;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        const angle = Math.atan2(y2 - cy, x2 - cx);
        drawArrowHead(ctx, x2, y2, angle, Math.min(w, h) * 0.22);
      }
    },
    {
      id: 'arrow-loopy',
      name: 'ลูกศรม้วนหาง',
      category: 'arrows',
      defaultW: 230,
      defaultH: 150,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.45, -h * 0.25);
        ctx.bezierCurveTo(-w * 0.1, -h * 0.48, w * 0.16, h * 0.12, -w * 0.08, h * 0.18);
        ctx.bezierCurveTo(-w * 0.24, h * 0.22, -w * 0.16, -h * 0.16, w * 0.08, -h * 0.04);
        ctx.bezierCurveTo(w * 0.26, h * 0.05, w * 0.34, h * 0.22, w * 0.42, h * 0.36);
        ctx.stroke();
        const angle = Math.atan2(h * 0.14, w * 0.08);
        drawArrowHead(ctx, w * 0.42, h * 0.36, angle, Math.min(w, h) * 0.2);
      }
    },
    {
      id: 'arrow-s-curve',
      name: 'ลูกศรโค้งตัว S',
      category: 'arrows',
      defaultW: 220,
      defaultH: 130,
      draw(ctx, w, h) {
        const x1 = -w * 0.44, y1 = -h * 0.32;
        const x2 = w * 0.43, y2 = h * 0.32;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(w * 0.08, -h * 0.55, -w * 0.08, h * 0.55, x2, y2);
        ctx.stroke();
        const angle = Math.atan2(y2 - h * 0.55, x2 - (-w * 0.08));
        drawArrowHead(ctx, x2, y2, angle, Math.min(w, h) * 0.21);
      }
    },
    {
      id: 'arrow-straight',
      name: 'ลูกศรเส้นตรง',
      category: 'arrows',
      defaultW: 220,
      defaultH: 60,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.45, 0);
        ctx.lineTo(w * 0.42, 0);
        ctx.stroke();
        drawArrowHead(ctx, w * 0.42, 0, 0, Math.min(w * 0.14, h * 0.42));
      }
    },
    {
      id: 'arrow-dashed-dot',
      name: 'เส้นประชี้จุด',
      category: 'arrows',
      defaultW: 240,
      defaultH: 100,
      draw(ctx, w, h) {
        const x1 = -w * 0.42, y1 = -h * 0.2;
        const cx = 0, cy = -h * 0.34;
        const x2 = w * 0.4, y2 = h * 0.26;
        ctx.save();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(x1, y1, Math.max(4, Math.min(w, h) * 0.065), 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
        ctx.restore();

        ctx.save();
        const prevDash = ctx.getLineDash();
        if (!prevDash || prevDash.length === 0) {
          ctx.setLineDash([Math.max(8, ctx.lineWidth * 2.5), Math.max(8, ctx.lineWidth * 2.2)]);
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.setLineDash([]);
        const angle = Math.atan2(y2 - cy, x2 - cx);
        drawArrowHead(ctx, x2, y2, angle, Math.min(w, h) * 0.24);
        ctx.restore();
      }
    },
    {
      id: 'arrow-elbow',
      name: 'เส้นชี้หักมุม Editorial',
      category: 'arrows',
      defaultW: 250,
      defaultH: 110,
      draw(ctx, w, h) {
        const x1 = -w * 0.44, y1 = h * 0.34;
        const mx = -w * 0.14, my = -h * 0.26;
        const x2 = w * 0.44, y2 = -h * 0.26;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(mx, my);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.save();
        ctx.setLineDash([]);
        const r = Math.max(4.5, Math.min(w, h) * 0.06);
        ctx.beginPath();
        ctx.arc(x1, y1, r, 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x1, y1, r * 2.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },
    {
      id: 'arrow-double',
      name: 'ลูกศรสองทาง',
      category: 'arrows',
      defaultW: 230,
      defaultH: 80,
      draw(ctx, w, h) {
        const x1 = -w * 0.42, y1 = h * 0.12;
        const cx = 0, cy = -h * 0.4;
        const x2 = w * 0.42, y2 = h * 0.12;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        const head = Math.min(w, h) * 0.24;
        drawArrowHead(ctx, x2, y2, Math.atan2(y2 - cy, x2 - cx), head);
        drawArrowHead(ctx, x1, y1, Math.atan2(y1 - cy, x1 - cx), head);
      }
    },
    {
      id: 'brace-curly',
      name: 'ปีกการวบเซ็ต',
      category: 'arrows',
      defaultW: 260,
      defaultH: 70,
      draw(ctx, w, h) {
        const top = -h * 0.35;
        const mid = 0;
        const bot = h * 0.38;
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, top);
        ctx.quadraticCurveTo(-w * 0.46, mid, -w * 0.34, mid);
        ctx.lineTo(-w * 0.08, mid);
        ctx.quadraticCurveTo(0, mid, 0, bot);
        ctx.quadraticCurveTo(0, mid, w * 0.08, mid);
        ctx.lineTo(w * 0.34, mid);
        ctx.quadraticCurveTo(w * 0.46, mid, w * 0.46, top);
        ctx.stroke();
      }
    },

    // ==================== FRAMES & CIRCLES ====================
    {
      id: 'circle-oval',
      name: 'วงรีวาดมือเน้นขวด',
      category: 'frames',
      defaultW: 280,
      defaultH: 210,
      draw(ctx, w, h, opts) {
        const rx = w * 0.45, ry = h * 0.43;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.2, -ry * 0.96);
        ctx.bezierCurveTo(rx * 0.72, -ry * 1.06, rx * 1.05, -ry * 0.42, rx * 0.98, ry * 0.08);
        ctx.bezierCurveTo(rx * 0.92, ry * 0.68, rx * 0.46, ry * 1.02, -rx * 0.08, ry * 0.98);
        ctx.bezierCurveTo(-rx * 0.72, ry * 0.94, -rx * 1.04, ry * 0.46, -rx * 0.98, -ry * 0.12);
        ctx.bezierCurveTo(-rx * 0.92, -ry * 0.68, -rx * 0.44, -ry * 0.98, rx * 0.16, -ry * 0.88);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'circle-double',
      name: 'วงกลมขีดซ้ำ 2 รอบ',
      category: 'frames',
      defaultW: 240,
      defaultH: 240,
      draw(ctx, w, h, opts) {
        const rx = w * 0.43, ry = h * 0.43;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, -0.06, 0, Math.PI * 2);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w * 0.015, -h * 0.01, rx * 0.94, ry * 1.03, 0.1, 0.2, Math.PI * 2.12);
        ctx.stroke();
      }
    },
    {
      id: 'frame-arch',
      name: 'กรอบซุ้มโค้งเกาหลี',
      category: 'frames',
      defaultW: 380,
      defaultH: 520,
      draw(ctx, w, h, opts) {
        const x = -w * 0.46, y = -h * 0.46;
        const fw = w * 0.92, fh = h * 0.92;
        const r = fw / 2;
        ctx.beginPath();
        ctx.moveTo(x, y + fh);
        ctx.lineTo(x, y + r);
        ctx.arc(0, y + r, r, Math.PI, 0, false);
        ctx.lineTo(x + fw, y + fh);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'frame-polaroid',
      name: 'กรอบโพลารอยด์',
      category: 'frames',
      defaultW: 380,
      defaultH: 460,
      draw(ctx, w, h, opts) {
        const ox = -w * 0.46, oy = -h * 0.46, ow = w * 0.92, oh = h * 0.92;
        pathRoundRect(ctx, ox, oy, ow, oh, 8);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        const pad = ow * 0.075;
        ctx.strokeRect(ox + pad, oy + pad, ow - pad * 2, oh * 0.72);
      }
    },
    {
      id: 'frame-box-rounded',
      name: 'กรอบกล่องมินิมอล',
      category: 'frames',
      defaultW: 360,
      defaultH: 180,
      draw(ctx, w, h, opts) {
        pathRoundRect(ctx, -w * 0.46, -h * 0.46, w * 0.92, h * 0.92, Math.min(w, h) * 0.14);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'frame-double-border',
      name: 'กรอบเส้นคู่นิตยสาร',
      category: 'frames',
      defaultW: 960,
      defaultH: 1230,
      draw(ctx, w, h, opts) {
        const ox = -w * 0.48, oy = -h * 0.48, ow = w * 0.96, oh = h * 0.96;
        ctx.beginPath();
        ctx.rect(ox, oy, ow, oh);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        const inset = Math.max(10, Math.min(w, h) * 0.02);
        ctx.strokeRect(ox + inset, oy + inset, ow - inset * 2, oh - inset * 2);
      }
    },
    {
      id: 'frame-scallop',
      name: 'กรอบคลื่นน่ารัก',
      category: 'frames',
      defaultW: 300,
      defaultH: 200,
      draw(ctx, w, h, opts) {
        const rx = w * 0.41, ry = h * 0.38;
        const bumps = 14;
        const amp = Math.min(w, h) * 0.045;
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const t = (i / 180) * Math.PI * 2;
          const wave = Math.abs(Math.sin((t * bumps) / 2)) * amp;
          const x = Math.cos(t) * (rx + wave);
          const y = Math.sin(t) * (ry + wave);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'frame-corners',
      name: 'มุมโฟกัส 4 มุม',
      category: 'frames',
      defaultW: 420,
      defaultH: 420,
      draw(ctx, w, h) {
        const x1 = -w * 0.46, y1 = -h * 0.46, x2 = w * 0.46, y2 = h * 0.46;
        const len = Math.min(w, h) * 0.16;
        ctx.beginPath();
        ctx.moveTo(x1, y1 + len); ctx.lineTo(x1, y1); ctx.lineTo(x1 + len, y1);
        ctx.moveTo(x2 - len, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + len);
        ctx.moveTo(x2, y2 - len); ctx.lineTo(x2, y2); ctx.lineTo(x2 - len, y2);
        ctx.moveTo(x1 + len, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y2 - len);
        ctx.stroke();
      }
    },
    {
      id: 'washi-tape',
      name: 'เทปแปะ Washi Tape',
      category: 'frames',
      defaultW: 220,
      defaultH: 64,
      draw(ctx, w, h, opts) {
        const x1 = -w * 0.46, x2 = w * 0.46;
        const y1 = -h * 0.36, y2 = h * 0.36;
        const zig = w * 0.03;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y1);
        ctx.lineTo(x2 - zig, y1 + (y2 - y1) * 0.25);
        ctx.lineTo(x2, y1 + (y2 - y1) * 0.5);
        ctx.lineTo(x2 - zig, y1 + (y2 - y1) * 0.75);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x1, y2);
        ctx.lineTo(x1 + zig, y1 + (y2 - y1) * 0.75);
        ctx.lineTo(x1, y1 + (y2 - y1) * 0.5);
        ctx.lineTo(x1 + zig, y1 + (y2 - y1) * 0.25);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha *= 0.35;
        ctx.beginPath();
        for (let sx = x1 + w * 0.14; sx < x2 - w * 0.08; sx += w * 0.12) {
          ctx.moveTo(sx, y1 + 4);
          ctx.lineTo(sx - h * 0.32, y2 - 4);
        }
        ctx.stroke();
        ctx.restore();
      }
    },
    {
      id: 'pill-outline',
      name: 'ป้ายแคปซูล',
      category: 'frames',
      defaultW: 260,
      defaultH: 84,
      draw(ctx, w, h, opts) {
        pathRoundRect(ctx, -w * 0.46, -h * 0.42, w * 0.92, h * 0.84, h * 0.42);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'speech-bubble',
      name: 'กรอบคำพูดรีวิว',
      category: 'frames',
      defaultW: 320,
      defaultH: 190,
      draw(ctx, w, h, opts) {
        const l = -w * 0.45, r = w * 0.45, t = -h * 0.44, b = h * 0.22;
        const rad = Math.min(w, h) * 0.16;
        ctx.beginPath();
        ctx.moveTo(l + rad, t);
        ctx.lineTo(r - rad, t);
        ctx.quadraticCurveTo(r, t, r, t + rad);
        ctx.lineTo(r, b - rad);
        ctx.quadraticCurveTo(r, b, r - rad, b);
        ctx.lineTo(-w * 0.08, b);
        ctx.lineTo(-w * 0.25, h * 0.45);
        ctx.lineTo(-w * 0.22, b);
        ctx.lineTo(l + rad, b);
        ctx.quadraticCurveTo(l, b, l, b - rad);
        ctx.lineTo(l, t + rad);
        ctx.quadraticCurveTo(l, t, l + rad, t);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'thought-cloud',
      name: 'ก้อนเมฆโน้ต',
      category: 'frames',
      defaultW: 300,
      defaultH: 185,
      draw(ctx, w, h, opts) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.28, h * 0.24);
        ctx.bezierCurveTo(-w * 0.48, h * 0.24, -w * 0.48, -h * 0.08, -w * 0.3, -h * 0.12);
        ctx.bezierCurveTo(-w * 0.32, -h * 0.42, -w * 0.02, -h * 0.48, w * 0.08, -h * 0.26);
        ctx.bezierCurveTo(w * 0.28, -h * 0.42, w * 0.48, -h * 0.2, w * 0.4, 0);
        ctx.bezierCurveTo(w * 0.5, h * 0.18, w * 0.32, h * 0.32, w * 0.16, h * 0.24);
        ctx.bezierCurveTo(w * 0.06, h * 0.36, -w * 0.18, h * 0.36, -w * 0.28, h * 0.24);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },

    // ==================== LINES & DIVIDERS ====================
    {
      id: 'underline-hand',
      name: 'ขีดเส้นใต้วาดมือ',
      category: 'lines',
      defaultW: 360,
      defaultH: 40,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, h * 0.18);
        ctx.quadraticCurveTo(-w * 0.05, -h * 0.28, w * 0.46, h * 0.05);
        ctx.stroke();
      }
    },
    {
      id: 'underline-double',
      name: 'ขีดเส้นใต้คู่',
      category: 'lines',
      defaultW: 360,
      defaultH: 48,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, -h * 0.05);
        ctx.quadraticCurveTo(0, -h * 0.28, w * 0.46, -h * 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.38, h * 0.28);
        ctx.quadraticCurveTo(w * 0.06, h * 0.04, w * 0.42, h * 0.2);
        ctx.stroke();
      }
    },
    {
      id: 'line-wavy',
      name: 'เส้นคลื่นหยัก',
      category: 'lines',
      defaultW: 360,
      defaultH: 44,
      draw(ctx, w, h) {
        const cycles = 5;
        const amp = h * 0.28;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const t = i / 80;
          const x = -w * 0.46 + t * w * 0.92;
          const y = Math.sin(t * cycles * Math.PI * 2) * amp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    {
      id: 'line-dotted',
      name: 'เส้นจุดไข่ปลา',
      category: 'lines',
      defaultW: 420,
      defaultH: 30,
      draw(ctx, w) {
        const count = 19;
        const r = Math.max(2.5, ctx.lineWidth * 0.72);
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        for (let i = 0; i < count; i++) {
          const x = -w * 0.45 + (i / (count - 1)) * w * 0.9;
          ctx.beginPath();
          ctx.arc(x, 0, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    {
      id: 'divider-botanical',
      name: 'เส้นคั่นใบไม้',
      category: 'lines',
      defaultW: 440,
      defaultH: 70,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, 0);
        ctx.lineTo(-w * 0.14, 0);
        ctx.moveTo(w * 0.14, 0);
        ctx.lineTo(w * 0.46, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, h * 0.12);
        ctx.quadraticCurveTo(0, -h * 0.1, w * 0.1, h * 0.12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.01, 0);
        ctx.quadraticCurveTo(-w * 0.06, -h * 0.38, -w * 0.11, -h * 0.24);
        ctx.quadraticCurveTo(-w * 0.08, h * 0.06, -w * 0.01, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w * 0.01, 0);
        ctx.quadraticCurveTo(w * 0.06, -h * 0.38, w * 0.11, -h * 0.24);
        ctx.quadraticCurveTo(w * 0.08, h * 0.06, w * 0.01, 0);
        ctx.stroke();
      }
    },
    {
      id: 'divider-sparkle',
      name: 'เส้นคั่นดาววิ้ง',
      category: 'lines',
      defaultW: 440,
      defaultH: 64,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, 0);
        ctx.lineTo(-w * 0.11, 0);
        ctx.moveTo(w * 0.11, 0);
        ctx.lineTo(w * 0.46, 0);
        ctx.stroke();
        pathSparkle(ctx, 0, 0, h * 0.38);
        ctx.stroke();
        pathSparkle(ctx, -w * 0.075, -h * 0.02, h * 0.16);
        ctx.stroke();
        pathSparkle(ctx, w * 0.075, -h * 0.02, h * 0.16);
        ctx.stroke();
      }
    },
    {
      id: 'flourish-loop',
      name: 'ลวดลายม้วนคลาสสิก',
      category: 'lines',
      defaultW: 340,
      defaultH: 68,
      draw(ctx, w, h) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.45, h * 0.1);
        ctx.bezierCurveTo(-w * 0.2, h * 0.1, -w * 0.08, -h * 0.34, 0, -h * 0.34);
        ctx.bezierCurveTo(w * 0.08, -h * 0.34, w * 0.1, h * 0.28, 0, h * 0.28);
        ctx.bezierCurveTo(-w * 0.1, h * 0.28, -w * 0.08, -h * 0.34, 0, -h * 0.34);
        ctx.moveTo(0, h * 0.28);
        ctx.bezierCurveTo(w * 0.12, h * 0.28, w * 0.22, h * 0.1, w * 0.45, h * 0.1);
        ctx.stroke();
      }
    },
    {
      id: 'bracket-quote',
      name: 'เครื่องหมายคำพูด',
      category: 'lines',
      defaultW: 120,
      defaultH: 90,
      draw(ctx, w, h) {
        const drawQ = (ox) => {
          ctx.beginPath();
          ctx.arc(ox, -h * 0.12, Math.min(w, h) * 0.17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ox + w * 0.12, -h * 0.08);
          ctx.quadraticCurveTo(ox + w * 0.14, h * 0.28, ox - w * 0.08, h * 0.36);
          ctx.stroke();
        };
        drawQ(-w * 0.22);
        drawQ(w * 0.2);
      }
    },

    // ==================== SKINCARE & BEAUTY REVIEW ====================
    {
      id: 'icon-dropper',
      name: 'ขวดเซรั่มดรอปเปอร์',
      category: 'skincare',
      defaultW: 130,
      defaultH: 200,
      draw(ctx, w, h, opts) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, -h * 0.26);
        ctx.lineTo(-w * 0.1, -h * 0.37);
        ctx.arc(0, -h * 0.37, w * 0.1, Math.PI, 0, false);
        ctx.lineTo(w * 0.1, -h * 0.26);
        ctx.stroke();
        pathRoundRect(ctx, -w * 0.16, -h * 0.26, w * 0.32, h * 0.09, 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.13, -h * 0.17);
        ctx.quadraticCurveTo(-w * 0.32, -h * 0.12, -w * 0.32, -h * 0.02);
        ctx.lineTo(-w * 0.32, h * 0.36);
        ctx.quadraticCurveTo(-w * 0.32, h * 0.44, -w * 0.22, h * 0.44);
        ctx.lineTo(w * 0.22, h * 0.44);
        ctx.quadraticCurveTo(w * 0.32, h * 0.44, w * 0.32, h * 0.36);
        ctx.lineTo(w * 0.32, -h * 0.02);
        ctx.quadraticCurveTo(w * 0.32, -h * 0.12, w * 0.13, -h * 0.17);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.strokeRect(-w * 0.21, h * 0.03, w * 0.42, h * 0.26);
        ctx.beginPath();
        ctx.moveTo(-w * 0.12, h * 0.13); ctx.lineTo(w * 0.12, h * 0.13);
        ctx.moveTo(-w * 0.08, h * 0.2); ctx.lineTo(w * 0.08, h * 0.2);
        ctx.stroke();
      }
    },
    {
      id: 'icon-droplets',
      name: 'หยดน้ำชุ่มชื้น',
      category: 'skincare',
      defaultW: 150,
      defaultH: 150,
      draw(ctx, w, h, opts) {
        const drop = (cx, cy, s) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy - s * 1.15);
          ctx.bezierCurveTo(cx + s * 0.85, cy - s * 0.1, cx + s * 0.85, cy + s * 0.95, cx, cy + s * 0.95);
          ctx.bezierCurveTo(cx - s * 0.85, cy + s * 0.95, cx - s * 0.85, cy - s * 0.1, cx, cy - s * 1.15);
          ctx.closePath();
          if (opts && opts.hasFill) ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy + s * 0.28, s * 0.38, Math.PI * 0.65, Math.PI * 1.05);
          ctx.stroke();
        };
        drop(-w * 0.12, h * 0.05, Math.min(w, h) * 0.28);
        drop(w * 0.26, -h * 0.2, Math.min(w, h) * 0.14);
        drop(w * 0.28, h * 0.22, Math.min(w, h) * 0.11);
      }
    },
    {
      id: 'icon-cream-jar',
      name: 'กระปุกครีม',
      category: 'skincare',
      defaultW: 170,
      defaultH: 140,
      draw(ctx, w, h, opts) {
        pathRoundRect(ctx, -w * 0.36, -h * 0.36, w * 0.72, h * 0.2, 8);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.38, -h * 0.16);
        ctx.lineTo(w * 0.38, -h * 0.16);
        ctx.lineTo(w * 0.34, h * 0.26);
        ctx.quadraticCurveTo(w * 0.32, h * 0.38, w * 0.18, h * 0.38);
        ctx.lineTo(-w * 0.18, h * 0.38);
        ctx.quadraticCurveTo(-w * 0.32, h * 0.38, -w * 0.34, h * 0.26);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.22, h * 0.06);
        ctx.lineTo(w * 0.22, h * 0.06);
        ctx.moveTo(-w * 0.12, h * 0.18);
        ctx.lineTo(w * 0.12, h * 0.18);
        ctx.stroke();
      }
    },
    {
      id: 'icon-tube',
      name: 'หลอดกันแดด/โฟม',
      category: 'skincare',
      defaultW: 130,
      defaultH: 200,
      draw(ctx, w, h, opts) {
        ctx.strokeRect(-w * 0.32, -h * 0.44, w * 0.64, h * 0.09);
        ctx.beginPath();
        ctx.moveTo(-w * 0.32, -h * 0.35);
        ctx.lineTo(-w * 0.22, h * 0.24);
        ctx.lineTo(w * 0.22, h * 0.24);
        ctx.lineTo(w * 0.32, -h * 0.35);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        pathRoundRect(ctx, -w * 0.16, h * 0.24, w * 0.32, h * 0.19, 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -h * 0.08, w * 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    {
      id: 'icon-pump',
      name: 'ขวดปั๊มคลีนเซอร์',
      category: 'skincare',
      defaultW: 140,
      defaultH: 210,
      draw(ctx, w, h, opts) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.08, -h * 0.36);
        ctx.lineTo(w * 0.24, -h * 0.36);
        ctx.lineTo(w * 0.24, -h * 0.29);
        ctx.moveTo(0, -h * 0.36);
        ctx.lineTo(0, -h * 0.22);
        ctx.stroke();
        ctx.strokeRect(-w * 0.13, -h * 0.22, w * 0.26, h * 0.1);
        pathRoundRect(ctx, -w * 0.31, -h * 0.12, w * 0.62, h * 0.56, w * 0.12);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.31, h * 0.06); ctx.lineTo(w * 0.31, h * 0.06);
        ctx.moveTo(-w * 0.31, h * 0.28); ctx.lineTo(w * 0.31, h * 0.28);
        ctx.stroke();
      }
    },
    {
      id: 'icon-mirror',
      name: 'กระจกตั้งโต๊ะ',
      category: 'skincare',
      defaultW: 160,
      defaultH: 200,
      draw(ctx, w, h, opts) {
        const mw = w * 0.62, mh = h * 0.68;
        const x = -mw / 2, y = -h * 0.42;
        const r = mw / 2;
        ctx.beginPath();
        ctx.moveTo(x, y + mh);
        ctx.lineTo(x, y + r);
        ctx.arc(0, y + r, r, Math.PI, 0, false);
        ctx.lineTo(x + mw, y + mh);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        pathRoundRect(ctx, -w * 0.4, h * 0.26, w * 0.8, h * 0.14, h * 0.07);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.16, -h * 0.18); ctx.lineTo(w * 0.06, -h * 0.32);
        ctx.moveTo(-w * 0.12, -h * 0.08); ctx.lineTo(w * 0.14, -h * 0.24);
        ctx.stroke();
      }
    },
    {
      id: 'icon-sun',
      name: 'พระอาทิตย์ (AM Routine)',
      category: 'skincare',
      defaultW: 140,
      defaultH: 140,
      draw(ctx, w, h, opts) {
        const r = Math.min(w, h) * 0.22;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        const rays = 12;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2;
          const r1 = r * 1.35;
          const r2 = i % 2 === 0 ? r * 1.95 : r * 1.65;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
      }
    },
    {
      id: 'icon-moon',
      name: 'พระจันทร์ (PM Routine)',
      category: 'skincare',
      defaultW: 140,
      defaultH: 140,
      draw(ctx, w, h, opts) {
        const r = Math.min(w, h) * 0.36;
        ctx.beginPath();
        ctx.arc(-r * 0.05, r * 0.05, r, -Math.PI * 0.35, Math.PI * 0.85, false);
        ctx.quadraticCurveTo(-r * 0.15, r * 0.18, -r * 0.05 + Math.cos(-Math.PI * 0.35) * r, r * 0.05 + Math.sin(-Math.PI * 0.35) * r);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        pathSparkle(ctx, r * 0.65, -r * 0.55, r * 0.28);
        ctx.stroke();
        pathSparkle(ctx, r * 0.92, -r * 0.05, r * 0.16);
        ctx.stroke();
      }
    },
    {
      id: 'icon-leaf',
      name: 'กิ่งใบไม้ออร์แกนิก',
      category: 'skincare',
      defaultW: 160,
      defaultH: 190,
      draw(ctx, w, h, opts) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.18, h * 0.44);
        ctx.quadraticCurveTo(-w * 0.02, 0, w * 0.2, -h * 0.38);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w * 0.08, -h * 0.16);
        ctx.quadraticCurveTo(w * 0.02, -h * 0.44, w * 0.28, -h * 0.44);
        ctx.quadraticCurveTo(w * 0.34, -h * 0.16, w * 0.08, -h * 0.16);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.02, h * 0.02);
        ctx.quadraticCurveTo(-w * 0.38, -h * 0.04, -w * 0.36, -h * 0.26);
        ctx.quadraticCurveTo(-w * 0.08, -h * 0.24, -w * 0.02, h * 0.02);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-w * 0.06, h * 0.18);
        ctx.quadraticCurveTo(w * 0.28, h * 0.16, w * 0.32, -h * 0.04);
        ctx.quadraticCurveTo(w * 0.06, -h * 0.04, -w * 0.06, h * 0.18);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'icon-flower',
      name: 'ดอกคาโมมายล์',
      category: 'skincare',
      defaultW: 150,
      defaultH: 150,
      draw(ctx, w, h, opts) {
        const r = Math.min(w, h) * 0.14;
        const petals = 8;
        for (let i = 0; i < petals; i++) {
          const a = (i / petals) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(0, -r * 1.95, r * 0.56, r * 1.15, 0, 0, Math.PI * 2);
          if (opts && opts.hasFill) ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    {
      id: 'icon-sparkles',
      name: 'ดาววิ้งผิวโกลว์',
      category: 'skincare',
      defaultW: 150,
      defaultH: 150,
      draw(ctx, w, h, opts) {
        const s = Math.min(w, h);
        pathSparkle(ctx, -s * 0.1, -s * 0.04, s * 0.34);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        pathSparkle(ctx, s * 0.26, -s * 0.26, s * 0.16);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        pathSparkle(ctx, s * 0.22, s * 0.24, s * 0.19);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'icon-heart',
      name: 'หัวใจลูกรัก',
      category: 'skincare',
      defaultW: 130,
      defaultH: 120,
      draw(ctx, w, h, opts) {
        ctx.beginPath();
        ctx.moveTo(0, h * 0.38);
        ctx.bezierCurveTo(-w * 0.52, h * 0.04, -w * 0.48, -h * 0.42, -w * 0.18, -h * 0.38);
        ctx.bezierCurveTo(-w * 0.04, -h * 0.36, 0, -h * 0.22, 0, -h * 0.16);
        ctx.bezierCurveTo(0, -h * 0.22, w * 0.06, -h * 0.38, w * 0.2, -h * 0.38);
        ctx.bezierCurveTo(w * 0.5, -h * 0.38, w * 0.5, h * 0.04, 0, h * 0.38);
        ctx.closePath();
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'icon-stars',
      name: 'ดาวรีวิว 5 ดวง',
      category: 'skincare',
      defaultW: 260,
      defaultH: 56,
      supportsParam: { label: 'จำนวนดาวเต็ม', min: 0, max: 5, step: 1, defaultValue: 5, suffix: ' ดวง' },
      draw(ctx, w, h, opts) {
        const filled = opts && typeof opts.paramValue === 'number' ? opts.paramValue : 5;
        const count = 5;
        const step = (w * 0.86) / (count - 1);
        const outerR = Math.min(h * 0.4, step * 0.4);
        const innerR = outerR * 0.44;
        for (let i = 0; i < count; i++) {
          const cx = -w * 0.43 + i * step;
          pathFiveStar(ctx, cx, 0, outerR, innerR);
          if (i < filled) {
            ctx.save();
            ctx.fillStyle = ctx.strokeStyle;
            ctx.fill();
            ctx.restore();
          }
          ctx.stroke();
        }
      }
    },
    {
      id: 'icon-wreath',
      name: 'ช่อมะกอก Best Pick',
      category: 'skincare',
      defaultW: 210,
      defaultH: 190,
      draw(ctx, w, h) {
        const r = Math.min(w, h) * 0.38;
        const drawSide = (dir) => {
          ctx.beginPath();
          ctx.arc(0, 0, r, dir > 0 ? -Math.PI * 0.36 : Math.PI * 0.64, dir > 0 ? Math.PI * 0.36 : Math.PI * 1.36, false);
          ctx.stroke();
          for (let i = 0; i < 5; i++) {
            const t = -0.3 + i * 0.15;
            const a = dir > 0 ? t * Math.PI : Math.PI - t * Math.PI;
            const bx = Math.cos(a) * r;
            const by = Math.sin(a) * r;
            const len = r * 0.24;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo(bx + Math.cos(a - 0.5 * dir) * len, by + Math.sin(a - 0.5 * dir) * len, bx + Math.cos(a - 0.15 * dir) * len * 1.2, by + Math.sin(a - 0.15 * dir) * len * 1.2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo(bx + Math.cos(a + 0.7 * dir) * len * 0.85, by + Math.sin(a + 0.7 * dir) * len * 0.85, bx + Math.cos(a + 0.3 * dir) * len, by + Math.sin(a + 0.3 * dir) * len);
            ctx.stroke();
          }
        };
        drawSide(1);
        drawSide(-1);
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, r * 0.94); ctx.lineTo(r * 0.22, r * 0.82);
        ctx.moveTo(r * 0.22, r * 0.94); ctx.lineTo(-r * 0.22, r * 0.82);
        ctx.stroke();
      }
    },
    {
      id: 'icon-score-ring',
      name: 'วงแหวนคะแนน %',
      category: 'skincare',
      defaultW: 160,
      defaultH: 160,
      supportsParam: { label: 'เปอร์เซ็นต์', min: 10, max: 100, step: 5, defaultValue: 90, suffix: '%' },
      draw(ctx, w, h, opts) {
        const pct = opts && typeof opts.paramValue === 'number' ? opts.paramValue : 90;
        const r = Math.min(w, h) * 0.4;
        ctx.save();
        ctx.globalAlpha *= 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        const start = -Math.PI / 2;
        const end = start + (Math.PI * 2 * pct) / 100;
        ctx.beginPath();
        ctx.arc(0, 0, r, start, end);
        ctx.stroke();
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.font = `700 ${Math.round(r * 0.56)}px "LINESeedTH", "Prompt", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pct}%`, 0, 2);
        ctx.restore();
      }
    },
    {
      id: 'icon-check-circle',
      name: 'ติ๊กถูกผ่านการรีวิว',
      category: 'skincare',
      defaultW: 120,
      defaultH: 120,
      draw(ctx, w, h, opts) {
        const r = Math.min(w, h) * 0.4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        if (opts && opts.hasFill) ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, r * 0.02);
        ctx.lineTo(-r * 0.1, r * 0.34);
        ctx.lineTo(r * 0.46, -r * 0.3);
        ctx.stroke();
      }
    }
  ];

  const SHAPE_MAP = {};
  SHAPES.forEach((s) => {
    SHAPE_MAP[s.id] = s;
  });

  function renderShapeToCanvas(ctx, shapeId, w, h, layer) {
    const def = SHAPE_MAP[shapeId];
    if (!def) return;

    const strokeWidth = layer.strokeWidth || 4;
    const strokeColor = layer.strokeColor || '#2E78B0';
    const lineStyle = layer.lineStyle || 'solid';
    const hasFill = Boolean(layer.fillColor && layer.fillOpacity > 0);
    const haloWidth = layer.haloWidth || 0;
    const haloColor = layer.haloColor || '#FFFFFF';

    const applyDash = () => {
      if (lineStyle === 'dashed') ctx.setLineDash([strokeWidth * 3.2, strokeWidth * 2.4]);
      else if (lineStyle === 'dotted') ctx.setLineDash([strokeWidth * 0.4, strokeWidth * 2.4]);
      else ctx.setLineDash([]);
    };

    const opts = {
      hasFill: false,
      paramValue: layer.paramValue
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (hasFill) {
      ctx.save();
      ctx.globalAlpha = (layer.opacity ?? 1) * (layer.fillOpacity ?? 0.2);
      ctx.fillStyle = layer.fillColor;
      ctx.strokeStyle = 'transparent';
      ctx.lineWidth = 0.01;
      def.draw(ctx, w, h, { ...opts, hasFill: true });
      ctx.restore();
    }

    if (haloWidth > 0) {
      ctx.save();
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = strokeWidth + haloWidth * 2;
      applyDash();
      def.draw(ctx, w, h, opts);
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    applyDash();
    def.draw(ctx, w, h, opts);

    if (layer.sketchDouble) {
      ctx.globalAlpha *= 0.42;
      ctx.lineWidth = Math.max(1.2, strokeWidth * 0.58);
      ctx.translate(strokeWidth * 0.7, -strokeWidth * 0.55);
      ctx.rotate(0.012);
      def.draw(ctx, w, h, opts);
    }
    ctx.restore();
  }

  function renderShapeThumbnail(shapeId, size, color) {
    const c = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = size * dpr;
    c.height = size * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const def = SHAPE_MAP[shapeId];
    if (!def) return c;
    const aspect = def.defaultW / def.defaultH;
    let dw = size * 0.74;
    let dh = size * 0.74;
    if (aspect > 1) dh = dw / Math.min(aspect, 2.8);
    else dw = dh * Math.max(aspect, 0.45);
    ctx.translate(size / 2, size / 2);
    renderShapeToCanvas(ctx, shapeId, dw, dh, {
      strokeColor: def.defaultColor || color || '#2E78B0',
      strokeWidth: 2.2,
      lineStyle: 'solid',
      opacity: 1,
      paramValue: def.supportsParam ? def.supportsParam.defaultValue : undefined
    });
    return c;
  }

  global.SkincareShapes = {
    CATEGORIES: SHAPE_CATEGORIES,
    LIST: SHAPES,
    MAP: SHAPE_MAP,
    renderShapeToCanvas,
    renderShapeThumbnail
  };
})(window);
