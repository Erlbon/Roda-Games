// Match 3: Deco sunburst behind a double-framed board, bevelled gems in seven hues per look, Jost score.
export default function (html, { swap, between }) {
    let out = swap(html, `const backgroundColor = hsl(0, 0, .12);`, `const backgroundColor = RodaTheme.live('bg');`);
    out = between(out, `const tileColors =`, `const tileTypeCount`, `// white, yellow, red, green, purple, blue, gray in each look
const RODA_GEMS = {
    deco:     ['#E6E9EF', '#EBC547', '#DC524C', '#3FB877', '#A06BE0', '#4F8FE8', '#77808F'],
    tactile:  ['#FFFFFF', '#E0AC18', '#B03030', '#3F8A2E', '#75479C', '#2F6AB0', '#7D848E'],
    phosphor: ['#E8F4FF', '#FFD147', '#FF3E6C', '#8CFF47', '#C06CFF', '#2C9CFF', '#66758F'],
};
const tileColors = RodaTheme.table(RODA_GEMS);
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
    out = between(out, `    // animated gradient backdrop + rotating sunburst rays`, `    // Smoothstep-eased progress`, `    drawRect(cameraPos, getCameraSize().add(vec2(2)), backgroundColor);
    drawBgSunburst();

    const boardCenter = cameraPos.subtract(cameraOffset);
    RodaTheme.frame(boardCenter, levelSize, RodaTheme.color('sunken'), [.5, .32, .12]);

`);
    out = swap(out, `            drawRect(drawPos, vec2(1.05));`, `            drawRect(drawPos, vec2(1.05), RodaTheme.color('text'));`);
    out = swap(out, `        drawRect(drawPos, vec2(.95 * drawScale), gemColor);`,
        `        RodaTheme.bevel(drawPos, vec2(.93 * drawScale), gemColor, .1);`);
    out = swap(out, `    // mask the column of tiles spawned above the top so they slide in cleanly
    drawRect(cameraPos.subtract(cameraOffset).add(vec2(0, levelSize.y)),
        levelSize, bgColorAt(1));`, `    // mask the column of tiles spawned above the top so they slide in cleanly
    drawRect(boardCenter.add(vec2(0, levelSize.y)), levelSize, backgroundColor);

    // the mask also covers the top of the frame, so draw those rules again
    const top = boardCenter.y + levelSize.y / 2;
    for (const [from, to, key] of [[0, .06, 'line'], [.06, .16, 'bg'], [.16, .25, 'lineBright']])
        drawRect(vec2(boardCenter.x, top + (from + to) / 2), vec2(levelSize.x, to - from), RodaTheme.color(key));`);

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

    // sparks glow additively only on the dark looks, where that is visible
    out = swap(out, `        .5, 0, 1
    );`, `        .5, 0, !RodaTheme.palette().isLight
    );`);
    return swap(out, `        .3, 0, 1
    );`, `        .3, 0, !RodaTheme.palette().isLight
    );`);
}
