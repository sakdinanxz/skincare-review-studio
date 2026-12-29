/* ============================================================================
 * Skincare Desk Review Studio — SIBLING Blue/White CI, Carousel Presets & Fonts
 * Exact IG 4:5 Portrait Canvas: 1080 x 1350 px
 * ============================================================================ */

(function (global) {
  'use strict';

  const CANVAS_W = 1080;
  const CANVAS_H = 1350;

  // Curated Thai + English editorial & cute review fonts
  const BUILTIN_FONTS = [
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'LINE Seed Sans TH (Offline)', family: 'LINESeedTH' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Prompt (พร้อมท์ — อ่านง่ายคลีน)', family: 'Prompt' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Anuphan (อนุพันธ์)', family: 'Anuphan' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Kanit (คณิต — หนาป๊อป)', family: 'Kanit' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Mitr (มิตร — มนละมุน)', family: 'Mitr' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'IBM Plex Sans Thai', family: 'IBM Plex Sans Thai' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Noto Sans Thai', family: 'Noto Sans Thai' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Sarabun (สารบรรณ)', family: 'Sarabun' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'K2D', family: 'K2D' },
    { group: 'ไทยคลีน / รีวิวสกินแคร์ (แนะนำ)', label: 'Niramit (นิรมิต)', family: 'Niramit' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Mali (มะลิ — ลายมือน่ารัก)', family: 'Mali' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Itim (ไอติม — มนอ่านง่าย)', family: 'Itim' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Sriracha (ศรีราชา)', family: 'Sriracha' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Charm (ชาม)', family: 'Charm' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Pattaya (พัทยา)', family: 'Pattaya' },
    { group: 'ไทยลายมือ / น่ารักป๊อป', label: 'Chonburi (ชลบุรี)', family: 'Chonburi' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Plus Jakarta Sans (Clean Brand)', family: 'Plus Jakarta Sans' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Montserrat (Minimal Sans)', family: 'Montserrat' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Playfair Display (Serif)', family: 'Playfair Display' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Cormorant Garamond (Serif)', family: 'Cormorant Garamond' },
    { group: 'อังกฤษ Editorial / Brand', label: 'DM Serif Display', family: 'DM Serif Display' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Caveat (Handwritten)', family: 'Caveat' },
    { group: 'อังกฤษ Editorial / Brand', label: 'Dancing Script (Script)', family: 'Dancing Script' }
  ];

  // Clean SIBLING Sky-Blue & Pure White Backdrops
  const BACKDROPS = [
    { id: 'sibling-sky', name: 'SIBLING ฟ้าคลีนละมุน', bg1: '#EFF7FD', bg2: '#D4E9F8', ink: '#1E4A6D' },
    { id: 'clean-white-desk', name: 'โต๊ะขาวคลินิกมินิมอล', bg1: '#F7F9FB', bg2: '#E4EAEF', ink: '#1A2D3D' },
    { id: 'ice-aqua', name: 'ฟ้าไอซ์อควา', bg1: '#E6F4FC', bg2: '#C2E2F5', ink: '#1B4B72' },
    { id: 'cloud-mist', name: 'ขาวเมฆนุ่ม', bg1: '#FFFFFF', bg2: '#EAF2F8', ink: '#223B52' },
    { id: 'deep-sibling', name: 'ฟ้า SIBLING เข้ม', bg1: '#6AAAD6', bg2: '#3B7EB0', ink: '#FFFFFF' },
    { id: 'mint-clean', name: 'เขียวมินต์อ่อนคลีน', bg1: '#EEF8F4', bg2: '#D4EDE3', ink: '#205240' },
    { id: 'warm-cream', name: 'ครีมมินิมอลอุ่น', bg1: '#F8F4EE', bg2: '#EAE1D5', ink: '#3A2E28' }
  ];

  // 1-Click Color Palettes (SIBLING Blue-White CI first!)
  const PALETTES = [
    { id: 'sibling-blue', name: 'SIBLING ฟ้า-ขาวคลีน', primary: '#4E97CA', secondary: '#1D4F78', accent: '#BCE3FA', halo: '#FFFFFF' },
    { id: 'pastel-pop-2026', name: 'พาสเทลป๊อป (ชมพู-ฟ้า)', primary: '#FF9ECF', secondary: '#74C2F5', accent: '#FFE6B8', halo: '#1C1C1C' },
    { id: 'clinical-navy', name: 'คลินิกน้ำเงิน-ขาว', primary: '#1E4E8C', secondary: '#5596C6', accent: '#E5F2FC', halo: '#FFFFFF' },
    { id: 'white-on-photo', name: 'ขาวล้วน (บนรูปโต๊ะ)', primary: '#FFFFFF', secondary: '#E8F4FC', accent: '#8CC6EC', halo: '#1D405E' },
    { id: 'mint-derma', name: 'เขียวมินต์เดอร์มา', primary: '#469A7B', secondary: '#235B46', accent: '#D8F2E7', halo: '#FFFFFF' },
    { id: 'pure-black-clean', name: 'ดำคลีนมินิมอล', primary: '#19222B', secondary: '#4C647A', accent: '#E4EEF6', halo: '#FFFFFF' }
  ];

  let idCounter = 1;
  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;
  }

  function makeText(props) {
    return Object.assign({
      id: uid('txt'),
      type: 'text',
      name: props.name || (props.text ? props.text.split('\n')[0].slice(0, 22) : 'ข้อความ'),
      role: props.role || 'body',
      text: 'ข้อความรีวิว',
      x: 540,
      y: 220,
      rotation: 0,
      fontFamily: 'LINESeedTH',
      fontSize: 40,
      fontWeight: '700',
      fontStyle: 'normal',
      letterSpacing: 0,
      lineHeight: 1.35,
      align: 'center',
      color: '#192836',
      opacity: 1,
      strokeColor: '#191919',
      strokeWidth: 0,
      shadowBlur: 0,
      shadowColor: 'rgba(24, 54, 79, 0.25)',
      shadowOffsetY: 4,
      bgStyle: 'none', // 'none' | 'cloud-card' | 'brand-tag' | 'pill' | 'box' | 'outline' | 'highlighter' | 'glass'
      bgColor: '#FFFFFF',
      bgOpacity: 0.92,
      bgPadX: 28,
      bgPadY: 16,
      bgRadius: 34,
      visible: true,
      locked: false
    }, props);
  }

  function makeShape(props) {
    const def = global.SkincareShapes && global.SkincareShapes.MAP[props.shapeId];
    return Object.assign({
      id: uid('shp'),
      type: 'shape',
      name: props.name || (def ? def.name : 'ลายเส้น'),
      shapeId: 'arrow-curve-right',
      x: 540,
      y: 675,
      w: def ? def.defaultW : 200,
      h: def ? def.defaultH : 140,
      rotation: 0,
      flipX: false,
      flipY: false,
      strokeColor: (def && def.defaultColor) || '#4E97CA',
      strokeWidth: 4.5,
      lineStyle: 'solid',
      fillColor: '#FFFFFF',
      fillOpacity: 0,
      haloColor: '#FFFFFF',
      haloWidth: 0,
      sketchDouble: false,
      opacity: 1,
      paramValue: def && def.supportsParam ? def.supportsParam.defaultValue : undefined,
      visible: true,
      locked: false
    }, props);
  }

  function makeImage(props) {
    return Object.assign({
      id: uid('img'),
      type: 'image',
      name: props.name || 'รูปซ้อน/โปรไฟล์',
      src: props.src || '',
      x: 540,
      y: 680,
      w: 580,
      h: 580,
      rotation: 0,
      flipX: false,
      flipY: false,
      opacity: 1,
      borderRadius: 16,
      shadowBlur: 28,
      frameBorder: false,
      visible: true,
      locked: false
    }, props);
  }

  const PRESETS = [
    // ==================== 1. SLIDE 1: COVER POP STICKER 2026 ====================
    {
      id: 'cover-fav-2026',
      name: 'ปกเปิดกรุ 2026 (สไตล์รูปที่ 1)',
      desc: 'หัวข้อป๊อปขอบดำ 2 บรรทัด + เส้นม้วน + ดาวสีเทียน + แฉกเน้นขวด',
      icon: '🩵',
      backdrop: 'clean-white-desk',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeShape({ shapeId: 'doodle-sparkle-fill', name: 'ดาววิ้งบนซ้าย', x: 260, y: 245, w: 92, h: 92, strokeColor: '#78C2F0', strokeWidth: 3 }),
          makeText({
            role: 'headline', name: 'หัวข้อบรรทัด 1', text: 'สกินแคร์',
            x: 540, y: 360, fontFamily: 'Kanit', fontSize: 132, fontWeight: '700',
            color: '#A9DCFC', strokeColor: '#162736', strokeWidth: 5.5,
            bgStyle: 'box', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 46, bgPadY: 8, bgRadius: 16
          }),
          makeText({
            role: 'headline', name: 'หัวข้อบรรทัด 2', text: 'ตัวโปรด 2026',
            x: 540, y: 505, fontFamily: 'Kanit', fontSize: 102, fontWeight: '700',
            color: '#FFFFFF', strokeColor: '#162736', strokeWidth: 5,
            bgStyle: 'pill', bgColor: '#74B9E6', bgOpacity: 0.95, bgPadX: 54, bgPadY: 16, bgRadius: 999
          }),
          makeShape({ shapeId: 'doodle-coil', name: 'เส้นม้วนข้างหัวข้อ', x: 145, y: 468, w: 185, h: 120, rotation: -12, strokeColor: '#3E8EC8', strokeWidth: 10 }),
          makeShape({ shapeId: 'doodle-crayon-star', name: 'ดาวสีเทียนขวา', x: 922, y: 405, w: 120, h: 120, rotation: 10, strokeColor: '#FFD15C', strokeWidth: 5 }),
          makeShape({ shapeId: 'doodle-cute-cluster', name: 'ดูเดิลหัวใจ+วิ้ง', x: 765, y: 675, w: 150, h: 100, strokeColor: '#5DA6D8', strokeWidth: 4.5 }),
          makeText({
            role: 'tag', name: 'คำถามชวนปัด', text: 'มีตัวไหนบ้าง ?',
            x: 255, y: 740, rotation: -7, fontFamily: 'Prompt', fontSize: 36, fontWeight: '700',
            color: '#FFFFFF', strokeColor: '#162736', strokeWidth: 3.5, shadowBlur: 6
          }),
          makeShape({ shapeId: 'doodle-burst-rays', name: 'แฉก 3 ขีดเน้นขวด', x: 642, y: 970, w: 112, h: 98, strokeColor: '#F6BE2C', strokeWidth: 5.5 }),
          makeShape({ shapeId: 'doodle-swirl-tail', name: 'ขดหางจิ๋วมุมล่าง', x: 158, y: 1100, w: 68, h: 82, strokeColor: '#74B9E6', strokeWidth: 5 })
        ];
      }
    },

    // ==================== 2. SLIDE 2/5/6: DUO REVIEW CLOUD BUBBLES ====================
    {
      id: 'review-duo-cards',
      name: 'รีวิวเทียบ 2 ขวด (สไตล์รูป 2, 5, 6)',
      desc: 'การ์ดรีวิวขาวมน 2 ฝั่ง + ป้ายชื่อแบรนด์ขาวคลีน + ก้นหอยขดฟ้า',
      icon: '🧴',
      backdrop: 'clean-white-desk',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeText({
            role: 'body', name: 'การ์ดรีวิวซ้าย',
            text: 'ตัวนี้ล้างสะอาด\nสบายผิวอ่อนโยน\nสุด ๆ ใช้แล้วสิวผด\nสิวอักเสบลดลง\nผิวไม่แห้งเอี๊ยด',
            x: 165, y: 770, fontFamily: 'Prompt', fontSize: 31, fontWeight: '500', lineHeight: 1.42,
            color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 28, bgPadY: 26, bgRadius: 42
          }),
          makeText({
            role: 'body', name: 'การ์ดรีวิวขวา',
            text: 'เนื้อเจลใส\nตีฟองง่าย ล้าง\nสะอาดหมดจด ลด\nอุดตันดีมาก ใช้ต่อ\nเนื่องแล้วผิวเรียบ\nเนียนขึ้น ผิวมัน\nผิวแพ้ง่ายใช้ได้',
            x: 912, y: 755, fontFamily: 'Prompt', fontSize: 31, fontWeight: '500', lineHeight: 1.42,
            color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 28, bgPadY: 26, bgRadius: 42
          }),
          makeShape({ shapeId: 'doodle-spiral', name: 'ก้นหอยขดน้ำเงิน', x: 805, y: 1018, w: 94, h: 94, strokeColor: '#2259A8', strokeWidth: 4 }),
          makeText({
            role: 'tag', name: 'ป้ายแบรนด์ซ้าย', text: 'Sibling',
            x: 382, y: 1218, fontFamily: 'Plus Jakarta Sans', fontSize: 36, fontWeight: '700',
            color: '#5B9CC8', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 16, bgPadY: 8, bgRadius: 4
          }),
          makeText({
            role: 'tag', name: 'ป้ายแบรนด์ขวา', text: 'La Roche-posay',
            x: 675, y: 1218, fontFamily: 'Plus Jakarta Sans', fontSize: 36, fontWeight: '700',
            color: '#1D4D8C', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 16, bgPadY: 8, bgRadius: 4
          })
        ];
      }
    },

    // ==================== 3. SLIDE 3/4: MULTI-BOTTLE DESK REVIEW ====================
    {
      id: 'review-multi-desk',
      name: 'รีวิวหมู่ 3–4 ขวด (สไตล์รูป 3, 4)',
      desc: 'การ์ดรีวิวขาวมนลอยเหนือขวด + ป้ายชื่อแบรนด์เรียงด้านล่าง',
      icon: '🫧',
      backdrop: 'sibling-sky',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeText({
            role: 'body', name: 'การ์ดรีวิว 1',
            text: 'เนื้อเบา เกลี่ยง่าย\nซึมไว ไม่วอก\nอ่อนโยนต่อผิว\nผิวแพ้ง่ายใช้ได้',
            x: 292, y: 520, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500', lineHeight: 1.38,
            color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 24, bgPadY: 20, bgRadius: 38
          }),
          makeText({
            role: 'body', name: 'การ์ดรีวิว 2',
            text: 'เกลี่ยง่าย ซึมไว\nไม่เหนอะ แต่ง\nหน้าต่อได้',
            x: 540, y: 382, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500', lineHeight: 1.38,
            color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 24, bgPadY: 20, bgRadius: 38
          }),
          makeText({
            role: 'body', name: 'การ์ดรีวิว 3',
            text: 'เนื้อฟลูอิด ซึมไวมาก\nไม่ทิ้งคราบขาว\nกันน้ำ กันเหงื่อ',
            x: 800, y: 530, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500', lineHeight: 1.38,
            color: '#182430', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.90, bgPadX: 24, bgPadY: 20, bgRadius: 38
          }),
          makeText({
            role: 'tag', name: 'ป้ายแบรนด์ 1', text: 'Sibling',
            x: 332, y: 1200, fontFamily: 'Plus Jakarta Sans', fontSize: 34, fontWeight: '700',
            color: '#5B9CC8', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 14, bgPadY: 7, bgRadius: 4
          }),
          makeText({
            role: 'tag', name: 'ป้ายแบรนด์ 2', text: 'Her hyness',
            x: 545, y: 1200, fontFamily: 'Plus Jakarta Sans', fontSize: 34, fontWeight: '700',
            color: '#9F6A65', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 14, bgPadY: 7, bgRadius: 4
          }),
          makeText({
            role: 'tag', name: 'ป้ายแบรนด์ 3', text: 'Loreal',
            x: 785, y: 1200, fontFamily: 'Plus Jakarta Sans', fontSize: 34, fontWeight: '700',
            color: '#6E5B45', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.98, bgPadX: 14, bgPadY: 7, bgRadius: 4
          })
        ];
      }
    },

    // ==================== 4. SLIDE 7: OUTRO FOLLOW CTA ====================
    {
      id: 'outro-follow-cta',
      name: 'หน้าปิดชวนกดติดตาม (สไตล์รูป 7)',
      desc: 'พื้นหลังเบลอนุ่ม + โบว์/ตาแอบมอง + กรอบวางรูปโปรไฟล์ + มือกด Follow',
      icon: '🎀',
      backdrop: 'sibling-sky',
      bgBlur: 12,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeShape({ shapeId: 'doodle-bow', name: 'โบว์มุมซ้าย', x: 165, y: 318, w: 112, h: 82, rotation: -12, strokeColor: '#66AEE0', strokeWidth: 4 }),
          makeShape({ shapeId: 'doodle-eyes', name: 'ตาแอบมองมุมขวา', x: 890, y: 298, w: 130, h: 90, strokeColor: '#1B2D3D', strokeWidth: 4.5 }),
          makeShape({ shapeId: 'doodle-sparkle-fill', name: 'วิ้งมุมขวาบน', x: 968, y: 340, w: 72, h: 72, strokeColor: '#FFD15C', strokeWidth: 3 }),
          makeText({
            role: 'headline', name: 'หัวข้อปัดขวา', text: 'ดูเนื้อหาอื่น ๆ ปัดขวาได้เลย !!',
            x: 540, y: 346, fontFamily: 'Kanit', fontSize: 64, fontWeight: '700',
            color: '#FFFFFF', strokeColor: '#162736', strokeWidth: 5, shadowBlur: 10
          }),
          makeShape({
            shapeId: 'frame-box-rounded', name: 'กรอบวางรูปแคปโปรไฟล์',
            x: 540, y: 695, w: 620, h: 580, strokeColor: '#6AAAD6', strokeWidth: 3.5,
            lineStyle: 'dashed', fillColor: '#FFFFFF', fillOpacity: 0.92
          }),
          makeText({
            role: 'body', name: 'ข้อความแนะนำวางรูป',
            text: '📷 กดปุ่ม "แทรกรูปซ้อน"\nเพื่อวางรูปหน้าโปรไฟล์ IG / TikTok ตรงนี้',
            x: 540, y: 665, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500',
            color: '#4E7C9E'
          }),
          makeShape({ shapeId: 'doodle-sparkle-fill', name: 'วิ้งซ้ายกลาง', x: 252, y: 540, w: 76, h: 76, strokeColor: '#78C2F0', strokeWidth: 3 }),
          makeShape({ shapeId: 'doodle-heart-fill', name: 'หัวใจขวาล่าง', x: 842, y: 812, w: 64, h: 58, rotation: 10, strokeColor: '#6AAAD6', strokeWidth: 3.5 }),
          makeShape({ shapeId: 'doodle-pointer-hand', name: 'นิ้วมือกด Follow', x: 468, y: 878, w: 86, h: 98, strokeColor: '#162736', strokeWidth: 4.5 }),
          makeText({
            role: 'body', name: 'ข้อความชวนติดตาม',
            text: 'อย่าลืมกดติดตาม จะได้ไม่พลาดเนื้อหาใหม่ ๆ !!',
            x: 540, y: 1038, fontFamily: 'Kanit', fontSize: 44, fontWeight: '700',
            color: '#C5E9FF', strokeColor: '#162736', strokeWidth: 4.5, shadowBlur: 8
          })
        ];
      }
    },

    // ==================== 5. SIBLING BLUE LINE-ART CALLOUTS ====================
    {
      id: 'desk-callouts',
      name: 'ชี้จุดโต๊ะสกินแคร์ (SIBLING Line-Art)',
      desc: 'ลูกศรลายเส้นชี้ขวด + การ์ดขาวนุ่ม + ดาวรีวิว 5 ดวง โทนฟ้า-ขาว',
      icon: '✨',
      backdrop: 'sibling-sky',
      bgBlur: 0,
      scrimTop: 12,
      scrimBot: 12,
      build() {
        return [
          makeShape({ shapeId: 'frame-double-border', name: 'กรอบเส้นคู่คลีน', x: 540, y: 675, w: 1004, h: 1274, strokeColor: '#4E97CA', strokeWidth: 2, opacity: 0.6 }),
          makeText({ role: 'tag', name: 'แท็กบน', text: 'MY SKINCARE DESK  •  BLUE CLEAN EDIT', x: 540, y: 112, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '700', letterSpacing: 4, color: '#2E78B0' }),
          makeText({ role: 'headline', name: 'หัวข้อหลัก', text: 'เปิดกรุโต๊ะสกินแคร์', x: 540, y: 186, fontFamily: 'LINESeedTH', fontSize: 74, fontWeight: '700', color: '#1B354B' }),
          makeShape({ shapeId: 'underline-hand', name: 'ขีดเส้นใต้หัวข้อ', x: 540, y: 238, w: 460, h: 36, strokeColor: '#5DA6D8', strokeWidth: 5 }),
          makeShape({ shapeId: 'icon-sparkles', name: 'ดาววิ้งมุมขวา', x: 878, y: 165, w: 88, h: 88, strokeColor: '#5DA6D8', strokeWidth: 3.5 }),

          makeShape({ shapeId: 'arrow-curve-right', name: 'ลูกศรชี้ขวด 1', x: 315, y: 495, w: 170, h: 105, rotation: 18, strokeColor: '#2E78B0', strokeWidth: 4.5, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'การ์ดสินค้า 1', text: '01. เจลล้างหน้าอ่อนโยน\nผิวไม่แห้งเอี๊ยด', x: 215, y: 405, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', align: 'left', color: '#1B354B', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 24, bgPadY: 16, bgRadius: 28 }),

          makeShape({ shapeId: 'arrow-curve-left', name: 'ลูกศรชี้ขวด 2', x: 755, y: 635, w: 175, h: 110, rotation: -12, strokeColor: '#2E78B0', strokeWidth: 4.5, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'การ์ดสินค้า 2', text: '02. มอยส์เติมน้ำผิว\nซึมไว ปลอบประโลมดี', x: 850, y: 535, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', align: 'right', color: '#1B354B', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 24, bgPadY: 16, bgRadius: 28 }),

          makeShape({ shapeId: 'circle-oval', name: 'วงเน้นตัวลูกรัก', x: 525, y: 845, w: 250, h: 200, rotation: -8, strokeColor: '#3B84BA', strokeWidth: 4.5, sketchDouble: true, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeShape({ shapeId: 'arrow-loopy', name: 'ลูกศรม้วนหาง', x: 355, y: 970, w: 185, h: 120, rotation: -20, strokeColor: '#2E78B0', strokeWidth: 4.5, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'ป้ายตัวลูกรัก', text: '★ ลูกรักประจำเดือน\nผิวแพ้ง่ายใช้ได้ทุกวัน', x: 255, y: 1065, fontFamily: 'Prompt', fontSize: 27, fontWeight: '600', align: 'left', color: '#FFFFFF', bgStyle: 'pill', bgColor: '#4E97CA', bgOpacity: 0.95, bgPadX: 26, bgPadY: 14, bgRadius: 26 }),

          makeShape({ shapeId: 'icon-stars', name: 'ดาวคะแนน', x: 820, y: 1170, w: 215, h: 42, strokeColor: '#4E97CA', strokeWidth: 3, paramValue: 5, haloColor: '#FFFFFF', haloWidth: 1.5 }),
          makeText({ role: 'tag', name: 'แคปชั่นล่าง', text: 'ผิวแพ้ง่ายใช้ได้ • รีวิวจากการใช้จริง 100%', x: 540, y: 1245, fontFamily: 'Prompt', fontSize: 25, fontWeight: '600', color: '#1E4A6D', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 20, bgPadY: 8, bgRadius: 8 })
        ];
      }
    },

    // ==================== 6. AM / PM ROUTINE SPLIT ====================
    {
      id: 'am-pm-routine',
      name: 'รูทีนเช้า-เย็น (AM / PM Blue)',
      desc: 'แบ่งฝั่งพระอาทิตย์-พระจันทร์ + การ์ดรูทีนขาวนุ่ม',
      icon: '☀️',
      backdrop: 'ice-aqua',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeText({ role: 'headline', name: 'หัวข้อหลัก', text: 'AM & PM SKINCARE', x: 540, y: 118, fontFamily: 'Plus Jakarta Sans', fontSize: 60, fontWeight: '700', color: '#1E4A6D', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.94, bgPadX: 42, bgPadY: 14 }),
          makeText({ role: 'body', name: 'คำโปรย', text: 'รูทีนกู้ผิวใสแข็งแรง เช้า-เย็น ฉบับอ่อนโยน', x: 540, y: 202, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', color: '#2B628E' }),
          makeShape({ shapeId: 'line-dotted', name: 'เส้นแบ่งกลาง', x: 540, y: 745, w: 860, h: 24, rotation: 90, strokeColor: '#5DA6D8', strokeWidth: 4, opacity: 0.9 }),

          makeShape({ shapeId: 'icon-sun', name: 'ไอคอนพระอาทิตย์', x: 270, y: 330, w: 105, h: 105, strokeColor: '#4E97CA', strokeWidth: 4, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'tag', name: 'หัวข้อ AM', text: 'MORNING • เช้า', x: 270, y: 425, fontFamily: 'LINESeedTH', fontSize: 32, fontWeight: '700', color: '#1E4A6D', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.95, bgPadX: 24, bgPadY: 8 }),
          makeText({ role: 'body', name: 'โน้ตเช้า', text: '1. เจลล้างหน้าอ่อนโยน\n2. มอยส์เจลเติมน้ำ\n3. กันแดด SPF50+', x: 270, y: 1085, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500', align: 'left', color: '#1B354B', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 28, bgPadY: 20, bgRadius: 34 }),

          makeShape({ shapeId: 'icon-moon', name: 'ไอคอนพระจันทร์', x: 810, y: 330, w: 105, h: 105, strokeColor: '#1E4A6D', strokeWidth: 4, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'tag', name: 'หัวข้อ PM', text: 'NIGHT • เย็น', x: 810, y: 425, fontFamily: 'LINESeedTH', fontSize: 32, fontWeight: '700', color: '#FFFFFF', bgStyle: 'pill', bgColor: '#2E78B0', bgOpacity: 0.95, bgPadX: 26, bgPadY: 8 }),
          makeText({ role: 'body', name: 'โน้ตเย็น', text: '1. คลีนซิ่งวอเตอร์\n2. เซรั่มปลอบประโลม\n3. ครีมเสริมเกราะผิว', x: 810, y: 1085, fontFamily: 'Prompt', fontSize: 28, fontWeight: '500', align: 'left', color: '#1B354B', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 28, bgPadY: 20, bgRadius: 34 }),

          makeText({ role: 'tag', name: 'เครดิตล่าง', text: '@YOUR.IG.HANDLE  •  SAVE FOR LATER', x: 540, y: 1265, fontFamily: 'Montserrat', fontSize: 21, fontWeight: '700', letterSpacing: 4, color: '#2E78B0' })
        ];
      }
    },

    // ==================== 7. PRODUCT SPOTLIGHT ====================
    {
      id: 'hero-spotlight',
      name: 'เจาะสเปกตัวเดียว (Clinical Spotlight)',
      desc: 'เส้นชี้หักมุมคลีน + วงแหวนความชุ่มชื้น % + ป้ายสเปก',
      icon: '💧',
      backdrop: 'cloud-mist',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [
          makeShape({ shapeId: 'frame-corners', name: 'มุมโฟกัส 4 มุม', x: 540, y: 675, w: 960, h: 1220, strokeColor: '#5DA6D8', strokeWidth: 3.5 }),
          makeText({ role: 'tag', name: 'หมวดสินค้า', text: 'DERMA REVIEW  •  DAILY CARE', x: 145, y: 132, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '700', letterSpacing: 4, align: 'left', color: '#4E97CA' }),
          makeText({ role: 'headline', name: 'ชื่อสินค้า', text: 'มอยส์เจอไรเซอร์กู้ผิว', x: 145, y: 205, fontFamily: 'LINESeedTH', fontSize: 64, fontWeight: '700', align: 'left', color: '#1B354B' }),
          makeShape({ shapeId: 'underline-double', name: 'เส้นใต้คู่', x: 350, y: 262, w: 410, h: 32, strokeColor: '#6BB0DE', strokeWidth: 3.5 }),

          makeShape({ shapeId: 'arrow-elbow', name: 'เส้นชี้เนื้อสัมผัส', x: 740, y: 470, w: 260, h: 110, strokeColor: '#2E78B0', strokeWidth: 3.5, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'สเปก 1', text: 'TEXTURE\nเนื้อครีมบางเบา ซึมไว', x: 875, y: 405, fontFamily: 'Prompt', fontSize: 26, fontWeight: '600', align: 'right', color: '#1B354B', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.94, bgPadX: 16, bgPadY: 8, bgRadius: 10 }),

          makeShape({ shapeId: 'arrow-elbow', name: 'เส้นชี้ส่วนผสม', x: 335, y: 745, w: 260, h: 110, flipX: true, strokeColor: '#2E78B0', strokeWidth: 3.5, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'สเปก 2', text: 'KEY ACTIVES\nCeramide + Panthenol', x: 205, y: 680, fontFamily: 'Prompt', fontSize: 26, fontWeight: '600', align: 'left', color: '#1B354B', bgStyle: 'brand-tag', bgColor: '#FFFFFF', bgOpacity: 0.94, bgPadX: 16, bgPadY: 8, bgRadius: 10 }),

          makeShape({ shapeId: 'icon-score-ring', name: 'วงแหวนความชุ่มชื้น', x: 860, y: 1090, w: 155, h: 155, strokeColor: '#2E78B0', strokeWidth: 5.5, paramValue: 95, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'tag', name: 'ป้ายคะแนน', text: 'ความชุ่มชื้น', x: 860, y: 1196, fontFamily: 'Prompt', fontSize: 24, fontWeight: '700', color: '#1E4A6D' }),

          makeShape({ shapeId: 'icon-droplets', name: 'ไอคอนหยดน้ำ', x: 175, y: 1115, w: 96, h: 96, strokeColor: '#4E97CA', strokeWidth: 4, haloColor: '#FFFFFF', haloWidth: 2 }),
          makeText({ role: 'body', name: 'สรุปรีวิว', text: '“อ่อนโยน ไม่มีน้ำหอม\nผิวแข็งแรงขึ้นตั้งแต่สัปดาห์แรก”', x: 470, y: 1115, fontFamily: 'Prompt', fontSize: 30, fontWeight: '500', align: 'left', color: '#1B354B', bgStyle: 'cloud-card', bgColor: '#FFFFFF', bgOpacity: 0.94, bgPadX: 28, bgPadY: 18, bgRadius: 30 })
        ];
      }
    },

    // ==================== 8. BLANK CLEAN ====================
    {
      id: 'blank-clean',
      name: 'หน้าว่าง (เริ่มตกแต่งเอง)',
      desc: 'ล้างของตกแต่งทั้งหมด คงรูปโต๊ะสกินแคร์ไว้',
      icon: '🤍',
      backdrop: 'clean-white-desk',
      bgBlur: 0,
      scrimTop: 0,
      scrimBot: 0,
      build() {
        return [];
      }
    }
  ];

  global.SkincarePresets = {
    CANVAS_W,
    CANVAS_H,
    BUILTIN_FONTS,
    BACKDROPS,
    PALETTES,
    PRESETS,
    uid,
    makeText,
    makeShape,
    makeImage
  };
})(window);
