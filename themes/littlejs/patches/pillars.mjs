// Pillars: East-Delta dark walnut & Deco double-rule shaft & side plaque,
// faceted gleaming jewel blocks with cut-diamond centres & shape symbols, crisp Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `<script src="../templates/engineLoader.js`,
        `<script src="../templates/textureGenerator.js"></script>\n<script src="../templates/engineLoader.js`);
    out = between(out, `const JEWEL_COLORS = [`, `const JEWEL_SYMBOLS`, `const RODA_JEWELS = {
    deco:     ['#D9534F', '#43B581', '#5592E8', '#EBCB4A', '#A070E0', '#E57F2E'],
    tactile:  ['#A52F2F', '#3F7D2E', '#2F5F9E', '#C79A12', '#6A4C86', '#C4601A'],
    phosphor: ['#FF3E6C', '#9BFF47', '#2CB8FF', '#FFE147', '#C06CFF', '#FF8A2A'],
};
const JEWEL_COLORS = RodaTheme.table(RODA_JEWELS);

let plShaftTile = null;
function bakePillarsSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    plShaftTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const padX = Math.round(S * 0.055);
        const padY = Math.round(S * 0.03);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 347, horizontal: false, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, padX * 0.34, padY * 0.4, S - padX * 0.68, S - padY * 0.8, wood.trim, 2.2, 5, 1.0);
        ctx.fillStyle = light ? '#D1D6DF' : '#0E131D';
        ctx.fillRect(padX, padY, S - padX * 2, S - padY * 2);
    }, 'pillars walnut shaft');
}
function ensurePillarsSprites() {
    if (!plShaftTile) {
        bakePillarsSprites();
        RodaTheme.onChange(bakePillarsSprites);
        RodaMaterials.loadWoodPhotos(bakePillarsSprites);
    }
}
`);
    out = swap(out, `drawRect(p.pos, vec2(p.size * 2.4), rgb(1,1,1).withAlpha(c.a * .18));`,
        `drawRect(p.pos, vec2(p.size * 2.4), RodaTheme.color('accentHi', c.a * .3));`);

    out = between(out, `// Clean Tetris-style 3D beveled block`, `function drawJewel(pos, colorIndex`, `// Faceted gleaming Art Deco jewel block with shape symbol
function drawJewel3D(pos, size, color, alpha=1, symbol, symbolYFrac=0)
{
    const ghost = alpha < 1;
    if (ghost)
    {
        drawRect(pos, vec2(size), color);
        drawRect(pos, vec2(size - .1), RodaTheme.color('sunken'));
    }
    else
    {
        drawRect(pos.add(vec2(0.03, -0.05)), vec2(size), rgb(0, 0, 0, 0.32));
        RodaTheme.bevel(pos, vec2(size), color, size * .11);
        drawRect(pos, vec2(size * .58), RodaTheme.shade(color, 1.24), PI / 4);
        drawRect(pos.add(vec2(-size * .18, size * .22)), vec2(size * .24, size * .10), rgb(1, 1, 1, .60));
    }

    const ink = RodaTheme.palette().isLight ? '#FFFFFF' : 'bg';
    drawText(symbol, pos.add(vec2(0, symbolYFrac * size)), size * .66,
        ghost ? color : RodaTheme.color(ink));
}

`);

    out = between(out, `    drawRect(boardCenter, vec2(COLS+0.5, ROWS+0.5)`, `    // landed jewels`, `    ensurePillarsSprites();
    const sw = COLS / (1 - 0.11);
    const sh = ROWS / (1 - 0.06);
    drawRect(boardCenter.add(vec2(0.08, -0.14)), vec2(sw + 0.18, sh + 0.18), rgb(0, 0, 0, 0.34));
    drawTile(boardCenter, vec2(sw, sh), plShaftTile);

    const gridColor = RodaTheme.color('line', .36);
    for (let x=1; x<COLS; x++)
        drawLine(vec2(x,0), vec2(x,ROWS), .03, gridColor);
    for (let y=1; y<ROWS; y++)
        drawLine(vec2(0,y), vec2(COLS,y), .03, gridColor);

`);
    out = swap(out, `    if (clearFlashTimer > 0)
    {
        const a = clamp01(clearFlashTimer / 0.18) * 0.35;
        drawRect(boardCenter, vec2(COLS, ROWS), rgb(1,1,1, a));`, `    if (clearFlashTimer > 0 && !RodaTheme.reducedMotion())
    {
        const a = clamp01(clearFlashTimer / 0.18) * 0.3;
        drawRect(boardCenter, vec2(COLS, ROWS), RodaTheme.color('accentHi', a));`);

    out = between(out, `    // panel frame matches the board frame`, `    // preview well`, `    RodaTheme.frame(panelCenter, vec2(PANEL_W, ROWS), RodaTheme.color('panel'));

    const label = RodaTheme.color('muted'), value = RodaTheme.color('text');
    drawText('PILLARS', vec2(px, panelTop - 0.9), 0.75, RodaTheme.color('accent'));

    drawText('SCORE', vec2(px, panelTop - 2.2), 0.42, label);
    drawText(''+score, vec2(px, panelTop - 3.0), 0.75, value);

    drawText('LEVEL', vec2(px, panelTop - 4.3), 0.42, label);
    drawText(''+level, vec2(px, panelTop - 5.1), 0.75, value);

    drawText('NEXT', vec2(px, panelTop - 6.4), 0.42, label);
`);
    out = swap(out, `drawRect(vec2(px, previewCenterY), vec2(1.5, 3.6), rgb(.05,.05,.07));`,
        `RodaTheme.frame(vec2(px, previewCenterY), vec2(1.5, 3.6), RodaTheme.color('sunken'), [.22, .14, .06]);`);
    out = swap(out, `            hsl(.12, 1, .65, a), 0.14, BLACK.withAlpha(a));`, `            RodaTheme.color('accent', a));`);

    return swap(out, `drawRect(center, vec2(totalW+3, ROWS+3), rgb(.04,.04,.06));`,
        `drawRect(center, vec2(totalW+3, ROWS+3), RodaTheme.color('bg'));`);
}
