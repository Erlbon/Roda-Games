// Complements: double-framed board in the look's colours, gem hues per look, rims so black and white gems
// stay visible on any board.
export default function (html, { swap, between }) {
    let out = between(html, `const COLORS = [`, `const COMPLEMENT =`, `// red, orange, yellow, green, blue, purple, black, white, clear (drawn as glow/outline) in each look
const RODA_GEMS = {
    deco:     ['#E0463F', '#F08A24', '#F5D53D', '#2FB866', '#3A72E8', '#A356DC', '#000000', '#F4F6FA', '#F4F6FA'],
    tactile:  ['#BC2A2A', '#E8740E', '#EFC50F', '#2C8A32', '#2450B4', '#7C34AC', '#12161D', '#FFFFFF', '#FFFFFF'],
    phosphor: ['#FF2D50', '#FF8A14', '#FFE52E', '#2EFF66', '#3560FF', '#C23DFF', '#000000', '#FFFFFF', '#FFFFFF'],
};
const COLORS = RodaTheme.table(RODA_GEMS);
`);
    out = swap(out, `        0.15, 0.4, false, true`, `        0.15, 0.4, false, !RodaTheme.palette().isLight`);

    out = swap(out, `        // Clear gem: draw black outline circle
        drawTile(pos, diam.scale(1.03), icons.ring, new Color(0, 0, 0, 1));`,
        `        // Clear gem: hollow outline circle
        drawTile(pos, diam.scale(1.03), icons.ring, RodaTheme.color('text'));`);
    out = swap(out, `        // Normal filled gem
        drawTile(pos, diam.scale(1.03), icons.circle, gemColor);`, `        // Normal filled gem with a rim; black has no darker shade, so its rim is light
        const rim = p.colorType === C_BLACK ? RodaTheme.color('muted') : RodaTheme.shade(baseColor, .6);
        drawTile(pos, diam.scale(1.03), icons.circle, rim);
        drawTile(pos, diam.scale(.89), icons.circle, gemColor);`);
    out = swap(out, `const ringColor = (p.colorType === C_BLACK) ? COLORS[C_WHITE] : new Color(0, 0, 0, 1);`,
        `const ringColor = p.colorType === C_BLACK ? COLORS[C_WHITE] :
            p.colorType === C_CLEAR ? RodaTheme.color('text') : COLORS[C_BLACK];`);

    out = swap(out, `    if (cp.colorType === C_CLEAR) {
        dotColor = new Color(0, 0, 0, 0.8);
    } else {`, `    if (cp.colorType === C_CLEAR) {
        dotColor = RodaTheme.color('text');
    } else {`);
    // a rim under each filled dot, so white, black and yellow ones show on any board
    out = swap(out, `            drawTile(pos, dotSize, dotIcon, c);`,
        `            if (cp.colorType !== C_CLEAR) drawTile(pos, dotSize.scale(1.35), dotIcon, RodaTheme.color('muted', c.a));
            drawTile(pos, dotSize, dotIcon, c);`);

    out = between(out, `    // Bar tints from dim gray toward bright red`, `    drawRect(vec2(0, dl), vec2(2 * BOARD_HALF, 0.025), barColor);`,
        `    // Bar tints from the rule colour toward red as deathTime rises
    const barColor = RodaTheme.color('lineBright').lerp(RodaTheme.color('danger'), deathPct);

`);
    out = swap(out, `        drawTile(arrowPos, vec2(2 * settings.maxRadius), icons.arrow, arrowColor, PI - board.rotation);`,
        `        drawTile(arrowPos, vec2(2.3 * settings.maxRadius), icons.arrow, RodaTheme.color('muted'), PI - board.rotation);
        drawTile(arrowPos, vec2(2 * settings.maxRadius), icons.arrow, arrowColor, PI - board.rotation);`);

    return between(out, `    // Backdrop
    drawRect(vec2(0, 0)`, `    // Trajectory (drawn behind everything)`, `    RodaTheme.frame(vec2(0, 0), vec2(2 * BOARD_HALF), RodaTheme.color('sunken'), [.1, .064, .026]);

`);
}
