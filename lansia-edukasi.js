(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  function toYouTubeEmbed(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) {
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
      }
      if (u.hostname.includes('youtube.com')) {
        const v = u.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
        if (u.pathname.startsWith('/embed/')) return url;
      }
    } catch (_e) {}
    return null;
  }

  function getVideoSteps(video) {
    if (!video) return [];
    if (Array.isArray(video.langkahDetail) && video.langkahDetail.length > 0) {
      return video.langkahDetail;
    }
    const raw = video.panduanTeks || [];
    return raw.map((t, i) => {
      const clean = String(t || '').replace(/^\d+\.\s*/, '');
      return {
        animKey: video.urlOrPreset || 'rom_lansia',
        judulLangkah: `Langkah ${i + 1}`,
        hitungan: 'Ikuti Pelan-Pelan',
        layarTeks: clean,
        narasi: clean,
        jedaDetik: 5
      };
    });
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 5) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const head = 13;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBadgePill(ctx, x, y, text, bg = '#fef3c7', fg = '#92400e', align = 'center') {
    ctx.save();
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    const padX = 16;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 32;
    const left = align === 'center' ? x - w / 2 : x;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(left, y, w, h, 16);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(text, left + w / 2, y + 22);
    ctx.restore();
  }

  function drawCrossMark(ctx, x, y, r, color = '#dc2626') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    const d = r * 0.65;
    ctx.beginPath();
    ctx.moveTo(x - d, y - d);
    ctx.lineTo(x + d, y + d);
    ctx.stroke();
    ctx.restore();
  }

  function drawCheckBadge(ctx, x, y, r = 18) {
    ctx.save();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.45, y);
    ctx.lineTo(x - r * 0.1, y + r * 0.38);
    ctx.lineTo(x + r * 0.48, y - r * 0.36);
    ctx.stroke();
    ctx.restore();
  }

  function drawChair(ctx, cx, floorY) {
    ctx.save();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.roundRect(cx - 56, floorY - 126, 16, 126, 6);
    ctx.roundRect(cx - 56, floorY - 68, 108, 18, 8);
    ctx.roundRect(cx + 34, floorY - 54, 14, 54, 6);
    ctx.fill();
    ctx.restore();
  }

  function drawFriendlyPerson(ctx, cx, opts = {}) {
    const {
      seated = false,
      showChair = true,
      headShiftX = 0,
      headTilt = 0,
      shoulderY = 0,
      leftArm = null,
      rightArm = null,
      leftLeg = null,
      rightLeg = null,
      happy = true
    } = opts;

    const floorY = 415;
    if (seated && showChair) {
      drawChair(ctx, cx, floorY);
    }

    const hipY = seated ? floorY - 76 : floorY - 115;
    const shoulderBaseY = seated ? hipY - 82 + shoulderY : hipY - 88 + shoulderY;
    const headX = cx + headShiftX;
    const headY = shoulderBaseY - 48;

    ctx.save();
    // Legs
    const drawLeg = (startX, startY, kneeX, kneeY, footX, footY) => {
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(footX + 6, footY + 4, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const lLeg = leftLeg || (seated
      ? [cx - 18, hipY, cx - 22, hipY + 34, cx - 22, floorY - 6]
      : [cx - 18, hipY, cx - 22, hipY + 56, cx - 24, floorY - 6]);
    const rLeg = rightLeg || (seated
      ? [cx + 18, hipY, cx + 22, hipY + 34, cx + 22, floorY - 6]
      : [cx + 18, hipY, cx + 22, hipY + 56, cx + 24, floorY - 6]);

    drawLeg(...lLeg);
    drawLeg(...rLeg);

    // Torso (baju hangat warna teal cerah)
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.roundRect(cx - 34, shoulderBaseY - 6, 68, hipY - shoulderBaseY + 18, 22);
    ctx.fill();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Arms
    const drawArm = (sx, sy, ex, ey, hx, hy) => {
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(hx, hy, 10, 0, Math.PI * 2);
      ctx.fill();
    };

    const lArm = leftArm || [cx - 34, shoulderBaseY + 8, cx - 50, shoulderBaseY + 46, cx - 44, shoulderBaseY + 84];
    const rArm = rightArm || [cx + 34, shoulderBaseY + 8, cx + 50, shoulderBaseY + 46, cx + 44, shoulderBaseY + 84];
    drawArm(...lArm);
    drawArm(...rArm);

    // Neck & Head
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(cx - 10, headY + 24, 20, 22);

    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headTilt);

    // Silver hair halo
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, -4, 38, Math.PI, Math.PI * 2);
    ctx.fill();

    // Face
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-11, -5, 3.8, 0, Math.PI * 2);
    ctx.arc(11, -5, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Glasses (kacamata ramah lansia)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-11, -5, 8, 0, Math.PI * 2);
    ctx.moveTo(-3, -5);
    ctx.lineTo(3, -5);
    ctx.arc(11, -5, 8, 0, Math.PI * 2);
    ctx.stroke();

    // Warm smile
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (happy) {
      ctx.arc(0, 7, 12, 0.12 * Math.PI, 0.88 * Math.PI);
    } else {
      ctx.arc(0, 12, 6, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawSceneIllustration(ctx, animKey, tSec, isPlaying) {
    const osc = isPlaying ? Math.sin(tSec * 2.1) : 0.45;
    const oscSlow = isPlaying ? Math.sin(tSec * 1.25) : 0.4;
    const cx = 225;
    const floorY = 415;

    // Ground/floor bar inside stage
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(24, floorY - 6, 404, 42);

    switch (animKey) {
      case 'rom_leher': {
        const shift = osc * 11;
        drawFriendlyPerson(ctx, cx, { seated: true, headShiftX: shift, headTilt: osc * 0.14 });
        drawArrow(ctx, cx - 54, 208, cx - 102, 208, '#f59e0b', 5);
        drawArrow(ctx, cx + 54, 208, cx + 102, 208, '#f59e0b', 5);
        drawBadgePill(ctx, cx, 102, 'Tengok Kanan ←  → Kiri Pelan');
        break;
      }

      case 'rom_bahu': {
        const lift = -Math.abs(osc) * 14;
        drawFriendlyPerson(ctx, cx, { seated: true, shoulderY: lift });
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx - 48, 252 + lift, 22, 0.2, Math.PI * 1.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 48, 252 + lift, 22, 0.2, Math.PI * 1.7);
        ctx.stroke();
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Putar Bahu Ke Depan & Belakang');
        break;
      }

      case 'rom_siku': {
        const bend = (Math.sin(tSec * 2.0) + 1) / 2;
        const elbowX_L = cx - 46;
        const elbowX_R = cx + 46;
        const elbowY = 298;
        const handX_L = elbowX_L - (1 - bend) * 44;
        const handY_L = elbowY - bend * 44;
        const handX_R = elbowX_R + (1 - bend) * 44;
        const handY_R = elbowY - bend * 44;
        drawFriendlyPerson(ctx, cx, {
          seated: true,
          leftArm: [cx - 34, 264, elbowX_L, elbowY, handX_L, handY_L],
          rightArm: [cx + 34, 264, elbowX_R, elbowY, handX_R, handY_R]
        });
        drawArrow(ctx, cx - 84, 304, cx - 54, 252, '#0284c7', 5);
        drawArrow(ctx, cx + 84, 304, cx + 54, 252, '#0284c7', 5);
        drawBadgePill(ctx, cx, 102, 'Tekuk Siku Menyentuh Bahu');
        break;
      }

      case 'rom_jari': {
        const openAmt = isPlaying ? (Math.sin(tSec * 2.2) + 1) / 2 : 0.85;
        drawBadgePill(ctx, cx, 102, openAmt > 0.45 ? 'Buka Lebar Jari Tangan' : 'Kepalkan Lembut');

        [-86, 86].forEach((dx, hIdx) => {
          const hx = cx + dx;
          const hy = 275;
          ctx.save();
          ctx.translate(hx, hy);
          if (openAmt < 0.25) {
            ctx.rotate(oscSlow * 0.4);
          }
          // Palm
          ctx.fillStyle = '#fed7aa';
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-28, -22, 56, 62, 18);
          ctx.fill();
          ctx.stroke();

          // 5 Fingers
          const fLen = 14 + openAmt * 34;
          [-20, -10, 0, 10, 22].forEach((fx, fIdx) => {
            const angle = (fIdx - 2) * (0.14 * openAmt) * (hIdx === 0 ? 1 : -1);
            ctx.save();
            ctx.translate(fx, -20);
            ctx.rotate(angle);
            ctx.fillStyle = '#fed7aa';
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-5, -fLen, 10, fLen + 4, 5);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });
          ctx.restore();
        });

        // Wrist rotation circle cue
        ctx.save();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, 355, 22, 0, Math.PI * 1.55);
        ctx.stroke();
        ctx.fillStyle = '#0284c7';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Putar Pergelangan Lembut', cx, 396);
        ctx.restore();
        break;
      }

      case 'rom_lutut': {
        const rightActive = isPlaying ? Math.sin(tSec * 0.9) >= 0 : true;
        const ext = isPlaying ? Math.max(0, Math.abs(Math.sin(tSec * 0.9))) : 1;
        const kickL = !rightActive ? ext : 0;
        const kickR = rightActive ? ext : 0;

        drawFriendlyPerson(ctx, cx - 22, {
          seated: true,
          leftLeg: [cx - 40, floorY - 76, cx - 32 + kickL * 42, floorY - 42 - kickL * 24, cx - 32 + kickL * 84, floorY - 6 - kickL * 54],
          rightLeg: [cx - 4, floorY - 76, cx + 10 + kickR * 52, floorY - 42 - kickR * 30, cx + 10 + kickR * 102, floorY - 6 - kickR * 64]
        });
        drawArrow(ctx, cx + 32, 370, cx + 115, 326, '#0284c7', 5);
        drawBadgePill(ctx, cx, 102, rightActive ? 'Luruskan Kaki Kanan • Tahan 3 Detik' : 'Ganti Kaki Kiri • Tahan 3 Detik');
        break;
      }

      case 'rom_telapak': {
        const angle = osc * 0.45;
        drawBadgePill(ctx, cx, 102, angle < 0 ? 'Arahkan Jari Kaki Ke Atas ↑' : 'Arahkan Jari Kaki Ke Bawah ↓');
        // Lower leg
        ctx.save();
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 34;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 40, 180);
        ctx.lineTo(cx - 40, 325);
        ctx.stroke();

        // Foot pivoting at ankle
        ctx.translate(cx - 40, 330);
        ctx.rotate(angle);
        ctx.fillStyle = '#fed7aa';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-18, -16, 128, 36, 18);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        drawArrow(ctx, cx + 100, 320, cx + 100, 260, '#f59e0b', 5);
        drawArrow(ctx, cx + 100, 340, cx + 100, 392, '#0284c7', 5);
        break;
      }

      case 'senam_napas': {
        const inhale = isPlaying ? Math.sin(tSec * 1.15) : 0.7;
        const r = 64 + (inhale + 1) * 18;
        ctx.save();
        ctx.fillStyle = 'rgba(20, 184, 166, 0.16)';
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, 250, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        drawFriendlyPerson(ctx, cx, { seated: false });
        drawBadgePill(
          ctx,
          cx,
          102,
          inhale >= 0 ? 'Tarik Napas Dalam... (1 - 4)' : 'Hembuskan Pelan... (1 - 4)',
          inhale >= 0 ? '#ccfbf1' : '#fef3c7',
          inhale >= 0 ? '#0f766e' : '#92400e'
        );
        break;
      }

      case 'senam_jalan': {
        const stepL = Math.max(0, osc) * 32;
        const stepR = Math.max(0, -osc) * 32;
        drawFriendlyPerson(ctx, cx, {
          leftArm: [cx - 34, 224, cx - 54, 260 - stepR * 0.4, cx - 44, 290 - stepR * 0.8],
          rightArm: [cx + 34, 224, cx + 54, 260 - stepL * 0.4, cx + 44, 290 - stepL * 0.8],
          leftLeg: [cx - 18, 300, cx - 28, 348 - stepL * 0.7, cx - 24, floorY - 6 - stepL],
          rightLeg: [cx + 18, 300, cx + 28, 348 - stepR * 0.7, cx + 24, floorY - 6 - stepR]
        });
        drawBadgePill(ctx, cx, 102, 'Jalan di Tempat Pelan-Pelan');
        break;
      }

      case 'senam_angkat': {
        const up = (Math.sin(tSec * 1.5) + 1) / 2;
        const hx = 56 - up * 26;
        const hy = 300 - up * 164;
        drawFriendlyPerson(ctx, cx, {
          leftArm: [cx - 34, 224, cx - 56, 232 - up * 50, cx - hx, hy],
          rightArm: [cx + 34, 224, cx + 56, 232 - up * 50, cx + hx, hy]
        });
        drawArrow(ctx, cx - 84, 280, cx - 84, 175, '#f59e0b', 5);
        drawArrow(ctx, cx + 84, 280, cx + 84, 175, '#f59e0b', 5);
        drawBadgePill(ctx, cx, 102, up > 0.5 ? 'Angkat Tangan & Tarik Napas ↑' : 'Turunkan Pelan & Buang Napas ↓');
        break;
      }

      case 'senam_tepuk': {
        const clapPhase = (Math.sin(tSec * 2.5) + 1) / 2; // 0 = tepuk, 1 = rentang
        const spread = 14 + clapPhase * 74;
        drawFriendlyPerson(ctx, cx, {
          leftArm: [cx - 34, 224, cx - 44 - clapPhase * 22, 248, cx - spread, 250],
          rightArm: [cx + 34, 224, cx + 44 + clapPhase * 22, 248, cx + spread, 250]
        });
        if (clapPhase < 0.18) {
          ctx.save();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(cx, 250, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawBadgePill(ctx, cx, 102, clapPhase < 0.25 ? '👏 Tepuk Tangan Gembira!' : '↔ Rentangkan Kedua Tangan');
        break;
      }

      case 'senam_pendinginan': {
        const sway = oscSlow * 6;
        drawFriendlyPerson(ctx, cx, { headShiftX: sway, shoulderY: 4 });
        // Refreshing water glass icon beside person
        ctx.save();
        ctx.fillStyle = '#bae6fd';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx + 88, 290, 40, 56, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Minum Air', cx + 108, 366);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Selesai! Lemaskan Badan & Tersenyum', '#dcfce7', '#166534');
        break;
      }

      case 'ht_periksa': {
        // Tensimeter digital + kotak obat teratur
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(80, 155, 165, 195, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#dcfce7';
        ctx.beginPath();
        ctx.roundRect(96, 174, 133, 86, 10);
        ctx.fill();

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 30px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('120 / 80', 162, 218);
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('NORMAL', 162, 244);

        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('Cek Tensi Rutin', 162, 315);

        // Medicine pill card
        ctx.fillStyle = '#eff6ff';
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(265, 190, 128, 150, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(329, 248, 22 + Math.abs(osc) * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('Minum Obat', 329, 302);
        ctx.fillText('Setiap Hari', 329, 322);
        ctx.restore();
        drawCheckBadge(ctx, 378, 196);
        drawBadgePill(ctx, cx, 102, 'Periksa Tensi & Patuhi Jadwal Obat');
        break;
      }

      case 'ht_garam': {
        // 1 sendok teh garam (aman) vs makanan asin dicoret
        ctx.save();
        ctx.fillStyle = '#dcfce7';
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(66, 165, 150, 185, 16);
        ctx.fill();
        ctx.stroke();

        // Spoon icon
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(141, 224, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(141, 220, 56, 8);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(141, 220, 14, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Garam Maksimal', 141, 286);
        ctx.font = 'bold 20px "Segoe UI", sans-serif';
        ctx.fillText('1 Sendok Teh', 141, 314);
        drawCheckBadge(ctx, 200, 174);

        // Makanan asin dicoret
        ctx.fillStyle = '#fee2e2';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(236, 165, 156, 185, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.fillText('KURANGI:', 314, 210);
        ctx.font = '600 16px "Segoe UI", sans-serif';
        ctx.fillText('• Ikan Asin', 314, 245);
        ctx.fillText('• Mi Instan', 314, 275);
        ctx.fillText('• Acar / Kerupuk', 314, 305);
        drawCrossMark(ctx, 366, 185, 20);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Batasi Garam agar Tensi Terkendali');
        break;
      }

      case 'ht_buah': {
        const bob = osc * 7;
        ctx.save();
        // Papaya / Orange fruit
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(135, 255 + bob, 44, 58, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7c2d12';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pepaya', 135, 342);

        // Banana
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 24;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(230, 225 - bob, 44, 0.25 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = '#713f12';
        ctx.fillText('Pisang', 230, 342);

        // Sayur Hijau
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(325, 252 + bob, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#14532d';
        ctx.fillText('Sayur Hijau', 325, 342);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Buah & Sayur Segar Setiap Hari', '#dcfce7', '#166534');
        break;
      }

      case 'ht_tenang': {
        const ring = 62 + Math.abs(oscSlow) * 26;
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, 258, ring, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawFriendlyPerson(ctx, cx, { seated: true });
        drawBadgePill(ctx, cx, 102, 'Duduk Tenang 15 Menit & Tidur Cukup', '#e0f2fe', '#0369a1');
        break;
      }

      case 'gizi_sayur_buah':
      case 'gizi_karbo':
      case 'gizi_lauk': {
        const focusIdx = animKey === 'gizi_sayur_buah' ? [0, 1] : animKey === 'gizi_karbo' ? [2] : [3];
        ctx.save();
        ctx.translate(cx, 266);
        ctx.beginPath();
        ctx.arc(0, 0, 118, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#0f766e';
        ctx.stroke();

        const slices = [
          { start: -Math.PI / 2, end: 0, color: '#86efac', label: 'Sayur', lx: 46, ly: -38, tc: '#14532d' },
          { start: 0, end: Math.PI / 2, color: '#fca5a5', label: 'Buah', lx: 46, ly: 48, tc: '#7f1d1d' },
          { start: Math.PI / 2, end: Math.PI, color: '#fde68a', label: 'Nasi/Ubi', lx: -48, ly: 48, tc: '#78350f' },
          { start: Math.PI, end: Math.PI * 1.5, color: '#93c5fd', label: 'Lauk Sehat', lx: -48, ly: -38, tc: '#1e3a8a' }
        ];

        slices.forEach((s, idx) => {
          const active = focusIdx.includes(idx);
          const r = active ? 112 + osc * 4 : 96;
          ctx.save();
          ctx.globalAlpha = active ? 1 : 0.42;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, s.start, s.end);
          ctx.closePath();
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.strokeStyle = active ? '#0f766e' : '#ffffff';
          ctx.lineWidth = active ? 4 : 2;
          ctx.stroke();

          ctx.fillStyle = s.tc;
          ctx.font = active ? 'bold 17px "Segoe UI", sans-serif' : 'bold 14px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.label, s.lx, s.ly);
          ctx.restore();
        });
        ctx.restore();

        const pillMsg = animKey === 'gizi_sayur_buah'
          ? '1/2 Piring: Sayur & Buah Segar'
          : animKey === 'gizi_karbo'
            ? '1/4 Piring: Nasi Merah / Ubi'
            : '1/4 Piring: Ikan, Tahu, Tempe, Telur';
        drawBadgePill(ctx, cx, 102, pillMsg);
        break;
      }

      case 'gizi_air': {
        // 6-8 gelas air putih + hindari gorengan
        ctx.save();
        for (let i = 0; i < 6; i += 1) {
          const gx = 72 + (i % 3) * 58;
          const gy = i < 3 ? 170 : 255;
          ctx.fillStyle = '#bae6fd';
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(gx, gy, 42, 62, 7);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('6–8 Gelas Air Putih', 150, 348);

        ctx.fillStyle = '#fee2e2';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(256, 178, 146, 165, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.fillText('KURANGI:', 329, 218);
        ctx.font = '600 15px "Segoe UI", sans-serif';
        ctx.fillText('• Gorengan', 329, 248);
        ctx.fillText('• Santan Kental', 329, 276);
        ctx.fillText('• Teh Manis', 329, 304);
        drawCrossMark(ctx, 378, 194, 18);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Cukup Air Putih & Kurangi Minyak/Gula');
        break;
      }

      case 'aman_mandi': {
        ctx.save();
        // Wall & floor
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(65, 155, 320, 225, 16);
        ctx.fill();
        ctx.stroke();

        // Grab bar glowing
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(105, 225);
        ctx.lineTo(205, 225);
        ctx.stroke();
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pegangan Dinding', 155, 258);

        // Non-slip mat
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.roundRect(220, 305, 130, 44, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('Keset Anti-Licin', 285, 333);
        drawCheckBadge(ctx, 355, 182);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Kamar Mandi Aman dengan Pegangan');
        break;
      }

      case 'aman_lampu': {
        const glow = 34 + Math.abs(osc) * 12;
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(65, 155, 320, 225, 16);
        ctx.fill();

        // Warm light beam
        const grad = ctx.createRadialGradient(225, 212, 10, 225, 250, 145);
        grad.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(65, 155, 320, 225);

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(225, 212, glow * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Lampu Terang di Malam Hari', 225, 345);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Nyalakan Lampu Saat Malam Hari');
        break;
      }

      case 'aman_lantai': {
        ctx.save();
        ctx.fillStyle = '#f0fdf4';
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(65, 160, 320, 215, 16);
        ctx.fill();
        ctx.stroke();

        // Clear walking path arrows
        drawArrow(ctx, 130, 338, 130, 200, '#16a34a', 7);
        drawArrow(ctx, 225, 338, 225, 200, '#16a34a', 7);
        drawCheckBadge(ctx, 180, 268, 26);

        // Tangled cable moved aside & crossed
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(285, 275);
        ctx.bezierCurveTo(320, 240, 320, 320, 355, 285);
        ctx.stroke();
        drawCrossMark(ctx, 320, 280, 28);

        ctx.fillStyle = '#14532d';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Jalur Jalan Bersih Tanpa Kabel', 225, 358);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Singkirkan Kabel & Barang di Lantai');
        break;
      }

      case 'aman_berdiri':
      default: {
        // Duduk dulu di tepi kasur sebelum berdiri + sandal kesat
        ctx.save();
        // Bed side
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(56, 330, 155, 76, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        drawFriendlyPerson(ctx, 165, { seated: true, showChair: false });

        ctx.save();
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(245, 180, 152, 160, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = 'bold 17px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1. Duduk Dulu', 321, 222);
        ctx.fillText('   30 Detik', 321, 248);
        ctx.fillText('2. Baru Berdiri', 321, 284);
        ctx.fillText('3. Sandal Kesat', 321, 318);
        ctx.restore();
        drawBadgePill(ctx, cx, 102, 'Bangun Pelan & Pakai Sandal Kesat');
        break;
      }
    }
  }

  function formatMinSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function buildTimeline(steps) {
    let cursor = 0;
    const segments = steps.map((s, idx) => {
      const audioDur = Number(s.audioDur) || Math.max(8, Math.round(String(s.narasi || s.layarTeks || '').length * 0.08));
      const jedaDetik = Number(s.jedaDetik) || 5;
      const duration = audioDur + jedaDetik;
      const startSec = cursor;
      const endSec = cursor + duration;
      cursor = endSec;
      return {
        idx,
        step: s,
        audioDur,
        jedaDetik,
        duration,
        startSec,
        endSec
      };
    });
    return { segments, totalDuration: Math.max(1, cursor) };
  }

  function resolveTimeState(timeline, timeSec) {
    const t = Math.max(0, Math.min(timeline.totalDuration, Number(timeSec) || 0));
    const segs = timeline.segments;
    if (segs.length === 0) {
      return { stepIdx: 0, phase: 'narrate', audioOffset: 0, practiceLeftSec: 0, seg: null };
    }
    let seg = segs[segs.length - 1];
    for (let i = 0; i < segs.length; i += 1) {
      if (t < segs[i].endSec - 0.01 || i === segs.length - 1) {
        seg = segs[i];
        break;
      }
    }
    const offsetInStep = Math.max(0, t - seg.startSec);
    if (offsetInStep < seg.audioDur) {
      return {
        stepIdx: seg.idx,
        phase: 'narrate',
        audioOffset: offsetInStep,
        practiceLeftSec: 0,
        seg
      };
    }
    return {
      stepIdx: seg.idx,
      phase: 'practice',
      audioOffset: seg.audioDur,
      practiceLeftSec: Math.max(0, seg.endSec - t),
      seg
    };
  }

  function drawAnimatedFrame(ctx, w, h, video, stepIdx, steps, tSec, state) {
    const step = steps[stepIdx] || {};
    const totalSteps = Math.max(1, steps.length);
    const { isPlaying, phase, practiceLeftSec, currentTimeSec = 0, totalDuration = 1, playbackRate = 1.0, segments = [] } = state;

    // 1. Background cerah, kontras tinggi ramah mata lansia
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#f0fdfa');
    bgGrad.addColorStop(1, '#dcfce7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Top Header Bar (h = 62)
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${video?.kategori || 'Panduan Sehat'} • Suara Indonesia`, 24, 39);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    const rateLabel = playbackRate !== 1 ? ` • ${playbackRate}x` : '';
    ctx.fillText(`Langkah ${stepIdx + 1} dari ${totalSteps}${rateLabel}`, w - 24, 39);
    ctx.textAlign = 'left';

    // 3. Left Illustration Card (x=24..428, y=82..452)
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, 82, 404, 370, 18);
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    drawSceneIllustration(ctx, step.animKey || video?.urlOrPreset || 'rom_lansia', tSec, isPlaying);
    ctx.restore();

    // 4. Right Text Card (x=450..936, y=82..452)
    const boxX = 450;
    const boxY = 82;
    const boxW = w - boxX - 24;
    const boxH = 370;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    // Hitungan pill
    drawBadgePill(
      ctx,
      boxX + 22,
      boxY + 20,
      `LANGKAH ${stepIdx + 1} • ${step.hitungan || 'Ikuti Pelan'}`,
      '#ccfbf1',
      '#0f766e',
      'left'
    );

    // Judul langkah
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    const titleLines = wrapCanvasText(ctx, step.judulLangkah || `Langkah ${stepIdx + 1}`, boxW - 44);
    titleLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, boxX + 22, boxY + 88 + idx * 30);
    });

    // Penjelasan singkat besar ramah lansia
    const bodyStartY = boxY + 94 + Math.min(2, titleLines.length) * 30;
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 22px "Segoe UI", sans-serif';
    const bodyLines = wrapCanvasText(ctx, step.layarTeks || '', boxW - 44);
    bodyLines.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, boxX + 22, bodyStartY + idx * 32);
    });

    // Live audio / practice status box at bottom of right card
    const statusY = boxY + boxH - 68;
    const statusBg = !isPlaying ? '#f1f5f9' : phase === 'practice' ? '#fef3c7' : '#dcfce7';
    const statusFg = !isPlaying ? '#334155' : phase === 'practice' ? '#92400e' : '#166534';
    ctx.fillStyle = statusBg;
    ctx.beginPath();
    ctx.roundRect(boxX + 20, statusY, boxW - 40, 46, 12);
    ctx.fill();
    ctx.fillStyle = statusFg;
    ctx.font = 'bold 17px "Segoe UI", sans-serif';
    const statusMsg = !isPlaying
      ? '⏸ Dijeda — Tekan Putar atau geser menit di bawah'
      : phase === 'practice'
        ? `⏱️ Silakan Ikuti Gerakan... (${Math.max(1, Math.ceil(practiceLeftSec))} detik lagi)`
        : '🔊 Suara Penjelasan Indonesia Sedang Diputar...';
    ctx.fillText(statusMsg, boxX + 36, statusY + 29);
    ctx.restore();

    // 5. Bottom Subtitle & Minute Progress Strip (y = 470..540)
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(0, h - 70, w, 70);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    const footerStatus = isPlaying
      ? `▶ ${step.judulLangkah || video?.judul || ''}`
      : `⏸ ${step.judulLangkah || 'Siap Diputar'}`;
    ctx.fillText(footerStatus, 24, h - 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px "Segoe UI", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${formatMinSec(currentTimeSec)} / ${formatMinSec(totalDuration)}`, w - 24, h - 36);
    ctx.textAlign = 'left';

    // Continuous Timeline Progress Bar + Step Markers
    const barX = 24;
    const barY = h - 20;
    const barW = w - 48;
    const pct = Math.max(0, Math.min(1, currentTimeSec / Math.max(1, totalDuration)));
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 9, 4.5);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(10, barW * pct), 9, 4.5);
    ctx.fill();

    // Tick marks for each step boundary
    ctx.fillStyle = '#042f2e';
    segments.slice(1).forEach((seg) => {
      const mx = barX + (seg.startSec / Math.max(1, totalDuration)) * barW;
      ctx.fillRect(mx - 1.5, barY - 1, 3, 11);
    });
  }

  async function render(container) {
    let activeTab = 'video';
    let selectedVideoId = null;
    let activeMusicId = null;
    let localMediaUrl = null;
    let sleepTimerHandle = null;

    let currentTimeSec = 0;
    let stepIdx = 0;
    let videoPlaying = false;
    let audioNarrate = true;
    let playbackRate = 1.0;
    let skipSeconds = 10;
    let playPhase = 'narrate'; // 'narrate' | 'practice'
    let practiceLeftSec = 0;
    let rafId = null;
    let lastFrameMs = null;
    let playToken = 0;
    let activeAudioStepIdx = -1;

    const mediaList = await NS.db.getAll('edukasi_media');
    const videos = mediaList.filter((m) => m.tipe === 'video');
    const musics = mediaList.filter((m) => m.tipe === 'musik');
    if (videos[0]) selectedVideoId = videos[0].id;

    const getActiveVideo = () => videos.find((v) => v.id === selectedVideoId) || videos[0];

    const stopVideoPlayer = ({ resetTime = false } = {}) => {
      videoPlaying = false;
      playToken += 1;
      activeAudioStepIdx = -1;
      lastFrameMs = null;
      NS.audio.stopSpeech();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resetTime) {
        currentTimeSec = 0;
        stepIdx = 0;
        playPhase = 'narrate';
        practiceLeftSec = 0;
      }
    };

    const pauseVideoPlayer = () => {
      videoPlaying = false;
      playToken += 1;
      lastFrameMs = null;
      NS.audio.pauseVoiceClip();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_e) {}
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updateTimelineDom = (video) => {
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      const seekEl = container.querySelector('#edu-seek-slider');
      const timeLabelEl = container.querySelector('#edu-time-label');
      if (seekEl && document.activeElement !== seekEl) {
        seekEl.max = String(timeline.totalDuration.toFixed(2));
        seekEl.value = String(currentTimeSec.toFixed(2));
      }
      if (timeLabelEl) {
        timeLabelEl.textContent = `${formatMinSec(currentTimeSec)} / ${formatMinSec(timeline.totalDuration)}`;
      }
      container.querySelectorAll('[data-jump-step]').forEach((li) => {
        const idx = Number(li.getAttribute('data-jump-step'));
        if (idx === stepIdx) {
          li.style.fontWeight = '800';
          li.style.color = '#fef08a';
          li.style.opacity = '1';
        } else {
          li.style.fontWeight = '500';
          li.style.color = '#ffffff';
          li.style.opacity = '0.9';
        }
      });
    };

    const syncAudioForCurrentTime = (video, forceStart = false) => {
      if (!video) return;
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      const resolved = resolveTimeState(timeline, currentTimeSec);
      const prevStepIdx = stepIdx;

      stepIdx = resolved.stepIdx;
      playPhase = resolved.phase;
      practiceLeftSec = resolved.practiceLeftSec;

      if (!videoPlaying) return;

      const myToken = playToken;
      const step = steps[stepIdx];
      if (!step) return;

      if (playPhase === 'narrate') {
        if (forceStart || activeAudioStepIdx !== stepIdx) {
          activeAudioStepIdx = stepIdx;
          if (prevStepIdx !== stepIdx) {
            NS.audio.playExerciseBeat(stepIdx);
          }
          if (step.audioUrl) {
            NS.audio.playVoiceClip(step.audioUrl, {
              offsetSec: resolved.audioOffset,
              rate: playbackRate,
              muted: !audioNarrate,
              onLoadedDuration: (realDur) => {
                if (realDur > 0 && Math.abs((step.audioDur || 0) - realDur) > 0.4) {
                  step.audioDur = Number(realDur.toFixed(2));
                }
              },
              onEnded: () => {
                if (!videoPlaying || myToken !== playToken) return;
                const latestTl = buildTimeline(getVideoSteps(video));
                const seg = latestTl.segments[stepIdx];
                if (seg) {
                  currentTimeSec = seg.startSec + seg.audioDur;
                  playPhase = 'practice';
                  practiceLeftSec = seg.jedaDetik;
                  activeAudioStepIdx = -1;
                }
              },
              onError: () => {
                // Fallback ke Web Speech API hanya bila browser punya suara Indonesia
                if (!videoPlaying || myToken !== playToken) return;
                const st = NS.audio.getVoiceStatus();
                if (audioNarrate && st.hasIndonesian) {
                  NS.audio.speak(step.narasi || step.layarTeks, { rate: Math.max(0.7, Math.min(1.5, playbackRate * 0.9)) });
                }
              }
            });
          } else {
            const st = NS.audio.getVoiceStatus();
            if (audioNarrate && st.hasIndonesian) {
              NS.audio.speak(step.narasi || step.layarTeks, { rate: Math.max(0.7, Math.min(1.5, playbackRate * 0.9)) });
            }
          }
        }
      } else if (activeAudioStepIdx !== -1) {
        activeAudioStepIdx = -1;
        NS.audio.pauseVoiceClip();
      }
    };

    const finishVideoPlayback = (video) => {
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      stopVideoPlayer({ resetTime: false });
      currentTimeSec = timeline.totalDuration;
      stepIdx = Math.max(0, steps.length - 1);
      playPhase = 'practice';
      practiceLeftSec = 0;

      NS.audio.playFinishCue();
      if (audioNarrate && video?.audioSelesaiUrl) {
        NS.audio.playVoiceClip(video.audioSelesaiUrl, { rate: playbackRate, muted: false });
      }
      NS.ui.toast('Semua langkah selesai! Luar biasa Bapak dan Ibu.', 'success');
      draw();
    };

    const seekTo = (targetSec, { autoResume = false } = {}) => {
      const video = getActiveVideo();
      if (!video) return;
      const steps = getVideoSteps(video);
      const timeline = buildTimeline(steps);
      currentTimeSec = Math.max(0, Math.min(timeline.totalDuration - 0.05, Number(targetSec) || 0));
      const resolved = resolveTimeState(timeline, currentTimeSec);
      stepIdx = resolved.stepIdx;
      playPhase = resolved.phase;
      practiceLeftSec = resolved.practiceLeftSec;

      if (autoResume && !videoPlaying) {
        videoPlaying = true;
      }
      playToken += 1;
      activeAudioStepIdx = -1;
      lastFrameMs = null;

      if (videoPlaying) {
        syncAudioForCurrentTime(video, true);
        startCanvasLoop(video);
      } else {
        NS.audio.pauseVoiceClip();
        startCanvasLoop(video);
      }
      updateTimelineDom(video);
    };

    const startCanvasLoop = (video) => {
      if (rafId) cancelAnimationFrame(rafId);
      const canvas = container.querySelector('#edu-video-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const steps = getVideoSteps(video);

      const renderFrame = (animSec) => {
        const tl = buildTimeline(steps);
        const resolved = resolveTimeState(tl, currentTimeSec);
        stepIdx = resolved.stepIdx;
        playPhase = resolved.phase;
        practiceLeftSec = resolved.practiceLeftSec;

        drawAnimatedFrame(ctx, canvas.width, canvas.height, video, stepIdx, steps, animSec, {
          isPlaying: videoPlaying,
          phase: playPhase,
          practiceLeftSec,
          currentTimeSec,
          totalDuration: tl.totalDuration,
          playbackRate,
          segments: tl.segments
        });
      };

      const loop = (ts) => {
        if (!document.body.contains(canvas)) {
          stopVideoPlayer();
          return;
        }
        if (videoPlaying) {
          const dt = lastFrameMs === null ? 0 : Math.min(0.25, (ts - lastFrameMs) / 1000);
          lastFrameMs = ts;

          const tl = buildTimeline(steps);
          const curSeg = tl.segments[stepIdx];
          const clipTime = NS.audio.getVoiceClipTime();

          if (playPhase === 'narrate' && curSeg && curSeg.step.audioUrl && clipTime && !clipTime.paused && clipTime.duration > 0) {
            currentTimeSec = Math.min(curSeg.startSec + curSeg.audioDur, curSeg.startSec + clipTime.currentTime);
          } else {
            currentTimeSec += dt * playbackRate;
          }

          if (currentTimeSec >= tl.totalDuration) {
            finishVideoPlayback(video);
            return;
          }

          const beforeStep = stepIdx;
          const beforePhase = playPhase;
          const resolved = resolveTimeState(tl, currentTimeSec);
          if (resolved.stepIdx !== beforeStep || resolved.phase !== beforePhase) {
            syncAudioForCurrentTime(video, resolved.stepIdx !== beforeStep);
          }
          updateTimelineDom(video);
        }

        renderFrame(ts / 1000);
        if (videoPlaying) {
          rafId = requestAnimationFrame(loop);
        }
      };

      renderFrame(0.6 + currentTimeSec);
      if (videoPlaying) {
        lastFrameMs = null;
        rafId = requestAnimationFrame(loop);
      }
    };

    const draw = () => {
      const selectedVideo = getActiveVideo();
      const steps = getVideoSteps(selectedVideo);
      const timeline = buildTimeline(steps);
      if (stepIdx >= steps.length) stepIdx = 0;
      const currentStep = steps[stepIdx];
      const audioState = NS.audio.getState();

      container.innerHTML = `
        <div class="stack-lg">
          <div>
            <h1 style="margin:0;font-size:var(--text-2xl);">Pusat Video Edukasi Lansia (Suara Indonesia Jelas)</h1>
            <p style="margin:4px 0 0;color:var(--color-text-secondary);">
              Panduan standar <strong>Kemenkes RI</strong> dengan suara pengisi orang Indonesia yang jelas, tampilan menit &amp; detik, serta tombol percepat dan putar ulang ke belakang.
            </p>
          </div>

          <div class="tab-bar" style="width:100%;">
            <button type="button" class="tab-btn ${activeTab === 'video' ? 'active' : ''}" data-ed-tab="video" style="flex:1;">
              🎬 Video Latihan &amp; Edukasi (${videos.length})
            </button>
            <button type="button" class="tab-btn ${activeTab === 'musik' ? 'active' : ''}" data-ed-tab="musik" style="flex:1;">
              🎵 Musik &amp; Terapi Relaksasi (${musics.length})
            </button>
          </div>

          ${activeTab === 'video' ? `
            <div class="grid-2" style="grid-template-columns:1.58fr 1fr;align-items:start;">
              <div class="card stack-md">
                ${selectedVideo ? `
                  <div class="row-between">
                    <span class="badge badge-info">${NS.utils.escapeHtml(selectedVideo.kategori)} • Standar Kemenkes</span>
                    <span class="badge badge-hijau">Durasi Total: ${formatMinSec(timeline.totalDuration)}</span>
                  </div>
                  <h2 style="margin:0;font-size:var(--text-xl);">${NS.utils.escapeHtml(selectedVideo.judul)}</h2>

                  ${localMediaUrl ? `
                    <video class="video-frame" controls src="${localMediaUrl}"></video>
                  ` : selectedVideo.sumber === 'url' ? (() => {
                    const yt = toYouTubeEmbed(selectedVideo.urlOrPreset);
                    return yt
                      ? `<iframe class="video-frame" src="${NS.utils.escapeHtml(yt)}" allowfullscreen title="Video Edukasi"></iframe>`
                      : `<video class="video-frame" controls src="${NS.utils.escapeHtml(selectedVideo.urlOrPreset)}"></video>`;
                  })() : `
                    <div class="edu-video-stage" id="edu-video-stage">
                      <canvas id="edu-video-canvas" width="960" height="540" style="width:100%;height:auto;border-radius:var(--radius-md);background:#f0fdfa;display:block;"></canvas>

                      <!-- Seek Bar & Tampilan Menit/Detik -->
                      <div class="edu-timeline-bar">
                        <div class="row-between" style="margin-bottom:6px;">
                          <span style="font-size:var(--text-sm);font-weight:700;color:#ccfbf1;">⏱️ Geser Waktu Video (Menit : Detik)</span>
                          <span id="edu-time-label" class="edu-time-badge">${formatMinSec(currentTimeSec)} / ${formatMinSec(timeline.totalDuration)}</span>
                        </div>
                        <input
                          type="range"
                          id="edu-seek-slider"
                          class="edu-seek-slider"
                          min="0"
                          max="${timeline.totalDuration.toFixed(2)}"
                          step="0.1"
                          value="${currentTimeSec.toFixed(2)}"
                          aria-label="Geser menit dan detik video"
                        />
                      </div>

                      <!-- Tombol Utama: Mundur, Putar/Jeda, Maju -->
                      <div class="row-wrap">
                        <button type="button" class="btn btn-secondary" id="btn-vid-rewind" title="Putar mundur ${skipSeconds} detik">
                          ⏪ -${skipSeconds} Detik
                        </button>
                        <button type="button" class="btn btn-lg" style="background:#facc15;color:#0f172a;flex:2;min-width:200px;" id="btn-vid-toggle">
                          ${videoPlaying ? '⏸ Jeda Video' : (currentTimeSec > 0.5 && currentTimeSec < timeline.totalDuration - 0.5 ? '▶ Lanjutkan Video' : '▶ Putar Video + Suara')}
                        </button>
                        <button type="button" class="btn btn-secondary" id="btn-vid-forward" title="Maju cepat ${skipSeconds} detik">
                          ⏩ +${skipSeconds} Detik
                        </button>
                      </div>

                      <!-- Navigasi Langkah & Ulang -->
                      <div class="row-wrap">
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-prev">⏮ Langkah Sebelumnya</button>
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-repeat">🔁 Ulangi Langkah Ini</button>
                        <button type="button" class="btn btn-soft btn-sm" id="btn-vid-next">⏭ Langkah Berikutnya</button>
                        <button type="button" class="btn btn-secondary btn-sm" id="btn-vid-restart">↺ Dari Awal (00:00)</button>
                      </div>

                      <!-- Pengaturan Kecepatan, Suara, Layar Penuh & Jarak Loncat Navigasi -->
                      <div class="edu-settings-panel stack-sm">
                        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                          <div class="row-wrap" style="align-items:center;">
                            <span style="font-size:var(--text-xs);color:#ccfbf1;font-weight:700;">Kecepatan Video:</span>
                            ${[
                              { r: 0.75, lbl: '0.75x Pelan' },
                              { r: 1.0, lbl: '1.0x Normal' },
                              { r: 1.25, lbl: '1.25x Cepat' },
                              { r: 1.5, lbl: '1.5x Lebih Cepat' },
                              { r: 2.0, lbl: '2.0x' }
                            ].map((opt) => `
                              <button type="button" class="btn btn-sm ${Math.abs(playbackRate - opt.r) < 0.01 ? 'btn-accent' : 'btn-secondary'}" data-speed="${opt.r}">
                                ${opt.lbl}
                              </button>
                            `).join('')}
                          </div>
                        </div>

                        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
                          <div class="row-wrap" style="align-items:center;">
                            <span style="font-size:var(--text-xs);color:#ccfbf1;font-weight:700;">Atur Lompatan Mundur/Maju:</span>
                            ${[5, 10, 15, 30].map((sec) => `
                              <button type="button" class="btn btn-sm ${skipSeconds === sec ? 'btn-accent' : 'btn-secondary'}" data-skip="${sec}">
                                ${sec} Dtk
                              </button>
                            `).join('')}
                          </div>
                          <div class="row-wrap">
                            <button type="button" class="btn btn-sm btn-soft" id="btn-vid-voice">
                              ${audioNarrate ? '🔊 Suara Indonesia Aktif' : '🔇 Suara Bisu'}
                            </button>
                            <button type="button" class="btn btn-sm btn-secondary" id="btn-vid-fullscreen">⛶ Layar Penuh</button>
                          </div>
                        </div>
                      </div>

                      <div style="background:rgba(255,255,255,0.12);border-radius:var(--radius-sm);padding:12px 16px;">
                        <strong>Daftar Bab &amp; Menit (Ketuk untuk langsung melompat):</strong>
                        <ol style="margin:8px 0 0;padding-left:22px;display:grid;gap:8px;font-size:var(--text-sm);">
                          ${timeline.segments.map((seg, idx) => `
                            <li data-jump-step="${idx}" style="cursor:pointer;${idx === stepIdx ? 'font-weight:800;color:#fef08a;' : 'opacity:0.92;'}">
                              <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;margin-right:6px;">${formatMinSec(seg.startSec)}</span>
                              <strong>${NS.utils.escapeHtml(seg.step.judulLangkah)}</strong> — ${NS.utils.escapeHtml(seg.step.layarTeks)}
                            </li>
                          `).join('')}
                        </ol>
                      </div>
                    </div>
                  `}

                  <div class="row-between" style="padding-top:6px;">
                    <label class="btn btn-secondary" style="cursor:pointer;">
                      📁 Atau Putar Video MP4 dari Perangkat
                      <input type="file" id="inp-local-video" accept="video/*" style="display:none;" />
                    </label>
                    ${localMediaUrl ? `<button type="button" class="btn btn-soft" id="btn-clear-local-vid">Kembali ke Video Gambar Gerak</button>` : ''}
                  </div>
                ` : '<p>Belum ada materi video.</p>'}
              </div>

              <div class="card stack-sm">
                <h3 class="card-title">Pilih Materi Video</h3>
                ${videos.map((v) => `
                  <button type="button" class="checklist-item ${selectedVideo && selectedVideo.id === v.id ? 'checked' : ''}" data-pick-vid="${v.id}" style="width:100%;text-align:left;">
                    <div>
                      <div style="font-weight:700;">${NS.utils.escapeHtml(v.judul)}</div>
                      <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${NS.utils.escapeHtml(v.kategori)} • ${NS.utils.escapeHtml(v.durasi || '-')}</div>
                    </div>
                    <span>▶</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="grid-2" style="align-items:start;">
              <div class="audio-player-box stack-md">
                <div class="row-between">
                  <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;">
                    ${audioState.isPlaying ? '🔊 Sedang Diputar' : '⏸ Siap Diputar'}
                  </span>
                  <span style="font-size:var(--text-sm);opacity:0.85;">Audio Relaksasi Offline</span>
                </div>

                <div>
                  <h2 style="margin:0 0 6px;font-size:var(--text-xl);color:#fff;">
                    ${NS.utils.escapeHtml((musics.find((m) => m.id === activeMusicId) || musics[0])?.judul || 'Pilih Musik Relaksasi')}
                  </h2>
                  <p style="margin:0;opacity:0.85;font-size:var(--text-sm);">
                    ${NS.utils.escapeHtml((musics.find((m) => m.id === activeMusicId) || musics[0])?.deskripsi || '')}
                  </p>
                </div>

                <div class="row-wrap">
                  <button type="button" class="btn btn-lg" style="background:#14b8a6;color:#042f2e;flex:1;" id="btn-audio-play">
                    ▶ Putar Musik
                  </button>
                  <button type="button" class="btn btn-lg" style="background:rgba(255,255,255,0.16);color:#fff;flex:1;" id="btn-audio-stop">
                    ⏹ Hentikan
                  </button>
                </div>

                <div class="form-group">
                  <label style="font-size:var(--text-sm);color:#ccfbf1;">Atur Volume Suara</label>
                  <input type="range" id="rng-volume" min="0" max="1" step="0.05" value="${audioState.currentVolume}" style="width:100%;" />
                </div>

                <div class="row-between">
                  <span style="font-size:var(--text-sm);color:#ccfbf1;">Timer Berhenti Otomatis:</span>
                  <div class="row-wrap">
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="5">5 Mnt</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="15">15 Mnt</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-sleep="30">30 Mnt</button>
                  </div>
                </div>

                <div style="border-top:1px solid rgba(255,255,255,0.18);padding-top:12px;">
                  <label class="btn btn-secondary" style="width:100%;cursor:pointer;">
                    🎶 Atau Putar File Musik MP3 dari Perangkat Anda
                    <input type="file" id="inp-local-audio" accept="audio/*" style="display:none;" />
                  </label>
                  <audio id="local-audio-el" controls class="hidden" style="width:100%;margin-top:10px;"></audio>
                </div>
              </div>

              <div class="card stack-sm">
                <h3 class="card-title">Pilih Trek Musik &amp; Terapi Suara</h3>
                ${musics.map((m) => {
                  const isActive = (activeMusicId || musics[0]?.id) === m.id;
                  return `
                    <button type="button" class="checklist-item ${isActive ? 'checked' : ''}" data-pick-music="${m.id}" style="width:100%;text-align:left;">
                      <div>
                        <div style="font-weight:700;">🎵 ${NS.utils.escapeHtml(m.judul)}</div>
                        <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${NS.utils.escapeHtml(m.kategori)}</div>
                      </div>
                      <span class="badge badge-info">Putar</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-ed-tab]').forEach((b) => {
        b.onclick = () => {
          stopVideoPlayer();
          activeTab = b.getAttribute('data-ed-tab');
          draw();
        };
      });

      if (activeTab === 'video') {
        startCanvasLoop(selectedVideo);

        container.querySelectorAll('[data-pick-vid]').forEach((b) => {
          b.onclick = () => {
            stopVideoPlayer({ resetTime: true });
            selectedVideoId = b.getAttribute('data-pick-vid');
            localMediaUrl = null;
            draw();
          };
        });

        const seekEl = container.querySelector('#edu-seek-slider');
        if (seekEl && selectedVideo) {
          seekEl.oninput = (e) => {
            seekTo(Number(e.target.value));
          };
        }

        const rewindBtn = container.querySelector('#btn-vid-rewind');
        if (rewindBtn && selectedVideo) {
          rewindBtn.onclick = () => {
            seekTo(currentTimeSec - skipSeconds);
          };
        }

        const forwardBtn = container.querySelector('#btn-vid-forward');
        if (forwardBtn && selectedVideo) {
          forwardBtn.onclick = () => {
            seekTo(currentTimeSec + skipSeconds);
          };
        }

        container.querySelectorAll('[data-jump-step]').forEach((li) => {
          li.onclick = () => {
            const targetIdx = Number(li.getAttribute('data-jump-step'));
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: true });
              draw();
            }
          };
        });

        const toggleBtn = container.querySelector('#btn-vid-toggle');
        if (toggleBtn && selectedVideo) {
          toggleBtn.onclick = () => {
            if (videoPlaying) {
              pauseVideoPlayer();
              draw();
              return;
            }
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            if (currentTimeSec >= tl.totalDuration - 0.3) {
              currentTimeSec = 0;
            }
            videoPlaying = true;
            draw();
            syncAudioForCurrentTime(selectedVideo, true);
          };
        }

        const prevBtn = container.querySelector('#btn-vid-prev');
        if (prevBtn && selectedVideo) {
          prevBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const totalSteps = Math.max(1, tl.segments.length);
            const targetIdx = (stepIdx - 1 + totalSteps) % totalSteps;
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: videoPlaying });
              draw();
            }
          };
        }

        const repeatBtn = container.querySelector('#btn-vid-repeat');
        if (repeatBtn && selectedVideo) {
          repeatBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const seg = tl.segments[stepIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: true });
              draw();
            }
          };
        }

        const nextBtn = container.querySelector('#btn-vid-next');
        if (nextBtn && selectedVideo) {
          nextBtn.onclick = () => {
            const tl = buildTimeline(getVideoSteps(selectedVideo));
            const totalSteps = Math.max(1, tl.segments.length);
            const targetIdx = (stepIdx + 1) % totalSteps;
            const seg = tl.segments[targetIdx];
            if (seg) {
              seekTo(seg.startSec, { autoResume: videoPlaying });
              draw();
            }
          };
        }

        const restartBtn = container.querySelector('#btn-vid-restart');
        if (restartBtn && selectedVideo) {
          restartBtn.onclick = () => {
            seekTo(0, { autoResume: true });
            draw();
          };
        }

        const voiceBtn = container.querySelector('#btn-vid-voice');
        if (voiceBtn) {
          voiceBtn.onclick = () => {
            audioNarrate = !audioNarrate;
            NS.audio.setVoiceMuted(!audioNarrate);
            if (!audioNarrate && typeof window !== 'undefined' && 'speechSynthesis' in window) {
              try { window.speechSynthesis.cancel(); } catch (_e) {}
            }
            draw();
          };
        }

        const fsBtn = container.querySelector('#btn-vid-fullscreen');
        const canvasEl = container.querySelector('#edu-video-canvas');
        if (fsBtn && canvasEl) {
          fsBtn.onclick = () => {
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            } else if (canvasEl.requestFullscreen) {
              canvasEl.requestFullscreen().catch(() => {});
            }
          };
        }

        container.querySelectorAll('[data-speed]').forEach((sb) => {
          sb.onclick = () => {
            playbackRate = Number(sb.getAttribute('data-speed'));
            NS.audio.setVoicePlaybackRate(playbackRate);
            NS.ui.toast(`Kecepatan video diatur ke ${playbackRate}x`, 'info');
            draw();
          };
        });

        container.querySelectorAll('[data-skip]').forEach((kb) => {
          kb.onclick = () => {
            skipSeconds = Number(kb.getAttribute('data-skip'));
            NS.ui.toast(`Lompatan mundur/maju diatur ke ${skipSeconds} detik`, 'info');
            draw();
          };
        });

        const inpVid = container.querySelector('#inp-local-video');
        if (inpVid) {
          inpVid.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            stopVideoPlayer({ resetTime: true });
            localMediaUrl = URL.createObjectURL(file);
            draw();
          };
        }
        const clrBtn = container.querySelector('#btn-clear-local-vid');
        if (clrBtn) {
          clrBtn.onclick = () => {
            localMediaUrl = null;
            draw();
          };
        }
      }

      if (activeTab === 'musik') {
        const playTrack = (m) => {
          if (!m) return;
          activeMusicId = m.id;
          if (m.sumber === 'builtin') {
            NS.audio.playPreset(m.urlOrPreset);
            NS.ui.toast(`Memutar: ${m.judul}`, 'success');
          } else {
            NS.audio.stop();
            const audioEl = container.querySelector('#local-audio-el');
            audioEl.src = m.urlOrPreset;
            audioEl.classList.remove('hidden');
            audioEl.play().catch(() => {});
          }
          draw();
        };

        container.querySelectorAll('[data-pick-music]').forEach((b) => {
          b.onclick = () => {
            const m = musics.find((x) => x.id === b.getAttribute('data-pick-music'));
            playTrack(m);
          };
        });

        container.querySelector('#btn-audio-play').onclick = () => {
          const m = musics.find((x) => x.id === activeMusicId) || musics[0];
          playTrack(m);
        };
        container.querySelector('#btn-audio-stop').onclick = () => {
          NS.audio.stop();
          const audioEl = container.querySelector('#local-audio-el');
          if (audioEl) audioEl.pause();
          NS.ui.toast('Musik dihentikan.', 'info');
          draw();
        };
        container.querySelector('#rng-volume').oninput = (e) => {
          NS.audio.setVolume(e.target.value);
        };
        container.querySelectorAll('[data-sleep]').forEach((b) => {
          b.onclick = () => {
            const mins = Number(b.getAttribute('data-sleep'));
            if (sleepTimerHandle) clearTimeout(sleepTimerHandle);
            sleepTimerHandle = setTimeout(() => {
              NS.audio.stop();
              NS.ui.toast('Timer tidur selesai, musik dimatikan.', 'info');
            }, mins * 60 * 1000);
            NS.ui.toast(`Timer diset: musik akan berhenti dalam ${mins} menit.`, 'success');
          };
        });
        container.querySelector('#inp-local-audio').onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          NS.audio.stop();
          const audioEl = container.querySelector('#local-audio-el');
          audioEl.src = URL.createObjectURL(file);
          audioEl.classList.remove('hidden');
          audioEl.play().catch(() => {});
          NS.ui.toast(`Memutar file: ${file.name}`, 'success');
        };
      }
    };

    draw();
  }

  NS.views = NS.views || {};
  NS.views.lansiaEdukasi = { render };
})();
