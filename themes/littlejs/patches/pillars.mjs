// Pillars: Deco shaft and side panel, bevelled jewels in six hues per look, Jost lettering in the look's colours.
export default function (html, { swap, between }) {
    let out = between(html, `const JEWEL_COLORS = [`, `const JEWEL_SYMBOLS`, `// red, green, blue, yellow, purple, orange in each look
const RODA_JEWELS = {
    deco:     ['#D9534F', '#43B581', '#5592E8', '#EBCB4A', '#A070E0', '#E57F2E'],
    tactile:  ['#A52F2F', '#3F7D2E', '#2F5F9E', '#C79A12', '#6A4C86', '#C4601A'],
    phosphor: ['#FF3E6C', '#9BFF47', '#2CB8FF', '#FFE147', '#C06CFF', '#FF8A2A'],
};
const JEWEL_COLORS = RodaTheme.table(RODA_JEWELS);
`);
    out = swap(out, `drawRect(p.pos, vec2(p.size * 2.4), rgb(1,1,1).withAlpha(c.a * .18));`,
        `drawRect(p.pos, vec2(p.size * 2.4), RodaTheme.color('accentHi', c.a * .3));`);

    out = between(out, `// Clean Tetris-style 3D beveled block`, `function drawJewel(pos, colorIndex`, `// Bevelled jewel with its shape symbol; the ghost (alpha below 1) is only an outline in the jewel's colour.
function drawJewel3D(pos, size, color, alpha=1, symbol, symbolYFrac=0)
{
    const ghost = alpha < 1;
    if (ghost)
    {
        drawRect(pos, vec2(size), color);
        drawRect(pos, vec2(size - .1), RodaTheme.color('sunken'));
    }
    else
        RodaTheme.bevel(pos, vec2(size), color, size * .12);

    const ink = RodaTheme.palette().isLight ? '#FFFFFF' : 'bg';
    drawText(symbol, pos.add(vec2(0, symbolYFrac * size)), size * .70,
        ghost ? color : RodaTheme.color(ink));
}

`);

    out = between(out, `    drawRect(boardCenter, vec2(COLS+0.5, ROWS+0.5)`, `    // landed jewels`, `    RodaTheme.frame(boardCenter, vec2(COLS, ROWS));

    // subtle grid lines
    const gridColor = RodaTheme.color('line', .4);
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

    // SCORE
    drawText('SCORE', vec2(px, panelTop - 2.2), 0.42, label);
    drawText(''+score, vec2(px, panelTop - 3.0), 0.75, value);

    // LEVEL
    drawText('LEVEL', vec2(px, panelTop - 4.3), 0.42, label);
    drawText(''+level, vec2(px, panelTop - 5.1), 0.75, value);

    // NEXT — boxed preview
    drawText('NEXT', vec2(px, panelTop - 6.4), 0.42, label);
`);
    out = swap(out, `drawRect(vec2(px, previewCenterY), vec2(1.5, 3.6), rgb(.05,.05,.07));`,
        `RodaTheme.frame(vec2(px, previewCenterY), vec2(1.5, 3.6), RodaTheme.color('sunken'), [.22, .14, .06]);`);
    out = swap(out, `            hsl(.12, 1, .65, a), 0.14, BLACK.withAlpha(a));`, `            RodaTheme.color('accent', a));`);

    return swap(out, `drawRect(center, vec2(totalW+3, ROWS+3), rgb(.04,.04,.06));`,
        `drawRect(center, vec2(totalW+3, ROWS+3), RodaTheme.color('bg'));`);
}
