// Dr. Pill: Deco bottle, three pill hues per look, ghost that reads on light and dark, Jost lettering.
export default function (html, { swap, between }) {
    let out = between(html, `const COLOR_LIST = [`, `// timing (all dt-based)`, `// red, blue, yellow in each look
const RODA_PILLS = {
    deco:     ['#DC5650', '#4F8FE8', '#EBC547'],
    tactile:  ['#A93232', '#2F5F9E', '#D3A016'],
    phosphor: ['#FF3E6C', '#2C9CFF', '#FFD147'],
};
const COLOR_LIST = RodaTheme.table(RODA_PILLS);

`);
    out = swap(out, `        false, true              // collideLevel, additive (glow)`,
        `        false, !RodaTheme.palette().isLight   // collideLevel, additive (glow)`);

    out = between(out, `    // background
    drawRect(vec2(0,0), vec2(40, 26)`, `    // grid lines`, `    drawRect(vec2(0,0), vec2(40, 26), RodaTheme.color('bg'));

    // bottle frame and stepped neck
    RodaTheme.frame(vec2(0,0), vec2(GRID_W + 0.7, GRID_H + 0.7), RodaTheme.color('sunken'), [1.2, .8, .3]);
    drawRect(vec2(0, GRID_H/2 + 1.05), vec2(3, .3), RodaTheme.color('lineBright'));
    drawRect(vec2(0, GRID_H/2 + 1.3), vec2(2, .2), RodaTheme.color('accent'));

`);
    out = swap(out, `        drawLine(pA, pB, 0.03, rgb(1,1,1,0.05));
    }
    for`, `        drawLine(pA, pB, 0.03, RodaTheme.color('line', .4));
    }
    for`);
    out = swap(out, `        drawLine(pA, pB, 0.03, rgb(1,1,1,0.05));
    }

    // ghost`, `        drawLine(pA, pB, 0.03, RodaTheme.color('line', .4));
    }

    // ghost`);
    out = swap(out, `const flashOn = clearAnim && (floor((CLEAR_FLASH_TIME - clearAnim.flashTimer)*22)%2 === 0);`,
        `const flashOn = clearAnim && (RodaTheme.reducedMotion() || floor((CLEAR_FLASH_TIME - clearAnim.flashTimer)*22)%2 === 0);`);

    out = between(out, `    drawText('NEXT', vec2(uiX, uiY+1.6)`, `    if (nextPill)`, `    drawText('NEXT', vec2(uiX, uiY+1.6), 1.0, RodaTheme.color('muted'));
`);
    out = between(out, `    drawText('VIRUSES'`, `function drawGhost()`, `    drawText('VIRUSES', vec2(uiX, vY+1.2), 0.9, RodaTheme.color('muted'));
    drawText(String(max(0, virusCount)), vec2(uiX, vY-.1), 1.8, RodaTheme.color('danger'));

    // score
    const sY = vY - 3.0;
    drawText('SCORE', vec2(uiX, sY+1.0), 0.9, RodaTheme.color('muted'));
    drawText(String(score), vec2(uiX, sY-.2), 1.2, RodaTheme.color('accent'));

    // level
    const lY = sY - 2.4;
    drawText(\`LEVEL \${level}\`, vec2(uiX, lY), 0.8, RodaTheme.color('text'));
}

`);
    out = swap(out, `const ghostOpts = {brightness: 0.35};`, `const ghostOpts = {ghost: true};`);

    out = between(out, `    drawTextScreen('DR. PILL'`, `    const info =`, `    RodaTheme.hud('DR. PILL', vec2(centerX, top), 42);

`);
    out = between(out, `    drawTextScreen(info,`, `///////////////////////////////////////////////////////////////////////////////////
// Pill / virus rendering`, `    RodaTheme.hud(info, vec2(centerX, mainCanvasSize.y - 30), 16, RodaTheme.color('muted'));

    if (state === 'win')
    {
        RodaTheme.hud('STAGE CLEAR!', vec2(centerX, mainCanvasSize.y/2 - 30), 64, RodaTheme.color('good'));
        RodaTheme.hud('Press R for next level', vec2(centerX, mainCanvasSize.y/2 + 30), 22, RodaTheme.color('text'));
    }
}

`);

    out = between(out, `function drawCellShape(cell, worldPos, opts={})`, `    // convert grid linkDir to world axis (flip y)`, `function drawCellShape(cell, worldPos, opts={})
{
    const base = COLOR_LIST[cell.c|0];
    // the ghost fades into the bottle colour, so it stays pale on a light board and dim on a dark one
    const tone = c => opts.ghost ? c.lerp(RodaTheme.color('sunken'), .65) : c;
    const fillColor = tone(opts.flash ? RodaTheme.color('text') : base);
    const rimColor = tone(RodaTheme.shade(base, RodaTheme.palette().isLight ? .65 : .55));

    if (cell.kind === 'virus')
    {
        const bob = RodaTheme.reducedMotion() ? 0 : sin(time*3 + worldPos.x*0.7 + worldPos.y*0.5) * 0.04;
        const wp = worldPos.add(vec2(0, bob));
        const eye = RodaTheme.color('#FFFFFF'), ink = RodaTheme.color('#12171F');
        drawTile(wp, vec2(1.02), icons.circle, rimColor);
        drawTile(wp, vec2(0.82), icons.circle, fillColor);
        // eyes
        drawTile(wp.add(vec2(-0.18, 0.08)), vec2(0.22), icons.circle, eye);
        drawTile(wp.add(vec2( 0.18, 0.08)), vec2(0.22), icons.circle, eye);
        const pupilShift = RodaTheme.reducedMotion() ? vec2() : vec2(sin(time*1.7)*.04, cos(time*1.3)*.03);
        drawTile(wp.add(vec2(-0.18, 0.08)).add(pupilShift), vec2(0.11), icons.circle, ink);
        drawTile(wp.add(vec2( 0.18, 0.08)).add(pupilShift), vec2(0.11), icons.circle, ink);
        // mouth
        drawRect(wp.add(vec2(0,-.22)), vec2(.35,.08), ink);
        return;
    }

    // PILL HALF
    const thickness = 0.78;
    const r = thickness * 0.5;
    const edge = 0.50;
    const edge2 = 0.54;
    const r2 = r + 0.06;
    const t2 = thickness + 0.12;
    const shine = opts.ghost ? 0 : 1;
    const hi = rgb(1, 1, 1, .3 * shine);
    const sh = rimColor.withAlpha(.35);

`);
    out = swap(out, `drawFullCapsule(worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawFullCapsule(worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `drawHalf(true, sign(wdir.x), worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawHalf(true, sign(wdir.x), worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `drawHalf(false, sign(wdir.y), worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawHalf(false, sign(wdir.y), worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `vec2(r*0.55), icons.circle, rgb(b, b, b, 0.4));`, `vec2(r*0.55), icons.circle, rgb(1, 1, 1, .45 * b));`);
    out = swap(out, `drawTile(p.add(vec2(cc - 0.06, t*0.22)), vec2(r*0.50), icons.circle, rgb(b, b, b, 0.35));`,
        `drawTile(p.add(vec2(cc - 0.06, t*0.22)), vec2(r*0.50), icons.circle, rgb(1, 1, 1, .4 * b));`);
    out = swap(out, `drawTile(p.add(vec2(-t*0.22, cc + 0.06)), vec2(r*0.50), icons.circle, rgb(b, b, b, 0.35));`,
        `drawTile(p.add(vec2(-t*0.22, cc + 0.06)), vec2(r*0.50), icons.circle, rgb(1, 1, 1, .4 * b));`);
    return out;
}
