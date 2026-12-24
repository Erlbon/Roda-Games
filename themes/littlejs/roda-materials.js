// Roda-Games procedural material & Art Deco surface library (100% offline Canvas 2D).
// Baked once into textureGenerator atlas tiles at startup so runtime stays 60fps on iGPUs.
'use strict';
(function () {
  function hash2(x, y, seed) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function smooth(t) { return t * t * (3 - 2 * t); }

  function valueNoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(x - ix), fy = smooth(y - iy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  function fbm(x, y, seed, octaves = 3) {
    let v = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < octaves; i++) {
      v += amp * valueNoise(x * freq, y * freq, seed + i * 31);
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return v / norm;
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }

  function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }

  // Wood veneer loader (pictures shared from Erlbon/East-Delta).
  const woodPhotos = { walnut: null, maple: null };
  let woodLoadStarted = false;
  const woodCallbacks = [];

  function loadWoodPhotos(onReady) {
    if (woodPhotos.walnut && woodPhotos.maple) {
      if (onReady) onReady();
      return;
    }
    if (onReady) woodCallbacks.push(onReady);
    if (woodLoadStarted) return;
    woodLoadStarted = true;
    const sources = {
      walnut: '../textures/dark-walnut.jpg',
      maple: '../textures/light-maple.jpg',
    };
    let remaining = 2;
    for (const [key, src] of Object.entries(sources)) {
      const img = new Image();
      img.onload = () => {
        woodPhotos[key] = img;
        if (--remaining === 0) {
          for (const cb of woodCallbacks.splice(0)) {
            try { cb(); } catch (e) {}
          }
        }
      };
      img.onerror = () => {
        if (--remaining === 0) woodCallbacks.length = 0;
      };
      img.src = src;
    }
  }

  // Draws a unique rotated slice from a wood veneer picture, with optional theme glaze.
  function drawPhotoVeneerSlice(ctx, img, x, y, w, h, opts) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const seed = opts.seed ?? 7;
    const horizontal = opts.horizontal !== false;
    const cropScale = opts.cropScale ?? 0.30;
    const sw = Math.min(iw, Math.round(iw * cropScale));
    const sh = Math.min(ih, Math.round(ih * cropScale));
    const sx = Math.floor(hash2(seed, 3, 17) * Math.max(1, iw - sw));
    const sy = Math.floor(hash2(seed, 19, 43) * Math.max(1, ih - sh));
    const flipX = hash2(seed, 7, 29) > 0.5;
    const flipY = hash2(seed, 11, 53) > 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.translate(x + w / 2, y + h / 2);
    if (horizontal) ctx.rotate(Math.PI / 2);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    const dw = horizontal ? h : w;
    const dh = horizontal ? w : h;
    ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    // Very subtle per-square tonal variation (natural veneer leaf difference)
    const toneShift = (hash2(seed, 13, 91) - 0.5) * 0.08;
    if (toneShift > 0) {
      ctx.fillStyle = `rgba(255,250,240,${toneShift})`;
      ctx.fillRect(x, y, w, h);
    } else if (toneShift < 0) {
      ctx.fillStyle = `rgba(0,0,0,${-toneShift})`;
      ctx.fillRect(x, y, w, h);
    }

    // Optional theme stain/glaze (e.g. cool silvered ash / obsidian tint while preserving real wood grain)
    if (opts.glaze) {
      ctx.save();
      ctx.globalCompositeOperation = opts.glazeMode || 'color';
      ctx.fillStyle = opts.glaze;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
    if (opts.tint) {
      ctx.fillStyle = opts.tint;
      ctx.fillRect(x, y, w, h);
    }
  }

  // Wood veneer picture (falls back to silky procedural grain while image loads).
  function paintWoodVeneer(ctx, x, y, w, h, opts = {}) {
    const photoKey = opts.photo;
    const img = photoKey && woodPhotos[photoKey];
    if (img) {
      drawPhotoVeneerSlice(ctx, img, x, y, w, h, opts);
    } else {
      const base = hexToRgb(opts.base || '#8B5A2B');
      const grain = hexToRgb(opts.grain || '#6A4423');
      const hi = hexToRgb(opts.highlight || '#B88959');
      const seed = opts.seed ?? 7;
      const freq = opts.freq ?? 0.055;
      const horizontal = opts.horizontal !== false;
      const pores = opts.pores ?? 0.07;
      const ox = opts.ox ?? 0;
      const oy = opts.oy ?? 0;

      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const octx = off.getContext('2d');
      const imgData = octx.createImageData(w, h);
      const d = imgData.data;
      const toneShift = (hash2(seed, 13, 91) - 0.5) * 0.08;
      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const u = (horizontal ? py : px) + oy;
          const v = (horizontal ? px : py) + ox;
          const drift = (fbm(u * 0.012, v * 0.0022, seed, 3) - 0.5) * 5.2;
          const ring = Math.sin((u * freq + drift) * Math.PI * 2) * 0.5 + 0.5;
          const softBand = 0.25 + 0.75 * Math.pow(ring, 0.85);
          const fiber = valueNoise(u * 0.55, v * 0.018, seed + 97);
          const micro = valueNoise(u * 1.4, v * 0.04, seed + 181);
          const shimmer = (fbm(u * 0.045, v * 0.006, seed + 211, 2) - 0.5) * 0.14;
          const pore = hash2(Math.floor(u * 1.6), Math.floor(v * 0.09), seed + 503) > 0.965 ? pores : 0;
          const t = softBand * 0.52 + fiber * 0.32 + micro * 0.16;
          let r = grain[0] + (base[0] - grain[0]) * t + (hi[0] - base[0]) * Math.max(0, shimmer);
          let g = grain[1] + (base[1] - grain[1]) * t + (hi[1] - base[1]) * Math.max(0, shimmer);
          let b = grain[2] + (base[2] - grain[2]) * t + (hi[2] - base[2]) * Math.max(0, shimmer);
          const mult = (1 + toneShift) * (1 - pore);
          const idx = (py * w + px) * 4;
          d[idx] = clampByte(r * mult);
          d[idx + 1] = clampByte(g * mult);
          d[idx + 2] = clampByte(b * mult);
          d[idx + 3] = 255;
        }
      }
      octx.putImageData(imgData, 0, 0);
      ctx.drawImage(off, x, y, w, h);
    }

    const sheen = opts.sheen ?? 0.14;
    if (sheen > 0) {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0.0, `rgba(255,255,255,${sheen * 0.72})`);
      grad.addColorStop(0.38, `rgba(255,255,255,${sheen * 0.14})`);
      grad.addColorStop(0.7, 'rgba(0,0,0,0)');
      grad.addColorStop(1.0, `rgba(0,0,0,${sheen * 0.55})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }

    if (opts.bevel !== false) {
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.beginPath();
      ctx.moveTo(x + 1, y + h - 1);
      ctx.lineTo(x + 1, y + 1);
      ctx.lineTo(x + w - 1, y + 1);
      ctx.stroke();
    }
  }

  // Woven baize felt texture with subtle overhead lamp spotlight & edge vignette.
  function paintFelt(ctx, x, y, w, h, opts = {}) {
    const base = hexToRgb(opts.base || '#1F4B3E');
    const seed = opts.seed ?? 19;
    const variance = opts.variance ?? 11;
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const octx = off.getContext('2d');
    const img = octx.createImageData(w, h);
    const d = img.data;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        // Subtle twill weave + organic wool fibre noise
        const weave = ((px + py) & 1) ? 2 : -2;
        const n = (hash2(px, py, seed) - 0.5) * variance * 2;
        const cl = (valueNoise(px * 0.08, py * 0.08, seed + 41) - 0.5) * variance * 0.9;
        const idx = (py * w + px) * 4;
        d[idx] = clampByte(base[0] + n + cl + weave);
        d[idx + 1] = clampByte(base[1] + n + cl + weave);
        d[idx + 2] = clampByte(base[2] + n + cl + weave);
        d[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.drawImage(off, x, y, w, h);

    if (opts.spotlight !== false) {
      const cx = x + w * 0.5, cy = y + h * 0.42;
      const g = ctx.createRadialGradient(cx, cy, w * 0.06, cx, cy, Math.max(w, h) * 0.72);
      g.addColorStop(0, 'rgba(255,248,228,0.16)');
      g.addColorStop(0.5, 'rgba(255,248,228,0.03)');
      g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
  }

  // Brushed metal (steel / brass / anodized slate) with crisp directional sheen.
  function paintBrushedMetal(ctx, x, y, w, h, opts = {}) {
    const base = hexToRgb(opts.base || '#3B4252');
    const seed = opts.seed ?? 31;
    const strength = opts.strength ?? 12;
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const octx = off.getContext('2d');
    const img = octx.createImageData(w, h);
    const d = img.data;
    for (let py = 0; py < h; py++) {
      const rowBias = (hash2(0, py, seed) - 0.5) * strength;
      for (let px = 0; px < w; px++) {
        const streak = (valueNoise(px * 0.03, py * 0.9, seed + 17) - 0.5) * strength * 1.1;
        const delta = rowBias + streak;
        const idx = (py * w + px) * 4;
        d[idx] = clampByte(base[0] + delta);
        d[idx + 1] = clampByte(base[1] + delta);
        d[idx + 2] = clampByte(base[2] + delta);
        d[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.drawImage(off, x, y, w, h);

    const sheen = opts.sheen ?? 0.22;
    if (sheen > 0) {
      const g = ctx.createLinearGradient(x, y, x + w * 0.8, y + h);
      g.addColorStop(0, `rgba(255,255,255,${sheen})`);
      g.addColorStop(0.28, `rgba(255,255,255,${sheen * 0.15})`);
      g.addColorStop(0.55, `rgba(0,0,0,${sheen * 0.15})`);
      g.addColorStop(0.8, `rgba(255,255,255,${sheen * 0.35})`);
      g.addColorStop(1, `rgba(0,0,0,${sheen * 0.5})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
  }

  // Subtle 1920s linen-embossed card stock texture overlay.
  function paintLinenOverlay(ctx, x, y, w, h, alpha = 0.045) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    for (let py = y; py < y + h; py += 4) {
      for (let px = x + ((py >> 2) & 1) * 2; px < x + w; px += 4) {
        ctx.fillRect(px, py, 2, 1);
        ctx.fillRect(px, py + 2, 1, 2);
      }
    }
    ctx.restore();
  }

  // Stepped Art Deco double-rule brass/steel inlay border with corner ticks.
  function strokeDecoRule(ctx, x, y, w, h, color, outerW = 2, gap = 5, innerW = 1) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = outerW;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = innerW;
    ctx.strokeRect(x + gap, y + gap, w - gap * 2, h - gap * 2);
    // Tiny stepped corner brackets
    const k = gap * 2.2;
    ctx.lineWidth = outerW * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y + k); ctx.lineTo(x + k, y + k); ctx.lineTo(x + k, y);
    ctx.moveTo(x + w - k, y); ctx.lineTo(x + w - k, y + k); ctx.lineTo(x + w, y + k);
    ctx.moveTo(x, y + h - k); ctx.lineTo(x + k, y + h - k); ctx.lineTo(x + k, y + h);
    ctx.moveTo(x + w - k, y + h); ctx.lineTo(x + w - k, y + h - k); ctx.lineTo(x + w, y + h - k);
    ctx.stroke();
    ctx.restore();
  }

  // Cut-corner polygon path helper (matches Roda's 45-degree chamfer aesthetic).
  function cutCornerPath(ctx, x, y, w, h, cut = 10) {
    ctx.beginPath();
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + cut);
    ctx.lineTo(x + w, y + h - cut);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h - cut);
    ctx.lineTo(x, y + cut);
    ctx.closePath();
  }

  // East-Delta wood veneer presets (pictures drawn by East-Delta's scripts/wood.py) (natural walnut & maple in Deco; stained for Metal Light / Phosphor).
  const WOOD_PRESETS = {
    tactile: {
      lightSq: { photo: 'maple', cropScale: 0.24, base: '#E4E2DC', grain: '#CFCBC1', highlight: '#F3F2EE', glaze: 'rgba(180,192,208,0.52)', tint: 'rgba(240,242,246,0.24)', sheen: 0.12 },
      darkSq:  { photo: 'walnut', cropScale: 0.24, base: '#6D5C4F', grain: '#57483D', highlight: '#8C7868', glaze: 'rgba(92,106,126,0.42)', tint: 'rgba(20,28,38,0.10)', sheen: 0.16 },
      frame:   { photo: 'walnut', cropScale: 0.55, base: '#3C4654', grain: '#2D3541', highlight: '#5A6778', glaze: 'rgba(54,68,88,0.68)', tint: 'rgba(16,24,34,0.38)', sheen: 0.20 },
      trim:    '#DCE3EC',
      trimHi:  '#FFFFFF',
    },
    deco: {
      lightSq: { photo: 'maple', cropScale: 0.24, base: '#DFC9A3', grain: '#CBB187', highlight: '#F2E3C6', tint: 'rgba(255,244,220,0.08)', sheen: 0.14 },
      darkSq:  { photo: 'walnut', cropScale: 0.24, base: '#6B442A', grain: '#51311C', highlight: '#8C5E3E', tint: 'rgba(24,10,4,0.08)', sheen: 0.16 },
      frame:   { photo: 'walnut', cropScale: 0.55, base: '#3B2316', grain: '#28160D', highlight: '#5E3B28', tint: 'rgba(18,8,3,0.42)', sheen: 0.22 },
      trim:    '#E8A33D',
      trimHi:  '#FCE19E',
    },
    phosphor: {
      lightSq: { photo: 'maple', cropScale: 0.24, base: '#39577A', grain: '#2B4564', highlight: '#5377A2', glaze: 'rgba(40,95,150,0.85)', tint: 'rgba(14,28,48,0.52)', sheen: 0.18 },
      darkSq:  { photo: 'walnut', cropScale: 0.24, base: '#1A293E', grain: '#111D2E', highlight: '#2B4160', glaze: 'rgba(22,55,95,0.82)', tint: 'rgba(8,14,26,0.45)', sheen: 0.20 },
      frame:   { photo: 'walnut', cropScale: 0.55, base: '#0F1828', grain: '#09101C', highlight: '#223552', glaze: 'rgba(16,42,74,0.85)', tint: 'rgba(6,10,20,0.62)', sheen: 0.22 },
      trim:    '#2CE6FF',
      trimHi:  '#A6F6FF',
    },
  };

  window.RodaMaterials = {
    hash2,
    valueNoise,
    fbm,
    loadWoodPhotos,
    paintWoodVeneer,
    paintFelt,
    paintBrushedMetal,
    paintLinenOverlay,
    strokeDecoRule,
    cutCornerPath,
    WOOD_PRESETS,
  };
})();
