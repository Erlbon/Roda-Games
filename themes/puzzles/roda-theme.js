// Roda-Games shared theme & canvas rendering layer for Simon Tatham's Puzzles.
// Supports all three looks with Roda Deco geometry:
//   'tactile'  — Metal Light, Roda's silver and steel blue theme (default in Light mode)
//   'deco'     — Roda Dark slate & warm amber brass (default in Dark mode)
//   'phosphor' — Deep obsidian & luminous vector optics
// Every canvas enhancement stays strictly inside each primitive's bounds so
// incremental dirty-rect redraws never leave trails.
'use strict';
(function() {
  const STORAGE_KEY = 'roda-games-theme';
  const ORDER = ['tactile', 'deco', 'phosphor'];
  const LABELS = {
    tactile: '\u25C6 Metal',
    deco: '\u25C6 Deco',
    phosphor: '\u25C6 Phosphor',
  };

  const THEMES = {
    deco: {
      isLight: false,
      bg: '#171C27',
      sunken: '#10151D',
      raised: '#222B3D',
      raisedTop: '#303C56',
      raisedBot: '#1A2232',
      pipeCasing: '#2A354D',
      hi: '#455473',
      lo: '#0B0F16',
      grid: '#313B4F',
      gridStrong: '#E8A33D',
      text: '#E6E9EF',
      muted: '#9AA4B5',
      accent: '#E8A33D',
      accentHi: '#F6C775',
      info: '#5B9DF2',
      good: '#4BC08A',
      danger: '#E66767',
      purple: '#B084EB',
      teal: '#45C4B0',
      warn: '#E8A33D',
    },
    // Roda's Metal Light theme (src/Roda/Themes/Metal Light.xaml): silver, steel blue, navy lettering.
    tactile: {
      isLight: true,
      bg: '#F0F1F3',
      sunken: '#D9DCE1',
      raised: '#F7F8F9',
      raisedTop: '#FFFFFF',
      raisedBot: '#CDD1D7',
      pipeCasing: '#8E949C',
      hi: '#FFFFFF',
      lo: '#9AA0A8',
      grid: '#AEB3BB',
      gridStrong: '#1D2330',
      text: '#1D2330',
      muted: '#5A616C',
      accent: '#3C5F86',
      accentHi: '#5B84B1',
      info: '#1F7A8C',
      good: '#3F7D2E',
      danger: '#9B2D2D',
      purple: '#6A4C86',
      teal: '#8A3A5C',
      warn: '#8A6410',
    },
    phosphor: {
      isLight: false,
      bg: '#0C1221',
      sunken: '#060A14',
      raised: '#14223D',
      raisedTop: '#1E335A',
      raisedBot: '#0C1528',
      pipeCasing: '#1C3054',
      hi: '#2CE6FF',
      lo: '#04070E',
      grid: '#1E3A5F',
      gridStrong: '#2CE6FF',
      text: '#E8F4FF',
      muted: '#7BA8C7',
      accent: '#2CE6FF',
      accentHi: '#8AF3FF',
      info: '#2CE6FF',
      good: '#9BFF47',
      danger: '#FF3E9D',
      purple: '#C06CFF',
      teal: '#38F2D6',
      warn: '#FFD147',
    },
  };

  // Puzzles whose rules speak of black and white: a dark look gives them a slate board, so that black stays black.
  const BLACK_AND_WHITE = ['galaxies', 'mosaic', 'pattern', 'pearl', 'range', 'singles', 'unruly'];
  const SLATE_BOARD = Object.assign({}, THEMES.tactile, {
    isLight: false, bg: '#8993A6', sunken: '#7C869A', raised: '#F2F4F8', hi: '#F2F4F8',
    grid: '#596275', muted: '#353D4E', text: '#0B0F16', gridStrong: '#0B0F16', lo: '#596275',
  });

  // Where colour is the game, upstream's own colour decides the piece, the same in every look.
  const PIECE_PUZZLES = ['flood', 'guess', 'samegame'];
  const PIECES = {
    '#ff0000': '#C23B32', '#ffff00': '#E8C33A', '#b3b300': '#E8C33A', '#00ff00': '#3E9B3E', '#008000': '#3E9B3E',
    '#0000ff': '#2F62C0', '#334dff': '#2F62C0', '#ff8000': '#E8781E', '#8000b3': '#7A3BA8', '#804d4d': '#7A5038',
    '#66ccff': '#63BDE8', '#8080ff': '#63BDE8', '#b3ffb3': '#AEE0A0', '#33cc33': '#AEE0A0',
    '#ff99ff': '#E890D0', '#ff8080': '#F0A0A0', '#80ffff': '#5FD6C8',
  };

  function resolveInitialTheme() {
    const param = new URLSearchParams(location.search).get('theme');
    if (param === 'light') return 'tactile';
    if (param === 'dark') return 'deco';
    if (param && THEMES[param]) return param;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && THEMES[saved]) return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'tactile';
    }
    return 'deco';
  }

  let current = resolveInitialTheme();
  document.documentElement.setAttribute('data-roda-theme', current);

  const puzzleId = (location.pathname.match(/\/([^/]+)\.html$/i) || [])[1] || '';

  const rawColours = [];
  let coloursRef = null;

  function parseHex(str) {
    if (!str || str[0] !== '#') return null;
    if (str.length === 4) {
      return [
        parseInt(str[1] + str[1], 16),
        parseInt(str[2] + str[2], 16),
        parseInt(str[3] + str[3], 16),
      ];
    }
    if (str.length >= 7) {
      return [
        parseInt(str.slice(1, 3), 16),
        parseInt(str.slice(3, 5), 16),
        parseInt(str.slice(5, 7), 16),
      ];
    }
    return null;
  }

  // Hand-tuned pilot colour tables for Mines, Net, and Solo (indices match C enums)
  function pilotColour(idx, th) {
    if (puzzleId === 'mines') {
      const map = {
        0: th.raised,    // COL_BACKGROUND (covered raised tile)
        1: th.sunken,    // COL_BACKGROUND2 (revealed sunken tile)
        2: th.info,      // COL_1
        3: th.good,      // COL_2
        4: th.danger,    // COL_3
        5: th.purple,    // COL_4
        6: th.warn,      // COL_5
        7: th.teal,      // COL_6
        8: th.text,      // COL_7
        9: th.muted,     // COL_8
        14: th.text,     // COL_MINE
        15: th.danger,   // COL_BANG
        16: th.danger,   // COL_CROSS
        17: th.accent,   // COL_FLAG
        18: th.text,     // COL_FLAGBASE
        19: th.muted,    // COL_QUERY
        20: th.hi,       // COL_HIGHLIGHT
        21: th.lo,       // COL_LOWLIGHT
        22: th.danger,   // COL_WRONGNUMBER
        23: th.accent,   // COL_CURSOR
        24: th.accentHi, // COL_FLAGLIGHT
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'net') {
      const map = {
        0: th.sunken,                                       // COL_BACKGROUND
        1: th.raised,                                       // COL_LOCKED
        2: th.grid,                                         // COL_BORDER
        3: th.muted,                                        // COL_WIRE (unpowered)
        4: current === 'phosphor' ? th.purple : th.info,    // COL_ENDPOINT (unpowered)
        5: current === 'phosphor' ? th.good : th.isLight ? '#1667C9' : th.accent, // COL_POWERED, far from the grey wire
        6: th.danger,                                       // COL_BARRIER
        7: th.danger,                                       // COL_ERR
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'solo') {
      const map = {
        0: th.bg,         // COL_BACKGROUND
        1: th.sunken,     // COL_XDIAGONALS
        2: th.gridStrong, // COL_GRID
        3: th.text,       // COL_CLUE
        4: th.info,       // COL_USER
        5: th.accent,     // COL_HIGHLIGHT
        6: th.danger,     // COL_ERROR
        7: th.muted,      // COL_PENCIL
        8: th.accent,     // COL_KILLER
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'untangle') {
      const map = {
        0: th.bg,         // COL_SYSBACKGROUND
        1: th.sunken,     // COL_BACKGROUND
        2: th.info,       // COL_LINE (clear)
        3: th.danger,     // COL_CROSSEDLINE (crossing — also dashed!)
        4: th.text,       // COL_OUTLINE
        5: th.info,       // COL_POINT
        6: th.accent,     // COL_DRAGPOINT
        7: th.accentHi,   // COL_CURSORPOINT
        8: th.good,       // COL_NEIGHBOUR
        9: th.accent,     // COL_FLASH1
        10: th.good,      // COL_FLASH2
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'lightup') {
      const map = {
        0: th.isLight ? th.sunken : th.raisedTop, // COL_BACKGROUND
        1: th.isLight ? th.grid : th.lo,          // COL_GRID
        2: th.isLight ? '#1D2330' : '#05070B',    // COL_BLACK (wall)
        3: th.accentHi,   // COL_LIGHT (bulb)
        4: th.isLight ? '#F6E7AE' : '#2C2A22', // COL_LIT (illuminated)
        5: th.danger,     // COL_ERROR
        6: th.accent,     // COL_CURSOR
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'fifteen') {
      const map = {
        0: th.raised,     // COL_BACKGROUND
        1: th.text,       // COL_TEXT
        2: th.hi,         // COL_HIGHLIGHT
        3: th.lo,         // COL_LOWLIGHT
      };
      if (map[idx] !== undefined) return map[idx];
    }
    if (puzzleId === 'map') {
      // the four region colours, pale enough for the black borders to stay clear
      const map = { 2: th.danger, 3: th.warn, 4: th.good, 5: th.accent };
      if (map[idx] !== undefined) return mix(map[idx], th.bg, 0.3);
    }
    return null;
  }

  function mix(a, b, k) {
    const x = parseHex(a), y = parseHex(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }

  function measure([r, g, b]) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    return { sat: max === 0 ? 0 : (max - min) / max, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
  }

  // The look's colour that stands for a hue, or null when it has none.
  function swatch(th, [r, g, b]) {
    if (r > g * 1.4 && r > b * 1.4) return th.danger;
    if (g > r * 1.3 && g > b * 1.3) return th.good;
    if (b > r * 1.3 && b > g * 1.2) return th.info;
    if (r > 180 && g > 150 && b < 110) return th.warn;
    if (g > 150 && b > 150 && r < 110) return th.accent;
    if (r > 140 && b > 140 && g < 110) return th.purple;
    return null;
  }

  // Greys run along one ramp, so that two different greys never become one.
  function grey(th, lum) {
    const ramp = [[0, th.text], [0.45, th.muted], [0.72, th.grid], [0.9, th.bg], [1, th.isLight ? th.raised : th.hi]];
    const i = ramp.findIndex(([at]) => lum <= at);
    if (i <= 0) return ramp[0][1];
    const [from, a] = ramp[i - 1], [to, b] = ramp[i];
    return mix(a, b, (lum - from) / (to - from));
  }

  function remapColour(idx, rawHex) {
    const th = BLACK_AND_WHITE.includes(puzzleId) && !THEMES[current].isLight ? SLATE_BOARD : THEMES[current];
    const override = pilotColour(idx, th);
    if (override) return override;

    if (idx === 0) return th.bg;
    const rgb = parseHex(rawHex);
    if (!rgb) return rawHex;
    if (PIECE_PUZZLES.includes(puzzleId) && PIECES[rawHex]) return PIECES[rawHex];
    const { sat, lum } = measure(rgb);
    if (sat < 0.14) return grey(th, lum);

    // The first colour of a hue takes the look's swatch; a different one of the same hue keeps its own,
    // toned towards the look, so that the two can still be told apart. Signpost's pale chain colours all keep their own.
    const stands = swatch(th, rgb);
    const taken = stands && rawColours.some((other, j) => {
      const o = j < idx && other !== rawHex && parseHex(other);
      return o && measure(o).sat >= 0.14 && swatch(th, o) === stands;
    });
    if (stands && !taken && !(puzzleId === 'signpost' && lum > 0.4)) return stands;
    return mix(rawHex, th.isLight ? th.muted : th.bg, th.isLight ? 0.18 : 0.2 + 0.35 * lum);
  }

  function refreshAllColours() {
    if (!coloursRef) return;
    for (let i = 0; i < rawColours.length; i++) {
      if (rawColours[i] !== undefined) {
        coloursRef[i] = remapColour(i, rawColours[i]);
      }
    }
    if (coloursRef[0]) {
      document.documentElement.style.setProperty('--puzzle-background', coloursRef[0]);
    }
  }

  function setTheme(name) {
    if (!THEMES[name]) return;
    current = name;
    document.documentElement.setAttribute('data-roda-theme', name);
    try { localStorage.setItem(STORAGE_KEY, name); } catch (e) {}
    const btn = document.getElementById('roda-look-btn');
    if (btn) btn.textContent = LABELS[name];
    refreshAllColours();
    if (typeof window._rodaRedrawPuzzle === 'function') {
      window._rodaRedrawPuzzle();
    }
  }

  function polyBounds(pts, n) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  function tracePoly(ctx, pts, n) {
    ctx.beginPath();
    ctx.moveTo(pts[0] + 0.5, pts[1] + 0.5);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i * 2] + 0.5, pts[i * 2 + 1] + 0.5);
    ctx.closePath();
  }

  // Hook API called by patched emcclib.js & emccpre.js
  window.RodaPuzzleTheme = {
    get: () => current,
    set: setTheme,
    cycle: () => {
      const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
      setTheme(next);
      return next;
    },
    onPostInit: (canvas) => {
      // Scale tiny 2004-era default puzzle canvases (e.g. 240-320px) up to a comfortable modern size.
      if (!canvas || typeof window._rodaResizePuzzle !== 'function') return;
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;
      const maxAvailW = Math.min(540, Math.max(300, window.innerWidth - 72));
      const maxAvailH = Math.min(540, Math.max(300, window.innerHeight - 220));
      if (cssW > 0 && cssH > 0 && cssW < maxAvailW * 0.85 && cssH < maxAvailH * 0.85) {
        const factor = Math.min(maxAvailW / cssW, maxAvailH / cssH, 2.1);
        if (factor > 1.15) {
          window._rodaResizePuzzle(cssW * factor, cssH * factor);
        }
      }
    },
    onSetColour: (coloursArr, idx, rawStr) => {
      coloursRef = coloursArr;
      rawColours[idx] = rawStr;
      return remapColour(idx, rawStr);
    },

    // Strictly bounded draw helpers (never paint outside primitive bounds -> zero dirty-rect trails)
    drawRect: (ctx, x, y, w, h, colourIdx, coloursArr) => {
      const th = THEMES[current];
      const fill = coloursArr[colourIdx];

      // Solo: crisp softened internal grid lines vs strong 3x3 borders
      if (puzzleId === 'solo' && colourIdx === 2 && (w === 1 || h === 1)) {
        ctx.fillStyle = th.grid;
        ctx.fillRect(x, y, w, h);
        return true;
      }

      // Net: rich metallic pipe casing + bright double-core powered conduits
      if (puzzleId === 'net' && (colourIdx === 3 || colourIdx === 5)) {
        const isPowered = colourIdx === 5;
        const isSquareHub = Math.abs(w - h) <= 2 && w >= 10;
        if (isSquareHub) {
          // Server hub or endpoint square: raised top-lit Deco hub with bright core
          ctx.save();
          const g = ctx.createLinearGradient(x, y, x, y + h);
          g.addColorStop(0, isPowered ? th.accentHi : th.raisedTop);
          g.addColorStop(1, isPowered ? fill : th.raisedBot);
          ctx.fillStyle = g;
          ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = isPowered ? (th.isLight ? th.text : '#FFFFFF') : th.gridStrong;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.75, y + 0.75, Math.max(0, w - 1.5), Math.max(0, h - 1.5));
          // Glowing center pip on server hub
          ctx.fillStyle = isPowered ? (th.isLight ? '#FFFFFF' : '#12171F') : th.accent;
          ctx.beginPath();
          ctx.arc(x + w / 2, y + h / 2, Math.max(2.5, Math.min(w, h) * 0.2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return true;
        }
        // Wire arm: outer pipe casing + inner core (+ luminous filament when powered)
        ctx.save();
        ctx.fillStyle = th.pipeCasing;
        ctx.fillRect(x, y, w, h);
        const inset = Math.max(1, Math.min(w, h) * 0.22);
        if (w >= h && h >= 3) {
          ctx.fillStyle = fill;
          ctx.fillRect(x, y + inset, w, Math.max(1.5, h - inset * 2));
          if (isPowered) {
            ctx.fillStyle = th.isLight ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.75)';
            ctx.fillRect(x, y + h * 0.4, w, Math.max(1, h * 0.22));
          }
        } else if (h > w && w >= 3) {
          ctx.fillStyle = fill;
          ctx.fillRect(x + inset, y, Math.max(1.5, w - inset * 2), h);
          if (isPowered) {
            ctx.fillStyle = th.isLight ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.75)';
            ctx.fillRect(x + w * 0.4, y, Math.max(1, w * 0.22), h);
          }
        } else {
          ctx.fillStyle = fill;
          ctx.fillRect(x, y, w, h);
        }
        ctx.restore();
        return true;
      }

      return false;
    },

    drawPoly: (ctx, pts, n, fillIdx, outlineIdx, coloursArr) => {
      const th = THEMES[current];
      const b = polyBounds(pts, n);

      // Mines: rich top-lit raised bevelled tiles vs sunken revealed tiles
      if (puzzleId === 'mines' && (fillIdx === 0 || fillIdx === 1) && b.w >= 10 && b.h >= 10) {
        ctx.save();
        tracePoly(ctx, pts, n);
        if (fillIdx === 0) {
          // Covered raised tile: top-to-bottom material gradient + clipped top specular
          const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
          g.addColorStop(0, th.raisedTop);
          g.addColorStop(1, th.raisedBot);
          ctx.fillStyle = g;
          ctx.fill();
          ctx.clip();
          ctx.fillStyle = th.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.16)';
          ctx.fillRect(b.x, b.y, b.w, Math.max(1.5, b.h * 0.1));
          ctx.fillStyle = th.isLight ? 'rgba(29,35,48,0.12)' : 'rgba(0,0,0,0.34)';
          ctx.fillRect(b.x, b.y + b.h - Math.max(1.5, b.h * 0.1), b.w, Math.max(1.5, b.h * 0.1));
        } else {
          // Revealed sunken tile: subtle inset shadow at top
          ctx.fillStyle = th.sunken;
          ctx.fill();
          ctx.clip();
          ctx.fillStyle = th.isLight ? 'rgba(29,35,48,0.06)' : 'rgba(0,0,0,0.22)';
          ctx.fillRect(b.x, b.y, b.w, 1.5);
        }
        ctx.restore();
        return true;
      }

      // Net: endpoint outline pass (COL_WIRE). The server tile draws two nested COL_WIRE squares:
      // the larger is its socket plate, the smaller (same centre) becomes a lit amber hub.
      if (puzzleId === 'net' && fillIdx === 3 && n === 4 && b.w >= 8 && b.h >= 8) {
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        const prev = window._rodaNetPlate;
        const isHub = prev && Math.abs(prev.cx - cx) <= 1 && Math.abs(prev.cy - cy) <= 1 && b.w < prev.w;
        ctx.save();
        tracePoly(ctx, pts, n);
        if (isHub) {
          const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
          g.addColorStop(0, th.accentHi);
          g.addColorStop(1, th.accent);
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = th.isLight ? th.text : '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = th.isLight ? '#FFFFFF' : '#12171F';
          ctx.beginPath();
          ctx.arc(cx + 0.5, cy + 0.5, Math.max(2.5, b.w * 0.16), 0, Math.PI * 2);
          ctx.fill();
          window._rodaNetPlate = null;
        } else {
          ctx.fillStyle = th.pipeCasing;
          ctx.fill();
          window._rodaNetPlate = { cx, cy, w: b.w };
        }
        ctx.restore();
        return true;
      }

      // Net: endpoints (COL_ENDPOINT=4 unpowered, COL_POWERED=5 powered) -> distinct shapes + top-lit depth!
      if (puzzleId === 'net' && (fillIdx === 4 || fillIdx === 5) && n === 4 && b.w >= 8 && b.h >= 8) {
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        const r = Math.min(b.w, b.h) * 0.48;
        ctx.save();
        if (fillIdx === 5) {
          // Powered endpoint: 45-degree rotated lit jewel diamond (shape + colour cue!)
          ctx.beginPath();
          ctx.moveTo(cx, cy - r);
          ctx.lineTo(cx + r, cy);
          ctx.lineTo(cx, cy + r);
          ctx.lineTo(cx - r, cy);
          ctx.closePath();
          const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
          g.addColorStop(0, th.accentHi);
          g.addColorStop(1, coloursArr[5]);
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = th.isLight ? th.text : '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // Inner luminous core
          ctx.fillStyle = th.isLight ? '#FFFFFF' : '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(2, r * 0.26), 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Unpowered endpoint: crisp framed hollow socket
          const pad = Math.max(1, r * 0.12);
          const x = b.x + pad, y = b.y + pad, w = b.w - pad * 2, h = b.h - pad * 2;
          ctx.fillStyle = th.raised;
          ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = coloursArr[4];
          ctx.lineWidth = Math.max(2, r * 0.22);
          ctx.strokeRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
        }
        ctx.restore();
        return true;
      }

      return false;
    },

    drawLine: (ctx, x1, y1, x2, y2, width, colourIdx, coloursArr) => {
      // Untangle: dashed crossing lines (colour + pattern for colour-blind clarity)
      if (puzzleId === 'untangle' && (colourIdx === 2 || colourIdx === 3)) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1 + 0.5, y1 + 0.5);
        ctx.lineTo(x2 + 0.5, y2 + 0.5);
        ctx.lineCap = 'round';
        ctx.lineWidth = colourIdx === 3 ? Math.max(1.8, width) : Math.max(1.4, width);
        if (colourIdx === 3) ctx.setLineDash([6, 4]);
        ctx.strokeStyle = coloursArr[colourIdx];
        ctx.stroke();
        ctx.restore();
        return true;
      }

      if (puzzleId !== 'net' || width < 2) return false;
      const th = THEMES[current];
      const line = (w, col) => {
        ctx.beginPath();
        ctx.moveTo(x1 + 0.5, y1 + 0.5);
        ctx.lineTo(x2 + 0.5, y2 + 0.5);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = w;
        ctx.strokeStyle = col;
        ctx.stroke();
      };
      ctx.save();
      if (colourIdx === 3 && width >= 4) {
        // Unpowered conduit: dark casing with a lighter core, so pipes read as tubes
        line(width, th.pipeCasing);
        line(Math.max(2, width * 0.5), coloursArr[3]);
        ctx.restore();
        return true;
      }
      if (colourIdx === 5) {
        // Powered conduit: bold luminous core with a white filament (colour + structure cue)
        line(width * 1.9, coloursArr[5]);
        line(Math.max(1, width * 0.6), th.isLight ? '#FFFFFF' : '#FFFFFF');
        ctx.restore();
        return true;
      }
      ctx.restore();
      return false;
    },

    drawCircle: (ctx, x, y, r, fillIdx, outlineIdx, coloursArr) => {
      const th = THEMES[current];
      // Untangle: tactile radial-shaded draggable nodes
      if (puzzleId === 'untangle' && fillIdx >= 5 && fillIdx <= 8 && r >= 3) {
        ctx.save();
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.45, coloursArr[fillIdx]);
        g.addColorStop(1, coloursArr[fillIdx]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = fillIdx === 6 ? 2 : 1.2;
        ctx.strokeStyle = fillIdx === 6 ? (th.isLight ? th.text : '#FFFFFF') : coloursArr[outlineIdx];
        ctx.stroke();
        ctx.restore();
        return true;
      }
      // Mines: polished metallic mine orb with crisp top-left specular highlight
      if (puzzleId === 'mines' && fillIdx === 14 && r >= 4) {
        ctx.save();
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, th.isLight ? '#5A616C' : '#7A88A1');
        g.addColorStop(1, coloursArr[14]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      }
      return false;
    },
  };

  function mountLookButton() {
    const ul = document.querySelector('#gamemenu > ul');
    if (!ul || document.getElementById('roda-look-btn')) return;
    const sep = document.createElement('li');
    sep.setAttribute('role', 'separator');
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'roda-look-btn';
    btn.textContent = LABELS[current];
    btn.title = 'Switch visual look (Metal Light / Roda Deco / Phosphor)';
    btn.addEventListener('click', () => {
      window.RodaPuzzleTheme.cycle();
      btn.blur();
    });
    li.appendChild(btn);
    ul.appendChild(sep);
    ul.appendChild(li);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountLookButton);
  } else {
    mountLookButton();
  }
})();
