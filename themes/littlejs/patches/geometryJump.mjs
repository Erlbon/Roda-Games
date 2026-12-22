// Geometry Jump: the course in the look's ground, palette blocks, hazard spikes and a cube that stands apart, with a Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `// Sounds
let sJump, sDie, sWin;`, `// per-level block tone; hazards are always the danger colour and the cube the accent, so no tone is
// either, or info (too close to the accent in Metal Light)
const RODA_TONES = ['purple', 'good', 'muted', 'purple', 'good'];
const rodaTone = () => RodaTheme.color(RODA_TONES[levelIndex]);
const rodaCube = (alpha = 1) => RodaTheme.color('accent', alpha);

// Sounds
let sJump, sDie, sWin;`);

    // the level hue tables give way to the palette tones
    out = between(out, `// per-level visual theme (hue values 0..1)`, `const LEVEL_NAMES =`, ``);
    out = swap(out, `let pal = LEVEL_PALETTES[0];
`, ``);
    out = swap(out, `    pal = LEVEL_PALETTES[levelIndex % LEVEL_PALETTES.length];
`, ``);

    // particles
    out = swap(out, `partBurst(player.pos, 14, .3, .75, .22, .073, .4, .90, .90, .2);
    partBurst(player.pos, 14, .4, .35, .085, .048, 0, .95, .95, 0);`, `partBurst(player.pos, 14, .3, .75, .22, .073, .4, rodaCube(), rodaCube(), .2);
    partBurst(player.pos, 14, .4, .35, .085, .048, 0, RodaTheme.color('danger'), rodaCube(), 0);`);
    out = swap(out, `partBurst(player.pos, 30, .4, .92, .16, .038, .5, 0, 1, .3);`,
        `partBurst(player.pos, 30, .4, .92, .16, .038, .5, RodaTheme.color('accent'), RodaTheme.color('good'), .3);`);
    out = swap(out, `function partBurst(pos, count, speed, life, sizeStart, sizeEnd, spin, hueA, hueB, emitR)
{
    const cA = hsl(hueA, .80, .65), cB = hsl(hueB, .80, .65);
`, `function partBurst(pos, count, speed, life, sizeStart, sizeEnd, spin, cA, cB, emitR)
{
`);
    out = swap(out, `false, true              // collideLevel, additive (neon glow)`,
        `false, !RodaTheme.palette().isLight  // collideLevel, additive (neon glow, lost on silver)`);
    out = swap(out, `function spawnDust(pos, count, spread, hue=.62)
{
    partBurst(pos, count, spread*.65, .28, .115, .074, 0, hue, hue, .15);`, `function spawnDust(pos, count, spread)
{
    const c = RodaTheme.color('muted');
    partBurst(pos, count, spread*.65, .28, .115, .074, 0, c, c, .15);`);
    out = swap(out, `FLOOR_Y + .05), 6, .22, .62);`, `FLOOR_Y + .05), 6, .22);`);
    out = swap(out, `PLAYER_SIZE.y/2 + .05), 7, .26, .62);`, `PLAYER_SIZE.y/2 + .05), 7, .26);`);

    // spikes and blocks
    out = between(out, `    // soft outer glow so the spike lifts`, `function drawBackground()`, `    const haz = RodaTheme.color('danger');
    // soft outer glow so the spike lifts off the background
    drawTriIcon(cx, s.y, s.w + .4, s.h + .3, haz.scale(1, .24));
    // rim (slightly larger than the body — replaces the old outline)
    drawTriIcon(cx, s.y, s.w + .16, s.h + .12, RodaTheme.color('text'));
    // body
    drawTriIcon(cx, s.y, s.w, s.h, haz);
    // highlight edge (apex down the center to the base)
    drawLine(vec2(cx, s.y + s.h), vec2(cx, s.y), .06, hsl(0,0,1,.4));
}

function drawBlock(b)
{
    const isCeil = b.style === 1;
    const tone = isCeil ? RodaTheme.color('danger') : rodaTone();

    // soft outer glow so the block lifts off the background
    drawRect(b.pos, b.size.add(vec2(.5)), tone.scale(1, .18));

    // double-line rim, body and inner panel
    drawRect(b.pos, b.size.add(vec2(.16)), RodaTheme.color('text'));
    drawRect(b.pos, b.size, tone);
    drawRect(b.pos, b.size.subtract(vec2(.2)), RodaTheme.color('panel', .7));
    drawRect(b.pos, b.size.subtract(vec2(.3)), tone.lerp(RodaTheme.color('bg'), isCeil ? .35 : .15));

    // extra-bright edge facing the player (top for normal, bottom for ceiling)
    const edgeY = isCeil ? b.pos.y - b.size.y/2 : b.pos.y + b.size.y/2;
    drawLine(vec2(b.pos.x - b.size.x/2, edgeY), vec2(b.pos.x + b.size.x/2, edgeY), .09, RodaTheme.color('text'));
}

`);

    // sky, grid, floor
    out = between(out, `    // clean dark sky: slow beat pulse`, `    // slight grid, sky only`, `    // the look's ground, breathing slightly toward the level's tone
    const pulse = .05 + (RodaTheme.reducedMotion() ? 0 : .025 * sin(time * 2.4));
    drawRect(cameraPos, camSize.scale(1.05), RodaTheme.color('bg').lerp(rodaTone(), pulse));

`);
    out = swap(out, `const gridColor = hsl(0, 0, 1, .06);`, `const gridColor = RodaTheme.color('line', .45);`);
    out = swap(out, `vec2(w, depth), hsl(pal.block, .45, .2));`, `vec2(w, depth), RodaTheme.color('sunken'));`);
    out = swap(out, `drawLine(vec2(gx, 0), vec2(gx, -4), .04, hsl(pal.block, .5, .35, .12));`,
        `drawLine(vec2(gx, 0), vec2(gx, -4), .04, RodaTheme.color('lineBright', .35));`);
    out = between(out, `    // glowing top edge`, `function drawPlayer()`, `    // double-line top edge
    drawRect(vec2(centerX, 0), vec2(w, .1), RodaTheme.color('lineBright'));
    drawRect(vec2(centerX, -.19), vec2(w, .05), rodaTone());
}

`);

    // cube and trail
    out = swap(out, `hsl(.90, .85, .6, .12), player.angle);`, `rodaCube(.12), player.angle);`);
    out = swap(out, `hsl(.90, .85, .6, .16), player.angle);`, `rodaCube(.16), player.angle);`);
    out = swap(out, `hsl(.90, .80, .60), player.angle);`, `rodaCube(), player.angle);`);
    out = swap(out, `hsl(.90, .72, .38), player.angle);`, `rodaCube().lerp(RodaTheme.color('bg'), .25), player.angle);`);
    out = swap(out, `hsl(0,0,1,.9), player.angle);`, `RodaTheme.color('panel'), player.angle);`);
    out = swap(out, `hsl(.90, .85, .62, .35 * n.t));`, `rodaCube(.35 * n.t));`);

    // finish portal
    out = swap(out, `hsl(.33, .9, .55, .1 + .04*pulse));`, `RodaTheme.color('good', .1 + .04*pulse));`);
    out = swap(out, `hsl(.33, 1, .65, .82 + .12*pulse));`, `RodaTheme.color('good', .82 + .12*pulse));`);
    out = swap(out, `const pulse = .5 + .5*sin(time*4);`, `const pulse = RodaTheme.reducedMotion() ? .5 : .5 + .5*sin(time*4);`);

    // HUD
    out = between(out, `    drawRect(vec2(cx, by), vec2(barW + 10, barH + 10)`, `///////////////////////////////////////////////////////////////////////////////
// Startup`, `    drawRect(vec2(cx, by), vec2(barW + 10, barH + 10), RodaTheme.color('lineBright'), 0, false, true);
    drawRect(vec2(cx, by), vec2(barW + 6, barH + 6), RodaTheme.color('panel'), 0, false, true);
    drawRect(vec2(cx, by), vec2(barW + 2, barH + 2), RodaTheme.color('line'), 0, false, true);
    drawRect(vec2(cx, by), vec2(barW, barH), RodaTheme.color('sunken'), 0, false, true);
    if (progress > 0)
        drawRect(vec2(left + barW*progress/2, by), vec2(barW*progress, barH), RodaTheme.color('good', .45), 0, false, true);
    // bright leading edge
    if (progress > 0 && progress < 1)
        drawRect(vec2(left + barW*progress, by), vec2(4, barH), RodaTheme.color('text'), 0, false, true);
    RodaTheme.hud(\`\${pct}%\`, vec2(cx, by + 1), 18, RodaTheme.color('text'));

    // level readout (left of the bar)
    RodaTheme.hud(\`LEVEL \${levelIndex+1}/\${TOTAL_LEVELS}\`, vec2(left - 70, by + 1), 22, RodaTheme.color('accent'));

    if (state === 'dead')
    {
        RodaTheme.hud('CRASH!', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 - 60), 110, RodaTheme.color('danger'));
        RodaTheme.hud('Click to try again', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 + 30), 44, RodaTheme.color('text'));
    }
    else if (state === 'win')
    {
        const title  = campaignComplete ? 'CAMPAIGN COMPLETE!' : 'LEVEL CLEAR!';
        const prompt = campaignComplete ? 'Click to return to title' : 'Click for next level';
        RodaTheme.hud(title, vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 - 60), campaignComplete ? 84 : 110, RodaTheme.color('good'));
        RodaTheme.hud(prompt, vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 + 30), 44, RodaTheme.color('text'));
    }
}

`);

    // menu and toast marks in the deco lozenge instead of emoji
    for (const [from, to] of [['🚀', '◆'], ['🔒', '◇'], ['🔓', '◆'], ['🔄', '↻'], ['⚠️', '!']])
        out = out.replaceAll(`'${from}'`, `'${to}'`);
    return out;
}
