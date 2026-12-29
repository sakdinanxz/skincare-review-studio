/* ============================================================================
 * Skincare Desk Review Studio — Curated Fonts, Palettes, Backdrops & Presets
 * Exact IG 4:5 Portrait Canvas: 1080 x 1350 px
 * ============================================================================ */

(function (global) {
  'use strict';

  const CANVAS_W = 1080;
  const CANVAS_H = 1350;

  // Curated Thai + English editorial & handwritten fonts
  const BUILTIN_FONTS = [
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'LINE Seed Sans TH (Offline)', family: 'LINESeedTH' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Prompt (พร้อมท์)', family: 'Prompt' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Anuphan (อนุพันธ์)', family: 'Anuphan' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'IBM Plex Sans Thai', family: 'IBM Plex Sans Thai' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Noto Sans Thai', family: 'Noto Sans Thai' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Kanit (คณิต)', family: 'Kanit' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Mitr (มิตร)', family: 'Mitr' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Sarabun (สารบรรณ)', family: 'Sarabun' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'K2D', family: 'K2D' },
    { group: 'ไทยสไตล์คลีน / โมเดิร์น', label: 'Niramit (นิรมิต)', family: 'Niramit' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Mali (มะลิ — ลายมือน่ารัก)', family: 'Mali' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Itim (ไอติม — มนละมุน)', family: 'Itim' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Sriracha (ศรีราชา — พู่กัน)', family: 'Sriracha' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Charm (ชาม — หรูละมุน)', family: 'Charm' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Pattaya (พัทยา)', family: 'Pattaya' },
    { group: 'ไทยลายมือ / รีวิวน่ารัก', label: 'Chonburi (ชลบุรี — Editorial)', family: 'Chonburi' },
    { group: 'อังกฤษ Editorial / Script', label: 'Playfair Display (Serif)', family: 'Playfair Display' },
    { group: 'อังกฤษ Editorial / Script', label: 'Cormorant Garamond (Serif)', family: 'Cormorant Garamond' },
    { group: 'อังกฤษ Editorial / Script', label: 'DM Serif Display', family: 'DM Serif Display' },
    { group: 'อังกฤษ Editorial / Script', label: 'Caveat (Handwritten)', family: 'Caveat' },
    { group: 'อังกฤษ Editorial / Script', label: 'Dancing Script (Script)', family: 'Dancing Script' },
    { group: 'อังกฤษ Editorial / Script', label: 'Montserrat (Minimal Sans)', family: 'Montserrat' },
    { group: 'อังกฤษ Editorial / Script', label: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans' }
  ];

  // Aesthetic Paper / Desk Backdrops (used when no photo is uploaded or behind transparent photos)
  const BACKDROPS = [
    { id: 'warm-cream', name: 'ครีมกระดาษอุ่น', bg1: '#F7F1E8', bg2: '#EAE0D0', ink: '#3B2F2A' },
    { id: 'soft-linen', name: 'ผ้าลินินขาวนวล', bg1: '#FAF9F6', bg2: '#ECE8E1', ink: '#2A2725' },
    { id: 'sage-mist', name: 'เขียวเสจคลีน', bg1: '#EEF2EC', bg2: '#DCE5D8', ink: '#29372B' },
    { id: 'milky-peach', name: 'พีชนมละมุน', bg1: '#FAF0E9', bg2: '#F2DDD0', ink: '#4A2F28' },
    { id: 'blush-milk', name: 'ชมพูตุ่นมินิมอล', bg1: '#F8EFF1', bg2: '#ECDCE0', ink: '#452A31' },
    { id: 'cafe-latte', name: 'โต๊ะไม้ลาเต้', bg1: '#DFD1BF', bg2: '#C7B49B', ink: '#2D221B' },
    { id: 'espresso-mood', name: 'ดาร์กเอสเพรสโซ่', bg1: '#352D28', bg2: '#1F1A17', ink: '#F7F1E8' }
  ];

  // 1-Click Color Palettes to recolor all line-art & typography harmoniously
  const PALETTES = [
    { id: 'white-photo', name: 'ขาวคลีน (บนรูปโต๊ะ)', primary: '#FFFFFF', secondary: '#F7EFE6', accent: '#F2D3B3', halo: '#2C231E' },
    { id: 'espresso-ink', name: 'หมึกน้ำตาลเอสเพรสโซ่', primary: '#3A2E28', secondary: '#6D584D', accent: '#C68B6B', halo: '#FFFFFF' },
    { id: 'terracotta', name: 'เทอร์ราคอตต้าอุ่น', primary: '#9C523B', secondary: '#4A332B', accent: '#E6B39A', halo: '#FFF9F4' },
    { id: 'sage-botanical', name: 'เขียวพฤกษศาสตร์', primary: '#3F5A45', secondary: '#26382A', accent: '#A8BFA9', halo: '#F6F9F5' },
    { id: 'dusty-rose', name: 'กุหลาบตุ่นละมุน', primary: '#8C4E59', secondary: '#47292F', accent: '#E2B4BC', halo: '#FFF8F9' },
    { id: 'editorial-black', name: 'ดำนิตยสารคลีน', primary: '#181818', secondary: '#4A4A4A', accent: '#D9C7B2', halo: '#FFFFFF' }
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
      role: props.role || 'body', // 'headline' | 'body' | 'tag'
      text: 'ข้อความรีวิว',
      x: 540,
      y: 200,
      rotation: 0,
      fontFamily: 'LINESeedTH',
      fontSize: 44,
      fontWeight: '700',
      fontStyle: 'normal',
      letterSpacing: 0,
      lineHeight: 1.32,
      align: 'center',
      color: '#3A2E28',
      opacity: 1,
      strokeColor: '#FFFFFF',
      strokeWidth: 0,
      shadowBlur: 0,
      shadowColor: 'rgba(20,15,12,0.35)',
      shadowOffsetY: 3,
      bgStyle: 'none', // 'none' | 'pill' | 'box' | 'outline' | 'highlighter' | 'glass'
      bgColor: '#FFFFFF',
      bgOpacity: 0.85,
      bgPadX: 22,
      bgPadY: 10,
      bgRadius: 999,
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
      strokeColor: '#3A2E28',
      strokeWidth: 4,
      lineStyle: 'solid', // 'solid' | 'dashed' | 'dotted'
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

  const PRESETS = [
    {
      id: 'desk-callouts',
      name: 'ชี้จุดโต๊ะสกินแคร์ (Desk Callouts)',
      desc: 'ลูกศรลายเส้นชี้ขวด 3 จุด + หัวข้อ Editorial + ดาวรีวิว',
      icon: '🧴',
      backdrop: 'warm-cream',
      build() {
        return [
          makeShape({ shapeId: 'frame-double-border', name: 'กรอบเส้นคู่', x: 540, y: 675, w: 1004, h: 1274, strokeColor: '#FFFFFF', strokeWidth: 2, opacity: 0.72, haloWidth: 0 }),
          makeText({ role: 'tag', name: 'แท็กบน', text: 'MY SKINCARE DESK  •  DAILY EDIT', x: 540, y: 112, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '600', letterSpacing: 5, color: '#FFFFFF', shadowBlur: 10 }),
          makeText({ role: 'headline', name: 'หัวข้อหลัก', text: 'เปิดกรุโต๊ะสกินแคร์', x: 540, y: 184, fontFamily: 'LINESeedTH', fontSize: 74, fontWeight: '700', color: '#FFFFFF', shadowBlur: 16 }),
          makeShape({ shapeId: 'underline-hand', name: 'ขีดเส้นใต้หัวข้อ', x: 540, y: 236, w: 460, h: 36, strokeColor: '#FFFFFF', strokeWidth: 4.5, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeShape({ shapeId: 'icon-sparkles', name: 'ดาววิ้งมุมขวา', x: 878, y: 165, w: 88, h: 88, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1 }),

          // Callout 1 (Left bottle)
          makeShape({ shapeId: 'arrow-curve-right', name: 'ลูกศรชี้ขวด 1', x: 305, y: 495, w: 170, h: 105, rotation: 18, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'body', name: 'ป้ายสินค้า 1', text: '01. น้ำตบผิวฟู\nซึมไวไม่เหนอะ', x: 205, y: 410, fontFamily: 'Mali', fontSize: 30, fontWeight: '600', align: 'left', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.86, bgPadX: 22, bgPadY: 12, bgRadius: 20 }),

          // Callout 2 (Right bottle)
          makeShape({ shapeId: 'arrow-curve-left', name: 'ลูกศรชี้ขวด 2', x: 755, y: 635, w: 175, h: 110, rotation: -12, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'body', name: 'ป้ายสินค้า 2', text: '02. เซรั่มกู้ผิวใส\nใช้หมดไป 3 ขวด!', x: 850, y: 540, fontFamily: 'Mali', fontSize: 30, fontWeight: '600', align: 'right', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.86, bgPadX: 22, bgPadY: 12, bgRadius: 20 }),

          // Callout 3 (Center-bottom bottle circled)
          makeShape({ shapeId: 'circle-oval', name: 'วงเน้นตัวลูกรัก', x: 525, y: 845, w: 250, h: 200, rotation: -8, strokeColor: '#FFFFFF', strokeWidth: 4.5, sketchDouble: true, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeShape({ shapeId: 'arrow-loopy', name: 'ลูกศรม้วนหาง', x: 355, y: 970, w: 185, h: 120, rotation: -20, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'body', name: 'ป้ายตัวลูกรัก', text: '★ ตัวนี้ห้ามพลาด!\nมอยส์ล็อกชุ่มชื้นทั้งคืน', x: 245, y: 1060, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', align: 'left', color: '#FFFFFF', bgStyle: 'highlighter', bgColor: '#8C624A', bgOpacity: 0.82, bgPadX: 18, bgPadY: 8, bgRadius: 10 }),

          // Bottom Rating & Footer
          makeShape({ shapeId: 'icon-stars', name: 'ดาวคะแนน', x: 820, y: 1170, w: 215, h: 42, strokeColor: '#FFFFFF', strokeWidth: 3, paramValue: 5, haloColor: '#2C231E', haloWidth: 1 }),
          makeText({ role: 'tag', name: 'แคปชั่นล่าง', text: 'ผิวแพ้ง่ายใช้ได้ • รีวิวจากการใช้จริง 100%', x: 540, y: 1245, fontFamily: 'Prompt', fontSize: 26, fontWeight: '500', color: '#FFFFFF', shadowBlur: 10 })
        ];
      }
    },
    {
      id: 'holy-grail',
      name: 'ลูกรักประจำเดือน (Holy Grail)',
      desc: 'กรอบซุ้มโค้งสไตล์เกาหลี + วงรีเน้นขวด + โน้ตลายมือ',
      icon: '✨',
      backdrop: 'soft-linen',
      build() {
        return [
          makeShape({ shapeId: 'frame-arch', name: 'กรอบซุ้มโค้ง', x: 540, y: 695, w: 860, h: 1130, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#3A2E28', haloWidth: 1 }),
          makeShape({ shapeId: 'icon-wreath', name: 'ช่อมะกอก Best Pick', x: 540, y: 200, w: 155, h: 135, strokeColor: '#FFFFFF', strokeWidth: 3, haloColor: '#3A2E28', haloWidth: 1 }),
          makeText({ role: 'tag', name: 'ป้ายปี', text: 'TOP PICK', x: 540, y: 198, fontFamily: 'Montserrat', fontSize: 20, fontWeight: '700', letterSpacing: 3, color: '#FFFFFF', shadowBlur: 8 }),
          makeText({ role: 'headline', name: 'หัวข้ออังกฤษ', text: 'Holy Grail Skincare', x: 540, y: 312, fontFamily: 'Playfair Display', fontSize: 68, fontWeight: '700', fontStyle: 'italic', color: '#FFFFFF', shadowBlur: 14 }),
          makeText({ role: 'body', name: 'ซับไตเติลไทย', text: 'ลูกรักบนโต๊ะที่หยิบใช้ทุกวันแบบไม่นอกใจ', x: 540, y: 378, fontFamily: 'Prompt', fontSize: 30, fontWeight: '500', color: '#FFFFFF', shadowBlur: 10 }),

          makeShape({ shapeId: 'circle-double', name: 'วงกลมเน้นสินค้า', x: 540, y: 720, w: 360, h: 360, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#3A2E28', haloWidth: 1.5 }),
          makeShape({ shapeId: 'icon-heart', name: 'หัวใจลูกรัก', x: 755, y: 545, w: 72, h: 66, rotation: 14, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#3A2E28', haloWidth: 1.2 }),
          makeShape({ shapeId: 'icon-droplets', name: 'หยดน้ำชุ่มชื้น', x: 315, y: 555, w: 86, h: 86, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#3A2E28', haloWidth: 1.2 }),

          makeShape({ shapeId: 'divider-sparkle', name: 'เส้นคั่นดาว', x: 540, y: 1030, w: 460, h: 48, strokeColor: '#FFFFFF', strokeWidth: 3 }),
          makeText({ role: 'body', name: 'จุดเด่นรีวิว', text: '✓ เนื้อบางเบา ซึมไวภายใน 5 วิ\n✓ ผิวดูอิ่มน้ำ แต่งหน้าติดทนขึ้น', x: 540, y: 1122, fontFamily: 'Mali', fontSize: 32, fontWeight: '600', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 30, bgPadY: 16, bgRadius: 22 }),
          makeShape({ shapeId: 'icon-stars', name: 'คะแนน 5 ดาว', x: 540, y: 1218, w: 220, h: 44, strokeColor: '#FFFFFF', strokeWidth: 3, paramValue: 5 })
        ];
      }
    },
    {
      id: 'am-pm-routine',
      name: 'รูทีนเช้า-เย็น (AM / PM Split)',
      desc: 'แบ่งฝั่งพระอาทิตย์-พระจันทร์ + สเต็ปรูทีน 1-2-3',
      icon: '☀️',
      backdrop: 'sage-mist',
      build() {
        return [
          makeText({ role: 'headline', name: 'หัวข้อหลัก', text: 'AM & PM SKINCARE', x: 540, y: 120, fontFamily: 'Playfair Display', fontSize: 64, fontWeight: '700', color: '#3A2E28', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 40, bgPadY: 12 }),
          makeText({ role: 'body', name: 'คำโปรย', text: 'จัดโต๊ะรูทีนกู้ผิวใส เช้า-เย็น ฉบับคนเวลาน้อย', x: 540, y: 204, fontFamily: 'Prompt', fontSize: 30, fontWeight: '500', color: '#FFFFFF', shadowBlur: 12 }),

          // Center vertical dashed divider (rotated line)
          makeShape({ shapeId: 'line-dotted', name: 'เส้นแบ่งกลาง', x: 540, y: 745, w: 860, h: 24, rotation: 90, strokeColor: '#FFFFFF', strokeWidth: 4, opacity: 0.9 }),

          // AM Side (Left)
          makeShape({ shapeId: 'icon-sun', name: 'ไอคอนพระอาทิตย์', x: 270, y: 330, w: 105, h: 105, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'tag', name: 'หัวข้อ AM', text: 'MORNING • เช้า', x: 270, y: 425, fontFamily: 'LINESeedTH', fontSize: 34, fontWeight: '700', color: '#3A2E28', bgStyle: 'pill', bgColor: '#FFF8EC', bgOpacity: 0.92, bgPadX: 24, bgPadY: 8 }),
          makeShape({ shapeId: 'arrow-dashed-dot', name: 'ชี้ฝั่งเช้า', x: 260, y: 840, w: 190, h: 80, rotation: 15, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'โน้ตเช้า', text: '1. วิตามินซีผิวไบรท์\n2. มอยส์เจลบางเบา\n3. กันแดด SPF50+', x: 270, y: 1085, fontFamily: 'Mali', fontSize: 29, fontWeight: '600', align: 'left', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 26, bgPadY: 16, bgRadius: 20 }),

          // PM Side (Right)
          makeShape({ shapeId: 'icon-moon', name: 'ไอคอนพระจันทร์', x: 810, y: 330, w: 105, h: 105, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'tag', name: 'หัวข้อ PM', text: 'NIGHT • เย็น', x: 810, y: 425, fontFamily: 'LINESeedTH', fontSize: 34, fontWeight: '700', color: '#FFFFFF', bgStyle: 'pill', bgColor: '#3A2E28', bgOpacity: 0.88, bgPadX: 26, bgPadY: 8 }),
          makeShape({ shapeId: 'arrow-dashed-dot', name: 'ชี้ฝั่งเย็น', x: 815, y: 840, w: 190, h: 80, rotation: -15, flipX: true, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'โน้ตเย็น', text: '1. คลีนซิ่งออยล์\n2. เซรั่มเรตินอล/เปปไทด์\n3. สลีปปิ้งมาสก์', x: 810, y: 1085, fontFamily: 'Mali', fontSize: 29, fontWeight: '600', align: 'left', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 26, bgPadY: 16, bgRadius: 20 }),

          makeText({ role: 'tag', name: 'เครดิตล่าง', text: '@YOUR.IG.HANDLE  •  SAVE FOR LATER', x: 540, y: 1265, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '600', letterSpacing: 4, color: '#FFFFFF', shadowBlur: 10 })
        ];
      }
    },
    {
      id: 'hero-spotlight',
      name: 'เจาะสเปกตัวเดียว (Product Spotlight)',
      desc: 'เส้นชี้หักมุม Editorial + วงแหวนคะแนน % + ไอคอนดรอปเปอร์',
      icon: '💧',
      backdrop: 'milky-peach',
      build() {
        return [
          makeShape({ shapeId: 'frame-corners', name: 'มุมโฟกัส 4 มุม', x: 540, y: 675, w: 960, h: 1220, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1 }),
          makeText({ role: 'tag', name: 'หมวดสินค้า', text: 'HONEST REVIEW  •  SERUM', x: 145, y: 132, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '600', letterSpacing: 4, align: 'left', color: '#FFFFFF', shadowBlur: 10 }),
          makeText({ role: 'headline', name: 'ชื่อสินค้า', text: 'เซรั่มไฮยาเติมน้ำผิว', x: 145, y: 205, fontFamily: 'LINESeedTH', fontSize: 66, fontWeight: '700', align: 'left', color: '#FFFFFF', shadowBlur: 14 }),
          makeShape({ shapeId: 'underline-double', name: 'เส้นใต้คู่', x: 350, y: 262, w: 410, h: 32, strokeColor: '#FFFFFF', strokeWidth: 3.5 }),

          // Editorial elbow pointer 1 (Texture)
          makeShape({ shapeId: 'arrow-elbow', name: 'เส้นชี้เนื้อสัมผัส', x: 740, y: 470, w: 260, h: 110, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'สเปก 1', text: 'TEXTURE\nเนื้อเจลใส บางเบา', x: 875, y: 410, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', align: 'right', color: '#FFFFFF', shadowBlur: 12 }),

          // Editorial elbow pointer 2 (Ingredients)
          makeShape({ shapeId: 'arrow-elbow', name: 'เส้นชี้ส่วนผสม', x: 335, y: 745, w: 260, h: 110, flipX: true, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'สเปก 2', text: 'KEY ACTIVES\n5% Panthenol + Hya', x: 200, y: 685, fontFamily: 'Prompt', fontSize: 28, fontWeight: '600', align: 'left', color: '#FFFFFF', shadowBlur: 12 }),

          // Score Ring + Dropper icon
          makeShape({ shapeId: 'icon-score-ring', name: 'วงแหวนความชุ่มชื้น', x: 860, y: 1090, w: 155, h: 155, strokeColor: '#FFFFFF', strokeWidth: 5, paramValue: 95, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'tag', name: 'ป้ายคะแนน', text: 'ความชุ่มชื้น', x: 860, y: 1196, fontFamily: 'Prompt', fontSize: 24, fontWeight: '600', color: '#FFFFFF', shadowBlur: 10 }),

          makeShape({ shapeId: 'icon-dropper', name: 'ไอคอนดรอปเปอร์', x: 180, y: 1115, w: 84, h: 130, strokeColor: '#FFFFFF', strokeWidth: 3.5, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'สรุปรีวิว', text: '“ผิวนุ่มฟูตั้งแต่คืนแรก\nไม่มีน้ำหอม ผิวแพ้ง่ายเลิฟ”', x: 465, y: 1115, fontFamily: 'Mali', fontSize: 32, fontWeight: '600', align: 'left', color: '#3A2E28', bgStyle: 'glass', bgColor: '#FFFFFF', bgOpacity: 0.88, bgPadX: 28, bgPadY: 16, bgRadius: 20 })
        ];
      }
    },
    {
      id: 'polaroid-diary',
      name: 'ไดอารี่โพลารอยด์ + เทปแปะ',
      desc: 'กรอบโพลารอยด์ + Washi Tape 2 มุม + ลายมือรีวิวละมุน',
      icon: '📷',
      backdrop: 'blush-milk',
      build() {
        return [
          makeShape({ shapeId: 'frame-polaroid', name: 'กรอบโพลารอยด์', x: 540, y: 690, w: 860, h: 1060, rotation: -1.5, strokeColor: '#3A2E28', strokeWidth: 4, fillColor: '#FFFFFF', fillOpacity: 0.14 }),
          makeShape({ shapeId: 'washi-tape', name: 'เทปมุมซ้ายบน', x: 205, y: 185, w: 220, h: 64, rotation: -32, strokeColor: '#3A2E28', strokeWidth: 3, fillColor: '#EFE4D6', fillOpacity: 0.72 }),
          makeShape({ shapeId: 'washi-tape', name: 'เทปมุมขวาล่าง', x: 870, y: 1180, w: 210, h: 60, rotation: -26, strokeColor: '#3A2E28', strokeWidth: 3, fillColor: '#EFE4D6', fillOpacity: 0.72 }),
          makeShape({ shapeId: 'icon-flower', name: 'ดอกคาโมมายล์', x: 880, y: 205, w: 105, h: 105, strokeColor: '#3A2E28', strokeWidth: 3 }),
          makeShape({ shapeId: 'icon-sparkles', name: 'ดาววิ้งซ้ายล่าง', x: 180, y: 1020, w: 88, h: 88, strokeColor: '#3A2E28', strokeWidth: 3 }),

          makeText({ role: 'headline', name: 'หัวข้อไดอารี่', text: 'Skincare Diary ✿', x: 540, y: 1025, fontFamily: 'Caveat', fontSize: 82, fontWeight: '700', color: '#3A2E28' }),
          makeText({ role: 'body', name: 'โน้ตใต้ภาพ', text: 'มุมโปรดก่อนนอน — ช่วงนี้อินกับงานผิวฉ่ำโกลว์สุดๆ', x: 540, y: 1105, fontFamily: 'Mali', fontSize: 32, fontWeight: '600', color: '#5A483E' }),
          makeShape({ shapeId: 'icon-stars', name: 'ดาวรีวิว', x: 540, y: 1165, w: 195, h: 36, strokeColor: '#3A2E28', strokeWidth: 2.8, paramValue: 5 })
        ];
      }
    },
    {
      id: 'magazine-minimal',
      name: 'ปกนิตยสารมินิมอล (Editorial)',
      desc: 'ฟอนต์ Serif หรูคลีน + เส้นคั่นใบไม้ + กรอบบาง',
      icon: '📖',
      backdrop: 'cafe-latte',
      build() {
        return [
          makeText({ role: 'tag', name: 'เลขฉบับ', text: 'ISSUE NO. 04   •   BEAUTY DESK', x: 540, y: 98, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '600', letterSpacing: 6, color: '#FFFFFF', shadowBlur: 10 }),
          makeText({ role: 'headline', name: 'หัวข้อนิตยสาร', text: 'THE GLOW EDIT', x: 540, y: 190, fontFamily: 'Cormorant Garamond', fontSize: 106, fontWeight: '700', letterSpacing: 6, color: '#FFFFFF', shadowBlur: 16 }),
          makeShape({ shapeId: 'divider-botanical', name: 'เส้นคั่นใบไม้', x: 540, y: 268, w: 540, h: 56, strokeColor: '#FFFFFF', strokeWidth: 3 }),
          makeText({ role: 'body', name: 'คำโปรยรอง', text: 'รวมไอเท็มกู้ผิวโทรมที่วางติดโต๊ะตลอดปี', x: 540, y: 328, fontFamily: 'Anuphan', fontSize: 32, fontWeight: '500', color: '#FFFFFF', shadowBlur: 12 }),

          makeShape({ shapeId: 'icon-leaf', name: 'ใบไม้มุมซ้าย', x: 145, y: 1130, w: 115, h: 140, rotation: -14, strokeColor: '#FFFFFF', strokeWidth: 3, haloColor: '#2C231E', haloWidth: 1 }),
          makeText({ role: 'body', name: 'คำคมรีวิว', text: 'Less steps, better barrier.\nสกินแคร์น้อยชิ้น แต่ผิวแข็งแรงขึ้นจริง', x: 540, y: 1165, fontFamily: 'Prompt', fontSize: 30, fontWeight: '500', color: '#FFFFFF', shadowBlur: 12 }),
          makeShape({ shapeId: 'flourish-loop', name: 'ลวดลายปิดท้าย', x: 540, y: 1252, w: 280, h: 46, strokeColor: '#FFFFFF', strokeWidth: 2.8 })
        ];
      }
    },
    {
      id: 'compare-duo',
      name: 'เทียบ 2 ตัว / จับคู่ใช้ (Duo Match)',
      desc: 'ลูกศรสองทางเชื่อมสินค้า 2 ขวด + กรอบคำพูดสรุป',
      icon: '⚖️',
      backdrop: 'warm-cream',
      build() {
        return [
          makeText({ role: 'headline', name: 'หัวข้อหลัก', text: 'จับคู่ใช้แล้วปัง!', x: 540, y: 138, fontFamily: 'LINESeedTH', fontSize: 72, fontWeight: '700', color: '#FFFFFF', shadowBlur: 14 }),
          makeShape({ shapeId: 'line-wavy', name: 'เส้นคลื่น', x: 540, y: 198, w: 380, h: 28, strokeColor: '#FFFFFF', strokeWidth: 4 }),

          makeShape({ shapeId: 'arrow-double', name: 'ลูกศรเชื่อม 2 ตัว', x: 540, y: 540, w: 240, h: 80, strokeColor: '#FFFFFF', strokeWidth: 4.5, haloColor: '#2C231E', haloWidth: 1.5 }),
          makeText({ role: 'tag', name: 'ป้ายตรงกลาง', text: 'BEST DUO', x: 540, y: 482, fontFamily: 'Montserrat', fontSize: 22, fontWeight: '700', letterSpacing: 3, color: '#3A2E28', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 22, bgPadY: 6 }),

          makeShape({ shapeId: 'speech-bubble', name: 'กรอบคำพูดซ้าย', x: 265, y: 365, w: 320, h: 155, strokeColor: '#FFFFFF', strokeWidth: 4, fillColor: '#FFFFFF', fillOpacity: 0.22, haloColor: '#2C231E', haloWidth: 1 }),
          makeText({ role: 'body', name: 'ข้อความซ้าย', text: 'ตัวที่ 1: เตรียมผิว\nผลัดเซลล์เบาๆ', x: 265, y: 345, fontFamily: 'Mali', fontSize: 29, fontWeight: '600', color: '#FFFFFF', shadowBlur: 8 }),

          makeShape({ shapeId: 'speech-bubble', name: 'กรอบคำพูดขวา', x: 815, y: 365, w: 320, h: 155, flipX: true, strokeColor: '#FFFFFF', strokeWidth: 4, fillColor: '#FFFFFF', fillOpacity: 0.22, haloColor: '#2C231E', haloWidth: 1 }),
          makeText({ role: 'body', name: 'ข้อความขวา', text: 'ตัวที่ 2: ล็อกความชุ่ม\nปลอบประโลมผิว', x: 815, y: 345, fontFamily: 'Mali', fontSize: 29, fontWeight: '600', color: '#FFFFFF', shadowBlur: 8 }),

          makeShape({ shapeId: 'brace-curly', name: 'ปีกการวบสรุป', x: 540, y: 1035, w: 560, h: 68, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.2 }),
          makeText({ role: 'body', name: 'สรุปคู่หู', text: 'ผลลัพธ์: ผิวเรียบเนียนขึ้นใน 14 วัน ✨', x: 540, y: 1130, fontFamily: 'Prompt', fontSize: 34, fontWeight: '600', color: '#3A2E28', bgStyle: 'pill', bgColor: '#FFFFFF', bgOpacity: 0.92, bgPadX: 34, bgPadY: 14 }),
          makeShape({ shapeId: 'icon-check-circle', name: 'ติ๊กถูกผ่าน', x: 890, y: 1130, w: 72, h: 72, strokeColor: '#FFFFFF', strokeWidth: 4, haloColor: '#2C231E', haloWidth: 1.2 })
        ];
      }
    },
    {
      id: 'blank-clean',
      name: 'หน้าว่าง (เริ่มตกแต่งเอง)',
      desc: 'ล้างของตกแต่งทั้งหมด คงรูปโต๊ะสกินแคร์ไว้',
      icon: '🤍',
      backdrop: 'warm-cream',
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
    makeShape
  };
})(window);
