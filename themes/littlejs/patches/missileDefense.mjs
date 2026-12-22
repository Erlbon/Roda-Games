// Missile Defense: the night sky in each look's colours, fixed hostile / split / defence colours, a double rule round the screen and a Jost HUD.
export default function (html, { swap, between }) {
    // the canvas has a fixed shape, so the rule shows wherever the window leaves room beside it
    let out = swap(html, `#wrap{width:100%;height:100%;}`, `#wrap{width:100%;height:100%;background:var(--rg-bg) !important;}
        canvas{outline:3px double var(--rg-line-hi);}`);

    // no orange fire lettering on the silver panel
    out = swap(out, `        titleFx: {fill:'fire'},\n`, ``);

    out = between(out, `function wavePalette(w)`, `function drawGround()`, `// Night colours per look; dark in all of them, so the signals are bright ones.
const RODA_NIGHT = {
    tactile: {
        skyTop:'#131A2B', sky:'#2C3B58', hill:'#1C2338', ground:'#2E3648', deep:'#171C28', edge:'#8E949C',
        enemy:'#FF7A70', mirv:'#C79BF5', player:'#7FD3E6', good:'#8FD16F', hud:'#F0F1F3', accent:'#9CC3EE',
        steelLo:'#5C6675', steel:'#8E949C', steelHi:'#D9DCE1',
    },
    deco: {
        skyTop:'#0A0E15', sky:'#1B2232', hill:'#141A27', ground:'#1B2232', deep:'#0E131B', edge:'#E8A33D',
        enemy:'#E66767', mirv:'#B084EB', player:'#5B9DF2', good:'#4BC08A', hud:'#E6E9EF', accent:'#F6C775',
        steelLo:'#313B4F', steel:'#4E5E7C', steelHi:'#9AA4B5',
    },
    phosphor: {
        skyTop:'#02040A', sky:'#0C1221', hill:'#0A1020', ground:'#0C1221', deep:'#050810', edge:'#2CE6FF',
        enemy:'#FF8A45', mirv:'#C06CFF', player:'#2CE6FF', good:'#9BFF47', hud:'#E8F4FF', accent:'#8AF3FF',
        steelLo:'#1E3A5F', steel:'#0B7B94', steelHi:'#7BA8C7',
    },
};
const night = (key, alpha = 1) => RodaTheme.hex(RODA_NIGHT[RodaTheme.get()][key], alpha);

// each wave washes its own hue over the look's night
function waveHue(w)
{
    return [.68, .88, .32, .98, .10, .52, .78, .06][(w - 1) % 8];
}

`);

    // sky, moon, hills, ground
    out = swap(out, `    const pal = wavePalette(waveIndex);

    // sky as a single vertical gradient
    const skyTop   = hsl(pal.skyTop,   .6, .03);
    const skyHoriz = hsl(pal.skyHoriz, .5, .14);`, `    const hue = waveHue(waveIndex);

    // sky as a single vertical gradient
    const skyTop   = night('skyTop');
    const skyHoriz = night('sky').lerp(hsl(hue, .5, .18), .35);`);
    out = swap(out, `drawLine(tail, ss.pos, .08, hsl(.13, .8, .9, t));
        drawTile(ss.pos, vec2(.25), icons.circle, hsl(.13, .8, .95, t));`, `drawLine(tail, ss.pos, .08, night('hud', t));
        drawTile(ss.pos, vec2(.25), icons.circle, night('hud', t));`);
    out = swap(out, `icons.glow, hsl(.13, .3, .9, .25));`, `icons.glow, hsl(.6, .3, .9, .25));`);
    out = swap(out, `icons.circle, hsl(.13, .15, .93, .95));`, `icons.circle, hsl(.6, .12, .92, .95));`);
    out = swap(out, `icons.circle, hsl(pal.mountainHue, .35, m.shade));`, `icons.circle,
                 night('hill').lerp(hsl(hue, .35, m.shade), .35));`);
    out = between(out, `    drawRect(vec2(levelSize.x/2, groundHeight + .1), vec2(levelSize.x, .2),`, `function drawCity(c)`, `    drawRect(vec2(levelSize.x/2, groundHeight + .1), vec2(levelSize.x, .2),
                      night('hill'));

    // backdrop below ground prevents sky bleed-through on shake
    drawRect(vec2(levelSize.x/2, -5), vec2(levelSize.x, 10), night('deep'));

    // ground as a vertical gradient (lighter at horizon, darker below)
    drawRectGradient(vec2(levelSize.x/2, groundY),
                                      vec2(levelSize.x, groundHeight),
                                      night('ground'), night('deep'));

    // ground stripes
    for (let i = 0; i < 6; i++)
    {
        const y = (i / 6) * groundHeight + .15;
        drawLine(vec2(0, y), vec2(levelSize.x, y), .04, night('ground', .5));
    }

    // horizon: a double rule
    drawRect(vec2(levelSize.x/2, groundHeight), vec2(levelSize.x, .1), night('edge', .8));
    drawRect(vec2(levelSize.x/2, groundHeight - .17), vec2(levelSize.x, .04), night('edge', .5));
}

`);

    // launchers
    out = between(out, `        // bunker body`, `        // sandbag dots`, `        // bunker body
        drawRect(vec2(bx, floorY + .25), vec2(1.95, .5), night('steelLo'));
        drawRect(vec2(bx, floorY + .58), vec2(1.45, .35), night('steel'));
        drawRect(vec2(bx, floorY + .75), vec2(1.45, .04), night('steelHi'));

`);
    out = swap(out, `icons.circle, hsl(.1, .25, .32));
            drawTile(vec2(bx + i * .38, floorY + .14), vec2(.22), icons.circle, hsl(.1, .35, .48));`, `icons.circle, night('steelLo'));
            drawTile(vec2(bx + i * .38, floorY + .14), vec2(.22), icons.circle, night('steel'));`);
    out = between(out, `        drawLine(pivotShifted, tip, .26,`, `        // ammo readout - dots`, `        drawLine(pivotShifted, tip, .26, night('steelLo'));
        drawLine(pivotShifted, tip, .14, night('steelHi'));
        drawTile(pivotShifted, vec2(.42), icons.circle, night('steel'));
        drawTile(pivotShifted, vec2(.28), icons.circle, night('steelHi'));
        drawTile(tip, vec2(.15), icons.circle, night('steelLo'));

`);
    out = swap(out, `emitDebris(b.pos, hsl(.5, .25, .55), 18);`, `emitDebris(b.pos, night('steel'), 18);`);
    out = swap(out, `const col = lit ? hsl(.32, .9, .55) : hsl(0, 0, .22);`, `const col = lit ? night('good') : night('deep');`);
    out = swap(out, `hsl(.32, .9, .8, .3));`, `night('hud', .3));`);

    // missiles: hostile, split / multiple warhead, defence
    out = between(out, `function drawMissiles()`, `function drawFliers()`, `function drawMissiles()
{
    const enemy = night('enemy'), mirv = night('mirv'), player = night('player');
    const calm = RodaTheme.reducedMotion();
    const faded = (c, a) => c.scale(1, a);
    const pale = (c, k) => c.lerp(WHITE, k);

    for (const m of enemyMissiles)
    {
        if (m.split || m.mirv)
        {
            drawLine(m.start, m.pos, m.w * 4.8, faded(mirv, .32));
            drawLine(m.start, m.pos, m.w * 1.7, pale(mirv, .65));

            if (m.mirv)
            {
                const pulse = calm ? 1 : .85 + .15 * sin(time * 10 + m.pulsePhase);
                drawTile(m.pos, vec2(.50 * pulse), icons.glow, hsl(0, 0, 1, .35));
                drawTile(m.pos, vec2(.32), icons.circle, mirv);
                drawTile(m.pos, vec2(.20), icons.circle, pale(mirv, .5));
                drawTile(m.pos, vec2(.10), icons.circle, hsl(0, 0, 1));
            }
            continue;
        }
        drawLine(m.start, m.pos, m.w * 2.4, faded(enemy, .2));
        drawLine(m.start, m.pos, m.w, enemy);
        if (m.smart)
        {
            const pulse = calm ? 1 : .8 + .2 * sin(time * 14 + m.pulsePhase);
            drawTile(m.pos, vec2(.55 * pulse), icons.glow, faded(enemy, .35));
            drawTile(m.pos, vec2(.32), icons.circle, enemy);
            drawTile(m.pos, vec2(.18), icons.circle, pale(enemy, .85));
            drawTile(m.pos, vec2(.08), icons.circle, hsl(.13, 1, 1));
        }
        else
        {
            drawTile(m.pos, vec2(.35), icons.glow, faded(enemy, .5));
            drawTile(m.pos, vec2(.22), icons.circle, pale(enemy, .4));
            drawTile(m.pos, vec2(.1), icons.circle, hsl(.15, 1, 1));
        }
    }

    for (const m of playerMissiles)
    {
        drawLine(m.start, m.pos, m.w * 2.6, faded(player, .18));
        drawLine(m.start, m.pos, m.w, pale(player, .2));
        drawTile(m.pos, vec2(.26), icons.glow, faded(player, .6));
        drawTile(m.pos, vec2(.14), icons.circle, pale(player, .7));
    }
}

`);
    out = swap(out, `const body   = hsl(.55, .1, .55);
            const accent = hsl(.55, .12, .40);`, `const body   = night('steelHi');
            const accent = night('steel');`);

    // explosions take the colour of whoever fired
    out = swap(out, `hsl(.55, .85, .65, .55 * phase));`, `night('player', .55 * phase));`);
    out = swap(out, `hsl(.55, 1, .95, .2 * phase));`, `night('player', .35 * phase));`);
    out = swap(out, `hsl(.07, 1, .55, .55 * phase));`, `night('enemy', .55 * phase));`);
    out = swap(out, `hsl(.06, 1, .8, .2 * phase));`, `night('enemy', .35 * phase));`);

    out = swap(out, `const c = hsl(.55, .85, .95, .85 * alpha);`, `const c = night('accent', .9 * alpha);`);

    // HUD
    return between(out, `    // Hide the live score + wave readout`, `    // gameOver menu (DOM) now owns`, `    // Hide the live score + wave readout in the cabinet demo (clean attract screen).
    const hud = night('hud'), sh = rgb(0, 0, 0, .7);
    if (!inCabinet)
    {
        drawTextScreen(\`SCORE \${score}\`, topLeft, 70, hud, 4, sh, 'left');
        drawTextScreen(\`WAVE \${waveIndex}\`, topLeft.add(vec2(0, 50)), 40, night('accent'), 3, sh, 'left');
    }

    if (!gameOver && !anyBasesAliveWithAmmo())
        drawTextScreen('NO AMMO! (protect what\\'s left)', vec2(mainCanvasSize.x/2, 30), 22, night('enemy'), 4, sh);

    if (aiMode && !inCabinet)
        drawTextScreen('AI MODE  [T]', vec2(mainCanvasSize.x/2, 58), 22, night('player'), 3, sh);

    if (tally && !gameOver)
    {
        const cx = mainCanvasSize.x/2;
        drawTextScreen('WAVE CLEARED!', vec2(cx, 70), 42, night('accent'), 6, sh);
        const ammoDone = tally.ammoTotal - tally.ammoLeft;
        const cityDone = tally.cityTotal - tally.cityLeft;
        const ammoPts = ammoDone * 5 * tally.multiplier;
        const cityPts = cityDone * 100 * tally.multiplier;
        drawTextScreen(\`AMMO  \${ammoDone}/\${tally.ammoTotal}  ×\${tally.multiplier}  =  \${ammoPts}\`,
                                      vec2(cx, 120), 26, hud, 4, sh);
        drawTextScreen(\`CITIES  \${cityDone}/\${tally.cityTotal}  ×\${tally.multiplier}  =  \${cityPts}\`,
                                      vec2(cx, 156), 26, hud, 4, sh);
    }

    if (bonusCityToast > 0 && isPlaying())
    {
        const a = min(1, bonusCityToast * 2);
        drawTextScreen('BONUS CITY!', vec2(mainCanvasSize.x/2, 210),
                                      36, night('good', a), 5, rgb(0, 0, 0, .7*a));
        bonusCityToast -= timeDelta;
    }

`);
}
