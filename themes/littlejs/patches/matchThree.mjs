// Match Three: East-Delta dark walnut & Deco double-rule jewel tray, rotating sunburst backdrop,
// faceted gleaming gemstone tiles with specular star glints, crisp Jost score.
export default function (html, { swap, between }) {
    let out = swap(html, `const backgroundColor = hsl(0, 0, .12);`, `const backgroundColor = RodaTheme.live('bg');`);
    out = between(out, `const tileColors =`, `const tileTypeCount`, `const RODA_GEMS = {
    deco:     ['#E6E9EF', '#EBC547', '#DC524C', '#3FB877', '#A06BE0', '#4F8FE8', '#7C8798'],
    tactile:  ['#FFFFFF', '#E0AC18', '#B03030', '#3F8A2E', '#75479C', '#2F6AB0', '#7E8692'],
    phosphor: ['#E8F4FF', '#FFD147', '#FF3E6C', '#8CFF47', '#C06CFF', '#2C9CFF', '#66758F'],
};
const tileColors = RodaTheme.table(RODA_GEMS);

let m3TrayTile = null;
function bakeMatch3Tray() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    m3TrayTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.05);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 331, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.0);
        ctx.fillStyle = light ? '#CBD1D9' : '#0E131D';
        ctx.fillRect(pad, pad, S - pad * 2, S - pad * 2);
    }, 'match three walnut tray');
}
function ensureMatch3Tray() {
    if (!m3TrayTile) {
        bakeMatch3Tray();
        RodaTheme.onChange(bakeMatch3Tray);
        RodaMaterials.loadWoodPhotos(bakeMatch3Tray);
    }
}
`);

    out = between(out, `function drawBgSunburst()`, `function gameRender()`, `function drawBgSunburst()
{
    const c = cameraPos.subtract(cameraOffset);
    const rays = 16, len = 30, width = .6;
    const still = RodaTheme.reducedMotion();
    const rot = still ? 0 : bgRot;
    const pulse = still ? 1 : 1 + bgPulse;
    for (let i = 0; i < rays; ++i)
    {
        const a = rot + i * PI / rays;
        const bright = (i % 2 ? .1 : .05) * pulse;
        drawRect(c, vec2(len, width), RodaTheme.color('accent', min(bright, .4)), a);
    }
}

///////////////////////////////////////////////////////////////////////////////
`);
    out = between(out, `    // animated gradient backdrop + rotating sunburst rays`, `    // Smoothstep-eased progress`, `    ensureMatch3Tray();
    drawRect(cameraPos, getCameraSize().add(vec2(2)), backgroundColor);
    drawBgSunburst();

    const boardCenter = cameraPos.subtract(cameraOffset);
    const traySize = levelSize.scale(1 / (1 - 0.10));
    drawRect(boardCenter.add(vec2(0.08, -0.14)), traySize.add(vec2(0.2)), rgb(0, 0, 0, 0.34));
    drawTile(boardCenter, traySize, m3TrayTile);

`);
    out = swap(out, `            drawRect(drawPos, vec2(1.05));`, `            drawRect(drawPos, vec2(1.05), RodaTheme.color('accentHi'));`);
    out = swap(out, `        drawRect(drawPos, vec2(.95 * drawScale), gemColor);`,
        `        // Faceted gleaming Art Deco gem tile
        const gs = .92 * drawScale;
        drawRect(drawPos.add(vec2(0.03, -0.06)), vec2(gs), rgb(0, 0, 0, 0.34));
        drawRect(drawPos, vec2(gs), RodaTheme.shade(gemColor, .58));
        drawRect(drawPos, vec2(gs * .86), gemColor);
        drawRect(drawPos, vec2(gs * .56), RodaTheme.shade(gemColor, 1.24), PI / 4);
        drawRect(drawPos, vec2(gs * .30), rgb(1, 1, 1, .38), PI / 4);
        drawRect(drawPos.add(vec2(-gs * .18, gs * .22)), vec2(gs * .22, gs * .10), rgb(1, 1, 1, .68));`);
    out = swap(out, `    // mask the column of tiles spawned above the top so they slide in cleanly
    drawRect(cameraPos.subtract(cameraOffset).add(vec2(0, levelSize.y)),
        levelSize, bgColorAt(1));`, `    drawRect(boardCenter.add(vec2(0, levelSize.y)), levelSize, backgroundColor);`);

    out = swap(out, `drawText('Score: ' + score, vec2(gridSize.x/2, -.9), 1.1, hsl(), .1);`,
        `drawText('Score: ' + score, vec2(gridSize.x/2, -.9), 1.1, RodaTheme.color('text'), .1, RodaTheme.textShadow());`);
    out = swap(out, `            pop.color.scale(1, alpha), .12, rgb(0, 0, 0, alpha));`,
        `            pop.color.scale(1, alpha), .12, RodaTheme.textShadow().scale(1, alpha));`);
    out = swap(out, `const punch = 1 + .35 * Math.exp(-comboBanner.t * 9);`,
        `const punch = RodaTheme.reducedMotion() ? 1 : 1 + .35 * Math.exp(-comboBanner.t * 9);`);
    out = swap(out, `            hsl(mod(time * .6, 1), .9, .6, alpha), 5, rgb(0, 0, 0, alpha));`,
        `            RodaTheme.color('accent', alpha), 5, RodaTheme.textShadow().scale(1, alpha));`);
    out = swap(out, `            color: comboCount >= 2 ? hsl(.12, 1, .6) : hsl(0, 0, 1),`,
        `            color: RodaTheme.color(comboCount >= 2 ? 'accent' : 'text'),`);

    out = swap(out, `        .5, 0, 1
    );`, `        .5, 0, !RodaTheme.palette().isLight
    );`);
    return swap(out, `        .3, 0, 1
    );`, `        .3, 0, !RodaTheme.palette().isLight
    );`);
}
