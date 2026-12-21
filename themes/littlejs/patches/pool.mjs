// Pool: double-ruled table in the look's rail and felt tones, steel or brass cue, Jost ball numbers and HUD.
// Ball colours are the standard set in every look.
export default function (html, { swap, between }) {
    let out = between(html, `function drawTable()`, `    // diamond markers along the rails`, `// The palette has no felt.
const rodaShadow = () => rgb(0, 0, 0, SHADOW_ALPHA * (RodaTheme.palette().isLight ? .55 : 1));
let poolRailTile = null, poolFeltTile = null;

function drawTable()
{
    const outer = TABLE_SIZE.add(vec2(RAIL_THICK*2));
    // Soft cast shadow under wooden billiard cabinet
    drawRect(vec2(0.12, -0.22), outer.add(vec2(0.35)), rgb(0, 0, 0, 0.36));
    // Real East-Delta walnut rail frame & double-rule brass/steel trim
    if (poolRailTile)
        drawTile(vec2(), outer, poolRailTile);
    else
        drawRect(vec2(), outer, RodaTheme.color('raisedBot'));
    // Cushion edge + real woven baize felt table surface
    const feltCol = RodaTheme.color('felt');
    drawRect(vec2(), TABLE_SIZE.add(vec2(.62)), RodaTheme.color('lineBright', .85));
    drawRect(vec2(), TABLE_SIZE.add(vec2(.44)), RodaTheme.shade(feltCol, .52));
    if (poolFeltTile)
        drawTile(vec2(), TABLE_SIZE, poolFeltTile);
    else
        drawRect(vec2(), TABLE_SIZE, feltCol);

`);
    out = swap(out, `drawLine(vec2(headX, -TABLE_SIZE.y/2), vec2(headX, TABLE_SIZE.y/2), .1, rgb(1,1,1,.10));
    drawTile(vec2(TABLE_SIZE.x/4, 0), vec2(.2), ballTiles[0], rgb(1,1,1,.25));
    drawTile(vec2(headX, 0),          vec2(.2), ballTiles[0], rgb(1,1,1,.25));`,
        `drawLine(vec2(headX, -TABLE_SIZE.y/2), vec2(headX, TABLE_SIZE.y/2), .1, RodaTheme.color('text', .15));
    drawTile(vec2(TABLE_SIZE.x/4, 0), vec2(.2), ballTiles[0], RodaTheme.color('text', .35));
    drawTile(vec2(headX, 0),          vec2(.2), ballTiles[0], RodaTheme.color('text', .35));`);
    out = swap(out, `], rgb(.95,.92,.85));`, `], RodaTheme.color('accent'));`);
    out = swap(out, `drawCircleGradient(pos, POCKET_DIAM*2, rgb(0,0,0,.65), rgb(0,0,0,0));`,
        `drawCircleGradient(pos, POCKET_DIAM*2, rgb(0,0,0, RodaTheme.palette().isLight ? .28 : .65), rgb(0,0,0,0));`);
    out = swap(out, `drawTile(pos, vec2(POCKET_DIAM*1.10), ballTiles[0], rgb(0,0,0,1));
    drawTile(pos, vec2(POCKET_DIAM*0.90), ballTiles[0], rgb(.08,.04,.02,1));`,
        `const light = RodaTheme.palette().isLight;
    drawTile(pos, vec2(POCKET_DIAM*1.10), ballTiles[0], RodaTheme.color('lineBright'));
    drawTile(pos, vec2(POCKET_DIAM*0.98), ballTiles[0], RodaTheme.color(light ? 'raisedTop' : 'sunken'));
    drawTile(pos, vec2(POCKET_DIAM*0.90), ballTiles[0], light ? RodaTheme.color('text') : BLACK);`);

    out = swap(out, `tapPoly(tip, butt, dir, CUE_TIP_HW, CUE_BUTT_HW, rgb(0, 0, 0, SHADOW_ALPHA));`,
        `tapPoly(tip, butt, dir, CUE_TIP_HW, CUE_BUTT_HW, rodaShadow());`);
    out = swap(out, `    // tapered shaft (light wood)
    tapPoly(tip, butt, dir, CUE_TIP_HW, CUE_BUTT_HW, rgb(.86,.72,.42));`, `    // tapered shaft: steel in Metal Light, brass or light in the dark looks
    const light = RodaTheme.palette().isLight;
    tapPoly(tip, butt, dir, CUE_TIP_HW, CUE_BUTT_HW, RodaTheme.color(light ? 'accent' : 'accentHi'));`);
    out = swap(out, `tapPoly(wrapA, wrapB, dir, wrapHW0, wrapHW1, rgb(.18, .08, .04));`,
        `tapPoly(wrapA, wrapB, dir, wrapHW0, wrapHW1, RodaTheme.color(light ? 'text' : 'accentLo'));`);
    out = swap(out, `drawLine(tip, ferB, CUE_TIP_HW * 2 + .02, rgb(.95,.95,.90));
    drawTile(tip, vec2(CUE_TIP_HW * 2), ballTiles[0], rgb(.30,.18,.55));`,
        `drawLine(tip, ferB, CUE_TIP_HW * 2 + .02, RodaTheme.color(light ? 'panel' : 'text'));
    drawTile(tip, vec2(CUE_TIP_HW * 2), ballTiles[0], RodaTheme.color('purple'));`);
    out = swap(out, `drawTile(pos.add(vec2(.10,-.12)), vec2(BALL_DIAM*1.02), ballTiles[0], rgb(0,0,0, SHADOW_ALPHA));`,
        `drawTile(pos.add(vec2(.10,-.12)), vec2(BALL_DIAM*1.02), ballTiles[0], rodaShadow());`);
    out = swap(out, `// Black backplate drawn just behind the ball tile so a thin dark ring shows
// past the ball's pixel edge`, `// Backplate drawn just behind the ball tile so a thin ring shows
// past the ball's pixel edge`);
    out = swap(out, `drawTile(pos, vec2(BALL_DIAM + OUTLINE_WIDTH*2), ballTiles[0], BLACK);`,
        `// a light ring in phosphor, where the 8 ball would sink into the near-black felt
    drawTile(pos, vec2(BALL_DIAM + OUTLINE_WIDTH*2), ballTiles[0],
        RodaTheme.get() === 'phosphor' ? RodaTheme.color('lineBright') : BLACK);`);
    out = swap(out, `ctx.font = \`bold \${round(r * .7)}px sans-serif\`;`, `ctx.font = \`bold \${round(r * .7)}px \${RodaTheme.font}\`;`);
    out = swap(out, `const tint = valid ? WHITE : rgb(1, .35, .35);`, `const tint = valid ? WHITE : RodaTheme.color('danger');`);

    out = swap(out, `    initDrawToTexture();
    for (let n = 0; n <= 15; n++)
    {
        const desc = n === 0 ? 'cue ball (white)'
            : isStriped(n) ? \`striped pool ball \${n}\` : \`solid pool ball \${n}\`;
        ballTiles[n] = drawToTexture(n, ctx => paintBallTile(ctx, n), desc);
    }

    // canvas fit
    canvasClearColor = rgb(.05,.07,.05);
`, `    initDrawToTexture(8);
    const paintBalls = () =>
    {
        for (let n = 0; n <= 15; n++)
        {
            const desc = n === 0 ? 'cue ball (white)'
                : isStriped(n) ? \`striped pool ball \${n}\` : \`solid pool ball \${n}\`;
            ballTiles[n] = drawToTexture(n, ctx => paintBallTile(ctx, n), desc);
        }
        const th = RodaTheme.get();
        const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
        const feltHex = th === 'deco' ? '#1A4B3C' : th === 'tactile' ? '#2E6352' : '#0E2A26';
        poolRailTile = drawToTexture(16, ctx => {
            RodaMaterials.paintWoodVeneer(ctx, 0, 0, DRAW_SIZE, DRAW_SIZE, Object.assign({}, wood.frame, {
                seed: 173, bevel: false, sheen: 0.24,
            }));
            RodaMaterials.strokeDecoRule(ctx, 10, 10, DRAW_SIZE - 20, DRAW_SIZE - 20, wood.trim, 2.5, 6, 1.2);
        }, 'pool walnut rail');
        poolFeltTile = drawToTexture(17, ctx => {
            RodaMaterials.paintFelt(ctx, 0, 0, DRAW_SIZE, DRAW_SIZE, {
                base: feltHex, seed: 83, variance: 10, spotlight: true,
            });
        }, 'pool baize felt');
    };
    paintBalls();
    RodaTheme.onChange(paintBalls);
    RodaMaterials.loadWoodPhotos(paintBalls);
    document.fonts.load('700 200px Jost').then(paintBalls);

    canvasClearColor = RodaTheme.live('bg');
`);

    out = swap(out, `drawLine(a, b, .08, rgb(1,1,1, .25 + power * .35));`, `drawLine(a, b, .08, RodaTheme.color('text', .35 + power * .35));`);
    out = swap(out, `rgb(1, .95, .6, .8));`, `RodaTheme.color('accent', .9));`);
    out = swap(out, `drawLine(tip, cueBall.pos.add(dir.scale(80)), .05, rgb(1, 0, 0, .5));`,
        `drawLine(tip, cueBall.pos.add(dir.scale(80)), .05, RodaTheme.color('danger', .6));`);
    out = swap(out, `// red sight line`, `// danger-coloured sight line`);
    out = swap(out, `drawTextScreen(\`POWER \${(power*100|0)}%\`,
            vec2(mainCanvasSize.x/2, mainCanvasSize.y - 36),
            32, WHITE, 4, rgb(0,0,0,.7));`, `RodaTheme.hud(\`POWER \${(power*100|0)}%\`,
            vec2(mainCanvasSize.x/2, mainCanvasSize.y - 36),
            32, RodaTheme.color('text'));`);
    out = swap(out, `drawTextScreen('5× SPEED', vec2(mainCanvasSize.x - 130, mainCanvasSize.y - 40),
            32, rgb(1, .9, .4), 4, rgb(0,0,0,.7));`, `RodaTheme.hud('5× SPEED', vec2(mainCanvasSize.x - 130, mainCanvasSize.y - 40),
            32, RodaTheme.color('accent'));`);
    out = swap(out, `drawTextScreen('PLACE CUE BALL',
                vec2(mainCanvasSize.x/2, 140),
                32, rgb(.6,.95,1), 5, rgb(0,0,0,.8));`, `RodaTheme.banner('PLACE CUE BALL',
                vec2(mainCanvasSize.x/2, 140), 32, RodaTheme.color('accent'));`);
    out = swap(out, `drawTextScreen('SCRATCH — WAIT FOR BALLS TO STOP',
                vec2(mainCanvasSize.x/2, 140),
                32, rgb(1,.55,.3), 5, rgb(0,0,0,.8));`, `RodaTheme.banner('SCRATCH — WAIT FOR BALLS TO STOP',
                vec2(mainCanvasSize.x/2, 140), 32, RodaTheme.color('danger'));`);
    out = swap(out, `    setMenuTheme({accent:'#11cc99', font:'Georgia, serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'shine', color:'#1c9'},
`, '');
    return between(out, `    // HUD
    drawTextScreen(\`SHOTS  \${shots}\`,`, `///////////////////////////////////////////////////////////////////////////////
engineInit(`, `    // HUD
    RodaTheme.hud(\`SHOTS  \${shots}\`,
        vec2(mainCanvasSize.x/4, 46),
        32, RodaTheme.color('text'));
    if (bestShots)
        RodaTheme.hud(\`BEST  \${bestShots}\`,
            vec2(mainCanvasSize.x/2, 46),
            32, RodaTheme.color('accent'));
    RodaTheme.hud(\`BALLS  \${balls.length}\`,
        vec2(mainCanvasSize.x*3/4, 46),
        32, RodaTheme.color('text'));

    if (scratchedThisShot && allStopped())
        RodaTheme.hud('SCRATCH!',
            vec2(mainCanvasSize.x/2, 80),
            42, RodaTheme.color('danger'));

    if (won)
    {
        RodaTheme.hud('CLEARED THE TABLE!',
            vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 - 50),
            72, RodaTheme.color('text'));
        if (newBestThisRound)
            RodaTheme.hud('NEW BEST!',
                vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 + 10),
                44, RodaTheme.color('accent'));
        RodaTheme.hud(\`\${shots} shots — press R to restart\`,
            vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 + 60),
            28, RodaTheme.color('text'));
    }
}

`);
}
