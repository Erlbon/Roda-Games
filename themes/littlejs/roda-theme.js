// Roda-Games shared theme controller for LittleJS Arcade.
// Supports all three looks with Roda Deco geometry:
//   'deco'     — Roda Dark slate & warm amber brass
//   'tactile'  — Sunlit Tactile Tabletop (light) with Deco touches
//   'phosphor' — Deep obsidian & luminous vector optics with Deco touches
'use strict';
(function() {
  const STORAGE_KEY = 'roda-games-theme';
  const ORDER = ['deco', 'tactile', 'phosphor'];
  const LABELS = {
    deco: 'Roda Deco',
    tactile: 'Tactile Light',
    phosphor: 'Phosphor',
  };

  const PALETTES = {
    deco: {
      name: 'deco',
      isLight: false,
      bg: '#12171F',
      panel: '#171C27',
      raisedTop: '#293349',
      raisedBot: '#1B2232',
      sunken: '#0E131B',
      line: '#313B4F',
      lineBright: '#4E5E7C',
      accent: '#E8A33D',
      accentHi: '#F6C775',
      accentLo: '#A96E1B',
      text: '#E6E9EF',
      muted: '#9AA4B5',
      good: '#4BC08A',
      info: '#5B9DF2',
      warn: '#E8A33D',
      danger: '#E66767',
      purple: '#B084EB',
      font: "'Jost', sans-serif",
      bricks: ['#E8A33D', '#D97B48', '#4BC08A', '#5B9DF2', '#8B7AE8', '#C96B8C'],
    },
    tactile: {
      name: 'tactile',
      isLight: true,
      bg: '#E9E2D4',
      panel: '#F6F1E7',
      raisedTop: '#FFFDF9',
      raisedBot: '#E3D9C8',
      sunken: '#DDD3C1',
      line: '#BCAE99',
      lineBright: '#8E7F6B',
      accent: '#C85A32',
      accentHi: '#DF7750',
      accentLo: '#9E3E1C',
      text: '#221E1A',
      muted: '#5F5448',
      good: '#3E7B64',
      info: '#2F5D8C',
      warn: '#C98E2B',
      danger: '#B83D2D',
      purple: '#734B7F',
      font: "'Jost', sans-serif",
      bricks: ['#C85A32', '#C98E2B', '#3E7B64', '#2F5D8C', '#734B7F', '#9E5B40'],
    },
    phosphor: {
      name: 'phosphor',
      isLight: false,
      bg: '#07090F',
      panel: '#0C1221',
      raisedTop: '#182744',
      raisedBot: '#0D1528',
      sunken: '#050810',
      line: '#1E3A5F',
      lineBright: '#2CE6FF',
      accent: '#2CE6FF',
      accentHi: '#8AF3FF',
      accentLo: '#0B7B94',
      text: '#E8F4FF',
      muted: '#7BA8C7',
      good: '#9BFF47',
      info: '#2CE6FF',
      warn: '#FFD147',
      danger: '#FF3E9D',
      purple: '#C06CFF',
      font: "'Jost', Consolas, monospace",
      bricks: ['#FF3E9D', '#FFD147', '#9BFF47', '#2CE6FF', '#C06CFF', '#FF7A45'],
    },
  };

  function resolveInitialTheme() {
    const param = new URLSearchParams(location.search).get('theme');
    if (param === 'light') return 'tactile';
    if (param === 'dark') return 'deco';
    if (param && PALETTES[param]) return param;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && PALETTES[saved]) return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'tactile';
    }
    return 'deco';
  }

  let current = resolveInitialTheme();
  const listeners = [];

  function hexToLjsColor(hex, alpha = 1) {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    return typeof Color === 'function' ? new Color(r, g, b, alpha) : { r, g, b, a: alpha };
  }

  function applyTheme(name, persist) {
    if (!PALETTES[name]) return;
    current = name;
    document.documentElement.setAttribute('data-roda-theme', name);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, name); } catch (e) {}
    }
    const pill = document.getElementById('roda-theme-pill');
    if (pill) {
      const lbl = pill.querySelector('.lbl');
      if (lbl) lbl.textContent = LABELS[name];
    }
    for (const fn of listeners) {
      try { fn(PALETTES[name], name); } catch (e) {}
    }
  }

  // Apply immediately before first paint
  document.documentElement.setAttribute('data-roda-theme', current);

  // Reduced-motion query
  const rmQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  window.RodaTheme = {
    get: () => current,
    palette: () => PALETTES[current],
    color: (key, alpha = 1) => {
      const hex = PALETTES[current][key] || key;
      return hexToLjsColor(hex, alpha);
    },
    hex: hexToLjsColor,
    set: (name) => applyTheme(name, true),
    cycle: () => {
      const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
      applyTheme(next, true);
      return next;
    },
    reducedMotion: () => !!(rmQuery && rmQuery.matches),
    onChange: (fn) => { listeners.push(fn); },
  };

  // Inject compact theme switcher button (skipped in #demo cabinet mode)
  function mountPill() {
    if (/\bdemo\b/.test(location.hash)) return;
    if (document.getElementById('roda-theme-pill')) return;
    const btn = document.createElement('button');
    btn.id = 'roda-theme-pill';
    btn.type = 'button';
    btn.title = 'Switch visual look (Roda Deco / Tactile Light / Phosphor)';
    btn.innerHTML = '<span class="dot"></span><span class="lbl">' + LABELS[current] + '</span>';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.RodaTheme.cycle();
      btn.blur();
    });
    document.body.appendChild(btn);

    // Attach Roda CreditLine to the title menu panel when it appears
    const attachCredit = () => {
      const titlePanel = document.querySelector('#littlejs-menus .ljs-menu-panel[data-menu-id="title"]');
      if (titlePanel && !titlePanel.querySelector('.roda-credit-line')) {
        const credit = document.createElement('div');
        credit.className = 'roda-credit-line';
        credit.innerHTML = 'Based on <a href="https://github.com/KilledByAPixel/LittleJSArcade" target="_blank" rel="noopener">LittleJS Arcade</a> by Frank Force';
        titlePanel.appendChild(credit);
      }
    };
    attachCredit();
    const obs = new MutationObserver(attachCredit);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPill);
  } else {
    mountPill();
  }
})();
