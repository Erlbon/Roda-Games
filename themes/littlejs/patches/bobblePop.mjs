// Bobble Pop: East-Delta dark walnut & Deco double-rule shaft, glossy 3D glass marble bubbles
// with internal caustic shine & cast shadows, brushed brass aim reticle, crisp Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `// Colors (solid primitives)`, `// default texture atlas icons`, `const RODA_BUBBLES = {
    deco:     ['#D84842', '#EBC547', '#3FB877', '#4F8FE8', '#A06BE0', '#DCE2EC'],
    tactile:  ['#B23232', '#DCA518', '#3F8A2E', '#2F64B0', '#75479C', '#F8F9FA'],
    phosphor: ['#FF3355', '#FFD83D', '#6BFF47', '#2CA8FF', '#C24DFF', '#E6F2FF'],
};
const COLORS = RodaTheme.table(RODA_BUBBLES);

let bpShaftTile = null, bpDotTile = null, bpRingTile = null;
function bakeBobbleSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    bpShaftTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const padX = Math.round(S * 0.045);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 307, horizontal: false, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, padX * 0.3, 6, S - padX * 0.6, S - 12, wood.trim, 2.2, 5, 1.0);
        // Recessed brushed metal / slate backplate
        RodaMaterials.paintBrushedMetal(ctx, padX, 12, S - padX * 2, S - 24, {
            base: light ? '#D1D6DF' : '#161E2B', seed: 73, strength: 8, sheen: 0.14,
        });
    }, 'bobble pop walnut shaft');
    bpDotTile = drawToTexture(1, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
    bpRingTile = drawToTexture(2, ctx => {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = DRAW_SIZE * 0.08;
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.40, 0, PI * 2);
        ctx.stroke();
    }, 'ring');
}
function ensureBobbleSprites() {
    if (!bpShaftTile) {
        bakeBobbleSprites();
        RodaTheme.onChange(bakeBobbleSprites);
        RodaMaterials.loadWoodPhotos(bakeBobbleSprites);
    }
}

`);
    out = swap(out, `    setCanvasClearColor(hsl(.6, .18, .14));
`, ``);

    out = between(out, `    // called before objects are rendered
`, `function drawAimLine()`, `    ensureBobbleSprites();
    canvasClearColor = RodaTheme.color('bg');

    const panelTop = TOP_Y;
    const panelBot = SHOOT_Y - 1;
    const panelPos = vec2(0, (panelTop + panelBot)/2);
    const panelW = FIELD_W / (1 - 0.09);
    drawRect(panelPos.add(vec2(0.08, -0.14)), vec2(panelW + 0.2, panelTop - panelBot + 0.4), rgb(0, 0, 0, 0.34));
    drawTile(panelPos, vec2(panelW, panelTop - panelBot + 0.3), bpShaftTile);

    const accentY = TOP_Y - .55;
    drawLine(vec2(FIELD_LEFT, accentY), vec2(FIELD_RIGHT, accentY), .05, RodaTheme.color('accent', .75));
    drawLine(vec2(FIELD_LEFT, LOSE_Y), vec2(FIELD_RIGHT, LOSE_Y), .08, RodaTheme.color('danger', .75));
}

`);
    out = swap(out, `drawTile(pos, vec2(.09), icons.circle, hsl(0,0,1,.45*fade));`,
        `drawTile(pos, vec2(.11), bpDotTile, RodaTheme.color('accent', .75*fade));`);
    out = swap(out, `    drawTile(pos, vec2(rim), icons.circle, OUTLINE);         // dark rim
    drawTile(pos, vec2(rim * .95), icons.circle, color);     // colored body`,
        `    // Cast shadow + glossy 3D glass marble sphere
    drawTile(pos.add(vec2(.06, -.09)), vec2(rim * .96), bpDotTile, rgb(0, 0, 0, .30));
    drawTile(pos, vec2(rim), bpDotTile, RodaTheme.shade(color, .55).withAlpha(1));
    drawTile(pos, vec2(rim * .90), bpDotTile, color);
    // Warm lower internal glass caustic bounce
    drawTile(pos.add(vec2(rim * .10, -rim * .18)), vec2(rim * .48), bpDotTile, RodaTheme.shade(color, 1.32).withAlpha(.55));`);

    out = swap(out, `const flashPulse = .5 + .5 * sin(time * 14);`,
        `const flashPulse = RodaTheme.reducedMotion() ? .5 : .5 + .5 * sin(time * 14);
    const flashColor = RodaTheme.color('text');`);
    out = swap(out, `            fill = fill.copy();
            fill.r = fill.r * (1-k) + k;
            fill.g = fill.g * (1-k) + k;
            fill.b = fill.b * (1-k) + k;`, `            fill = fill.lerp(flashColor, k);`);
    out = swap(out, `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), icons.ring, hsl(0,0,1,alpha));`,
        `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), bpRingTile, RodaTheme.color('text', alpha));`);
    out = swap(out, `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), hsl(.6, .18, .14));`,
        `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), RodaTheme.color('bg'));`);
    out = swap(out, `const aimColor = hsl(0, 0, 1);`, `const aimColor = RodaTheme.color('text');`);

    out = swap(out, `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, hsl(0,0,1), .08, hsl(0,0,0));`,
        `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, RodaTheme.color('muted'));`);
    out = swap(out, `        .5,
        hsl(0,0,1),
        .08,
        hsl(0,0,0),
        'right'`, `        .5,
        RodaTheme.color('text'),
        0,
        undefined,
        'right'`);
    return out.replaceAll('icons.circle', 'bpDotTile').replaceAll('icons.ring', 'bpRingTile');
}
