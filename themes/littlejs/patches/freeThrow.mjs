// Free Throw: a court in the look's wall and board tones, palette hoop and aim marks, a double rule round the screen and a Jost HUD.
export default function (html, { swap, between }) {
    // the canvas has a fixed shape, so the rule shows wherever the window leaves room beside it
    let out = swap(html, `</style>`, `canvas { outline: 3px double var(--rg-line-hi); }
</style>`);
    out = between(out, `const COLOR_BG `, `const COLOR_BALL `, `const COLOR_BG       = RodaTheme.live('panel');          // back wall
const COLOR_FLOOR    = RodaTheme.live('sunken');
const COLOR_GROOVE   = RodaTheme.live('line');
const COLOR_GLINT    = RodaTheme.live('raisedTop', .6);
const COLOR_EDGE     = RodaTheme.live('accent');
const COLOR_LINE     = RodaTheme.live('text', .8);
const COLOR_BOARD    = RodaTheme.live('text');
const COLOR_BOARD_T  = RodaTheme.live('danger');         // backboard target square
const COLOR_RIM      = RodaTheme.live('danger');
const COLOR_NET      = RodaTheme.live('muted', .8);
const COLOR_POLE     = RodaTheme.live('lineBright');
`);
    out = swap(out, `const COLOR_RETICLE  = hsl(.15, .9, .65, .85);`, `const COLOR_RETICLE  = RodaTheme.live('accent', .9);`);

    out = swap(out, `showMenuToast({icon:'🔥',`, `showMenuToast({icon:'◆',`);
    out = swap(out, `color: swish ? hsl(.13, .95, .6) : hsl(0, 0, 1),`, `color: swish ? 'accent' : 'text',`);

    // floor boards
    out = swap(out, `.035, hsl(.08, .5, .2, .85));`, `.035, COLOR_GROOVE);`);
    out = swap(out, `.02, hsl(.08, .55, .4, .4));`, `.02, COLOR_GLINT);`);
    out = swap(out, `vec2(right, FLOOR_Y), .08, hsl(.08, .55, .42));`, `vec2(right, FLOOR_Y), .08, COLOR_EDGE);`);

    // hoop
    out = swap(out, `vec2(0.2, LEVEL_TOP - board.y), hsl(0, 0, .22));`, `vec2(0.2, LEVEL_TOP - board.y), COLOR_POLE);`);
    out = swap(out, `icons.circle, hsl(.02, .9, .25)); // dark rim`, `icons.circle, RodaTheme.shade(COLOR_RIM, .55)); // dark rim`);

    out = swap(out, `drawRectGradient(vec2(0, FLOOR_Y + 10), vec2(40,20), hsl(0,0,1,.5), CLEAR_BLACK);`,
        `drawRectGradient(vec2(0, FLOOR_Y + 10), vec2(40,20), RodaTheme.color('accent', .14), RodaTheme.color('accent', 0));`);
    out = swap(out, `icons.glow, hsl(.6, .5, .6, .35));`, `icons.glow, RodaTheme.color('accent', .3));`);
    out = swap(out, `        const col  = p.color.withAlpha(fade);
        drawText(p.text, p.pos, size, col, size * .12, hsl(0, 0, 0, fade));`, `        drawText(p.text, p.pos, size, RodaTheme.color(p.color, fade), size * .12, RodaTheme.color('panel', fade));`);

    // HUD
    out = between(out, `            // score (top center)`, `        // big SWISH! banner`, `            // score (top center)
            RodaTheme.hud(score, vec2(c.x/2, 56), 60, RodaTheme.color('text'));

            // time (top right area, but offset from HUD toolbar)
            const tStr = ceil(timeLeft).toString().padStart(2, '0');
            RodaTheme.hud(\`0:\${tStr}\`, vec2(c.x/2, 100), 28, RodaTheme.color(timeLeft < 10 ? 'danger' : 'accent'));
        }

        // combo (top left) — only show a real combo (2+ in a row), or the
        // ON FIRE streak. A streak of 1 isn't a combo, so it stays hidden.
        if (onFire)
            RodaTheme.hud(\`ON FIRE ×\${streak}\`, vec2(20, 56), 46, RodaTheme.color('danger'), 'left');
        else if (streak >= 2)
            RodaTheme.hud(\`COMBO ×\${streak}\`, vec2(20, 56), 46, RodaTheme.color('text'), 'left');

`);
    out = swap(out, `const pop    = clamp(p / .12, 0, 1);          // punchy scale-in
            const settle = 1.5 - .5 * smoothStep(clamp(p / .3, 0, 1));`, `const calm   = RodaTheme.reducedMotion();
            const pop    = calm ? 1 : clamp(p / .12, 0, 1);              // punchy scale-in
            const settle = calm ? 1 : 1.5 - .5 * smoothStep(clamp(p / .3, 0, 1));`);
    return swap(out, `            const col    = hsl(.13, .95, .62, fade);
            drawTextScreen('SWISH!', vec2(c.x/2, 160), size, col, 5, hsl(0, 0, 0, fade));`, `            drawTextScreen('SWISH!', vec2(c.x/2, 160), size, RodaTheme.color('accent', fade), 5,
                RodaTheme.textShadow().scale(1, fade));`);
}
