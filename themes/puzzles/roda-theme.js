// Roda-Games shared theme & canvas rendering layer for Simon Tatham's Puzzles.
// Supports all three looks with Roda Deco geometry:
//   'tactile'  — Sunlit Tactile Tabletop (default in Light mode)
//   'deco'     — Roda Dark slate & warm amber brass (default in Dark mode)
//   'phosphor' — Deep obsidian & luminous vector optics
// Every canvas enhancement stays strictly inside each primitive's bounds so
// incremental dirty-rect redraws never leave trails.
'use strict';
(function() {
  const STORAGE_KEY = 'roda-games-theme';
  const ORDER = ['tactile', 'deco', 'phosphor'];
  const LABELS = {
    tactile: '\u25C6 Tactile',
    deco: '\u25C6 Deco',
    phosphor: '\u25C6 Phosphor',
  };

  const THEMES = {
    deco: {
      isLight: false,
      bg: '#171C27',
      sunken: '#10151D',
      raised: '#222B3D',
      hi: '#3C4A66',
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
    tactile: {
      isLight: true,
      bg: '#F4EFE4',
      sunken: '#E6DEC9',
      raised: '#FFFDF8',
      hi: '#FFFFFF',
      lo: '#B7A993',
      grid: '#BEB09B',
      gridStrong: '#2B241E',
      text: '#221E1A',
      muted: '#665A4D',
      accent: '#C85A32',
      accentHi: '#E07C56',
      info: '#2F5D8C',
      good: '#3E7B64',
      danger: '#B83D2D',
      purple: '#734B7F',
      teal: '#2D7A78',
      warn: '#C98E2B',
    },
    phosphor: {
      isLight: false,
      bg: '#0C1221',
      sunken: '#060A14',
      raised: '#14223D',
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

  // Detect puzzle slug from filename (e.g. "mines", "net", "solo")
  const puzzleId = (location.pathname.match(/\/([^/]+)\.html$/i) || [])[1] || '';

  // Keep raw upstream colours so switching looks live remaps cleanly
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
        0: th.sunken,     // COL_BACKGROUND
        1: th.raised,     // COL_LOCKED
        2: th.grid,       // COL_BORDER
        3: th.muted,      // COL_WIRE (unpowered)
        4: current === 'phosphor' ? th.purple : th.info, // COL_ENDPOINT (unpowered)
        5: current === 'phosphor' ? th.good   : th.accent, // COL_POWERED
        6: th.danger,     // COL_BARRIER
        7: th.danger,     // COL_ERR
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
    return null;
  }

  // Semantic fallback remapper for all other 37 puzzles
  function remapColour(idx, rawHex) {
    const th = THEMES[current];
    const override = pilotColour(idx, th);
    if (override) return override;

    if (idx === 0) return th.bg;
    const rgb = parseHex(rawHex);
    if (!rgb) return rawHex;
    const [r, g, b] = rgb;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Achromatic greys / black / white
    if (sat < 0.14) {
      if (lum < 0.15) return th.text;
      if (lum > 0.90) return th.isLight ? th.raised : th.hi;
      if (lum > 0.72) return th.bg;
      if (lum > 0.45) return th.grid;
      return th.muted;
    }

    // Chromatic hues -> cohesive theme accents
    if (r > g * 1.4 && r > b * 1.4) return th.danger;
    if (g > r * 1.3 && g > b * 1.3) return th.good;
    if (b > r * 1.3 && b > g * 1.2) return th.info;
    if (r > 180 && g > 150 && b < 110) return th.warn;
    if (g > 150 && b > 150 && r < 110) return th.accent;
    if (r > 140 && b > 140 && g < 110) return th.purple;
    return rawHex;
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

  // Hook API called by patched emcclib.js
  window.RodaPuzzleTheme = {
    get: () => current,
    set: setTheme,
    cycle: () => {
      const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
      setTheme(next);
      return next;
    },
    onSetColour: (coloursArr, idx, rawStr) => {
      coloursRef = coloursArr;
      rawColours[idx] = rawStr;
      return remapColour(idx, rawStr);
    },
    // Strictly bounded draw helpers (never paint outside x,y,w,h so dirty-rect updates leave no trails!)
    drawRect: (ctx, x, y, w, h, colourIdx, coloursArr) => {
      const th = THEMES[current];
      const fill = coloursArr[colourIdx];

      // Mines: crisp top-lit raised bevel on covered cells (colourIdx === 0)
      if (puzzleId === 'mines' && colourIdx === 0 && w >= 12 && h >= 12 && w <= 64 && h <= 64) {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, th.isLight ? '#FFFDF9' : (current === 'phosphor' ? '#1B2D52' : '#2B364E'));
        g.addColorStop(1, fill);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        // Subtle top highlight inside bounds
        ctx.fillStyle = th.isLight ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), 1.5);
        return true;
      }

      // Solo: subtle grid line softening for thin internal lines vs bold 3x3 borders
      if (puzzleId === 'solo' && colourIdx === 2 && (w === 1 || h === 1)) {
        ctx.fillStyle = th.grid;
        ctx.fillRect(x, y, w, h);
        return true;
      }

      // Net: give powered pipes & server subtle inner specular highlight strictly inside rect
      if (puzzleId === 'net' && colourIdx === 5 && w >= 3 && h >= 3) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = th.isLight ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.55)';
        if (w > h) ctx.fillRect(x + 1, y + h * 0.35, Math.max(0, w - 2), Math.max(1, h * 0.25));
        else if (h > w) ctx.fillRect(x + w * 0.35, y + 1, Math.max(1, w * 0.25), Math.max(0, h - 2));
        return true;
      }

      return false; // fall back to default ctx.fillRect
    },
    drawLine: (ctx, x1, y1, x2, y2, width, colourIdx, coloursArr) => {
      // Net powered wires: draw casing + bright inner core (colour + structure cue)
      if (puzzleId === 'net' && colourIdx === 5 && width >= 2) {
        const th = THEMES[current];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1 + 0.5, y1 + 0.5);
        ctx.lineTo(x2 + 0.5, y2 + 0.5);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = width;
        ctx.strokeStyle = coloursArr[colourIdx];
        ctx.stroke();
        ctx.lineWidth = Math.max(1, width * 0.38);
        ctx.strokeStyle = th.isLight ? '#FFFDF8' : '#FFFFFF';
        ctx.stroke();
        ctx.restore();
        return true;
      }
      return false;
    },
  };

  // Mount Look switcher button in #gamemenu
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
    btn.title = 'Switch visual look (Tactile Light / Roda Deco / Phosphor)';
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
