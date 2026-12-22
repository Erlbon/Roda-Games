// Roda-Games shared theme controller for LittleJS Arcade.
// Supports all three looks with Roda Deco geometry:
//   'deco'     — Roda Dark slate & warm amber brass
//   'tactile'  — Metal Light, Roda's silver and steel blue theme
//   'phosphor' — Deep obsidian & luminous vector optics with Deco touches
'use strict';
(function() {
  const STORAGE_KEY = 'roda-games-theme';
  const ORDER = ['deco', 'tactile', 'phosphor'];
  const LABELS = {
    deco: 'Roda Deco',
    tactile: 'Metal Light',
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
      felt: '#1E4238',
      font: "'Jost', sans-serif",
      bricks: ['#E8A33D', '#D97B48', '#4BC08A', '#5B9DF2', '#8B7AE8', '#C96B8C'],
    },
    // Roda's Metal Light theme (src/Roda/Themes/Metal Light.xaml): silver, steel blue, navy lettering.
    tactile: {
      name: 'tactile',
      isLight: true,
      bg: '#D9DCE1',
      panel: '#F0F1F3',
      raisedTop: '#FFFFFF',
      raisedBot: '#CDD1D7',
      sunken: '#C8CCD3',
      line: '#AEB3BB',
      lineBright: '#8E949C',
      accent: '#3C5F86',
      accentHi: '#4A719C',
      accentLo: '#2F4C6C',
      text: '#1D2330',
      muted: '#5A616C',
      good: '#3F7D2E',
      info: '#1F7A8C',
      warn: '#8A6410',
      danger: '#9B2D2D',
      purple: '#6A4C86',
      felt: '#8FAE9F',
      font: "'Jost', sans-serif",
      bricks: ['#9B2D2D', '#B07A1E', '#3F7D2E', '#3C5F86', '#6A4C86', '#8A5A3C'],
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
      felt: '#09201A',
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

  // Canvas lettering in every game. The engine is already loaded when this script runs.
  const FONT = 'Jost, sans-serif';
  if (typeof setFontDefault === 'function') setFontDefault(FONT);

  const color = (key, alpha = 1) => hexToLjsColor(PALETTES[current][key] || key, alpha);
  const shade = (c, k) => new Color(clamp(c.r * k, 0, 1), clamp(c.g * k, 0, 1), clamp(c.b * k, 0, 1), c.a);
  const lift = () => PALETTES[current].isLight ? rgb(1, 1, 1, .65) : rgb(1, 1, 1, .28);
  const ground = () => PALETTES[current].isLight ? rgb(.11, .14, .19, .18) : rgb(0, 0, 0, .38);
  const textShadow = () => PALETTES[current].isLight ? rgb(1, 1, 1, .6) : rgb(0, 0, 0, .7);

  // For colours a game keeps in variables: they follow the look when that is switched. Call once, not per frame.
  function follow(pick, alpha = 1) {
    const c = color(pick(), alpha);
    listeners.push(() => { const n = color(pick(), alpha); c.set(n.r, n.g, n.b, n.a); });
    return c;
  }
  const live = (key, alpha) => follow(() => key, alpha);
  // colours the palette lacks: one per look, or a list per look
  const tones = (deco, tactile, phosphor) => follow(() => ({ deco, tactile, phosphor })[current]);
  const table = byLook => byLook[current].map((_, i) => follow(() => byLook[current][i]));

  // Double-line Deco housing round a playfield; pads is the extra width of the outer rule, the gap and the inner rule.
  function frame(center, size, fill = color('sunken'), pads = [.44, .28, .12]) {
    drawRect(center, size.add(vec2(pads[0])), color('lineBright'));
    drawRect(center, size.add(vec2(pads[1])), color('bg'));
    drawRect(center, size.add(vec2(pads[2])), color('line'));
    drawRect(center, size, fill);
  }

  // Top-lit bevelled block: brick, paddle, tile, crate. edge is the width of the dark rim.
  function bevel(pos, size, fill, edge = .14) {
    drawRect(pos.add(vec2(0, -edge * .36)), size, ground());
    drawRect(pos, size, shade(fill, PALETTES[current].isLight ? .72 : .55));
    const inner = size.subtract(vec2(edge));
    drawRect(pos, inner, fill);
    drawRect(pos.add(vec2(0, inner.y * .22)), vec2(inner.x, inner.y * .48), shade(fill, 1.14));
    drawRect(pos.add(vec2(0, inner.y / 2 - edge * .36)), vec2(inner.x - edge * 1.3, edge * .4), lift());
    drawRect(pos.add(vec2(0, -inner.y / 2 + edge * .29)), vec2(inner.x - edge * .86, edge * .36), rgb(0, 0, 0, .26));
  }

  // Top-lit round piece: ball, counter, peg, stone.
  function disc(pos, diameter, fill) {
    drawCircle(pos.add(vec2(0, -diameter * .06)), diameter, ground());
    drawCircle(pos, diameter, shade(fill, PALETTES[current].isLight ? .72 : .55));
    drawCircle(pos, diameter * .86, fill);
    drawCircle(pos.add(vec2(-diameter * .14, diameter * .17)), diameter * .26, lift());
  }

  // HUD lettering in screen pixels.
  function hud(text, pos, size, fill = color('accent'), align = 'center') {
    drawTextScreen(`${text}`, pos, size, fill, size > 30 ? 3 : 2, textShadow(), align, FONT);
  }

  // Words lying across a busy playfield: a solid panel outline, where the HUD's soft one would be lost.
  function banner(text, pos, size, fill = color('text')) {
    drawTextScreen(text, pos, size, fill, size * .2, color('panel'), 'center', FONT);
  }

  window.RodaTheme = {
    font: FONT,
    banner,
    live,
    tones,
    table,
    shade,
    textShadow,
    frame,
    bevel,
    disc,
    hud,
    get: () => current,
    palette: () => PALETTES[current],
    color,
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
    btn.title = 'Switch visual look (Roda Deco / Metal Light / Phosphor)';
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
