// Bobble Pop: the column is a Deco shaft in the look's colours, six bubble hues per look, Jost lettering.
export default function (html, { swap, between }) {
    let out = between(html, `// Colors (solid primitives)`, `// default texture atlas icons`, `// red, yellow, green, blue, purple, silver in each look
const RODA_BUBBLES = {
    deco:     ['#DC524C', '#EBC547', '#3FB877', '#4F8FE8', '#A06BE0', '#C9CFD9'],
    tactile:  ['#B03030', '#DBA514', '#3F8A2E', '#2F64B0', '#75479C', '#FAFBFC'],
    phosphor: ['#FF3355', '#FFD83D', '#6BFF47', '#2CA8FF', '#C24DFF', '#DCE8F4'],
};
const COLORS = RodaTheme.table(RODA_BUBBLES);

`);
    out = swap(out, `    // Canvas clear matches the panel tint so any area outside the play rectangle
    // (above the wall, beside the panel, etc.) blends in instead of reading as a black bar.
    setCanvasClearColor(hsl(.6, .18, .14));
`, ``);

    out = between(out, `    // called before objects are rendered
`, `function drawAimLine()`, `    canvasClearColor = RodaTheme.color('bg');

    // double-line shaft around the column
    const panelTop = TOP_Y;
    const panelBot = SHOOT_Y - 1;
    const panelPos = vec2(0, (panelTop + panelBot)/2);
    RodaTheme.frame(panelPos, vec2(FIELD_W, panelTop - panelBot), RodaTheme.color('sunken'), [.6, .4, .14]);

    // ceiling rule just under the mask edge
    const accentY = TOP_Y - .55;
    drawLine(vec2(FIELD_LEFT, accentY), vec2(FIELD_RIGHT, accentY), .03, RodaTheme.color('lineBright'));

    // lose line indicator — warning red
    drawLine(vec2(FIELD_LEFT, LOSE_Y), vec2(FIELD_RIGHT, LOSE_Y), .08, RodaTheme.color('danger', .7));
}

`);
    out = swap(out, `drawTile(pos, vec2(.09), icons.circle, hsl(0,0,1,.45*fade));`,
        `drawTile(pos, vec2(.09), icons.circle, RodaTheme.color('text', .6*fade));`);
    out = swap(out, `    drawTile(pos, vec2(rim), icons.circle, OUTLINE);         // dark rim
    drawTile(pos, vec2(rim * .95), icons.circle, color);     // colored body`,
        `    drawTile(pos, vec2(rim), icons.circle, RodaTheme.shade(color, .6).withAlpha(1));
    drawTile(pos, vec2(rim * .88), icons.circle, color);`);

    out = swap(out, `const flashPulse = .5 + .5 * sin(time * 14);`,
        `const flashPulse = RodaTheme.reducedMotion() ? .5 : .5 + .5 * sin(time * 14);
    const flashColor = RodaTheme.color('text');`);
    out = swap(out, `            fill = fill.copy();
            fill.r = fill.r * (1-k) + k;
            fill.g = fill.g * (1-k) + k;
            fill.b = fill.b * (1-k) + k;`, `            fill = fill.lerp(flashColor, k);`);
    out = swap(out, `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), icons.ring, hsl(0,0,1,alpha));`,
        `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), icons.ring, RodaTheme.color('text', alpha));`);
    out = swap(out, `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), hsl(.6, .18, .14));`,
        `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), RodaTheme.color('bg'));`);
    out = swap(out, `const aimColor = hsl(0, 0, 1);`, `const aimColor = RodaTheme.color('text');`);

    out = swap(out, `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, hsl(0,0,1), .08, hsl(0,0,0));`,
        `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, RodaTheme.color('muted'));`);
    return swap(out, `        .5,
        hsl(0,0,1),
        .08,
        hsl(0,0,0),
        'right'`, `        .5,
        RodaTheme.color('text'),
        0,
        undefined,
        'right'`);
}
