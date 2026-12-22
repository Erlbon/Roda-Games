// Mini golf: green in the look's tones inside a double-ruled board, silver, brass or vector obstacles in place of wood
// and stone, a hazard bumper in the danger colour, Jost lettering. The sand border gives way to the plain surround.
export default function (html, { swap, between }) {
    let out = swap(html, `// stable decorative spots for the sand border (generated once at init)
let sandSpots = [];
`, ``);
    out = swap(out, `let previewMode = false;   // true while drawing the menu's hole thumbnails
`, ``);
    out = swap(out, `// before the next so its draws use its own matrix. No clipping needed: previewMode
// makes drawCourseGrass skip the oversized sand backdrop, so a thumbnail stays
// within its cell (the wood frame is barely larger than the course).`, `// before the next so its draws use its own matrix. No clipping needed: the board
// is barely larger than the course.`);
    out = swap(out, `    previewMode = true;
    drawCourseGrass();`, `    drawCourseGrass();`);
    out = swap(out, `    drawHoleAndFlag(holeSpec.hole);
    previewMode = false;
`, `    drawHoleAndFlag(holeSpec.hole);
`);
    out = swap(out, `represented visually by the wood frame drawn in`, `represented visually by the board drawn in`);
    out = between(out, `function drawCourseGrass()`, `    // bold alternating mower stripes`, `// The palette has no grass, rail or boulder tones.
const RODA_GOLF = {
    deco:     { grass: ['#1D3F33', '#24493B'], plank: ['#A96E1B', '#F6C775', '#5E3D0F', '#12171F'], pillar: ['#6B7C9C', '#3A4663', '#1B2232'], rim: '#E8A33D' },
    tactile:  { grass: ['#8FAE9F', '#9CB9AB'], plank: ['#D5D9DF', '#FFFFFF', '#8E949C', '#1D2330'], pillar: ['#AEB3BB', '#6E7682', '#3A414E'], rim: '#1D2330' },
    phosphor: { grass: ['#09201A', '#0D2A21'], plank: ['#182744', '#8AF3FF', '#050810', '#2CE6FF'], pillar: ['#2A4470', '#182744', '#0C1221'], rim: '#2CE6FF' },
};

let golfRailTile = null, golfFeltTile = null, golfDotTile = null, golfPillarTile = null;
function bakeGolfSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    const feltHex = th === 'deco' ? '#1E4638' : th === 'tactile' ? '#5D8C78' : '#0B241E';
    golfRailTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 281, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, 8, 8, S - 16, S - 16, wood.trim, 2.2, 5, 1.0);
    }, 'minigolf walnut frame');
    golfFeltTile = drawToTexture(1, ctx => {
        RodaMaterials.paintFelt(ctx, 0, 0, DRAW_SIZE, DRAW_SIZE, {
            base: feltHex, seed: 97, variance: 9, spotlight: true,
        });
    }, 'minigolf baize turf');
    golfDotTile = drawToTexture(2, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
    // Carved stone pillar cap (travertine limestone / cool granite / dark basalt)
    golfPillarTile = drawToTexture(3, ctx => {
        const S = DRAW_SIZE, cx = S / 2, cy = S / 2, R = S * 0.46;
        const pal = th === 'deco'
            ? { base: [198, 186, 162], rim: '#6F624D', hi: 'rgba(255,248,232,0.45)', lo: 'rgba(42,32,20,0.42)', ring: '#E8A33D' }
            : th === 'tactile'
            ? { base: [176, 180, 186], rim: '#4E545E', hi: 'rgba(255,255,255,0.48)', lo: 'rgba(29,35,48,0.38)', ring: '#3C5F86' }
            : { base: [62, 76, 98],    rim: '#1E2D44', hi: 'rgba(138,243,255,0.28)', lo: 'rgba(0,0,0,0.58)', ring: '#2CE6FF' };

        // Speckled stone mineral texture on an offscreen canvas so drawImage respects atlas transforms
        const off = document.createElement('canvas');
        off.width = S; off.height = S;
        const octx = off.getContext('2d');
        const img = octx.createImageData(S, S);
        const d = img.data;
        for (let py = 0; py < S; py++) {
            for (let px = 0; px < S; px++) {
                const n1 = (RodaMaterials.fbm(px * 0.035, py * 0.035, 311, 3) - 0.5) * 34;
                const speck = (RodaMaterials.hash2(px, py, 97) - 0.5) * 26;
                const v = n1 + speck;
                const i = (py * S + px) * 4;
                d[i] = Math.max(0, Math.min(255, pal.base[0] + v));
                d[i+1] = Math.max(0, Math.min(255, pal.base[1] + v));
                d[i+2] = Math.max(0, Math.min(255, pal.base[2] + v));
                d[i+3] = 255;
            }
        }
        octx.putImageData(img, 0, 0);

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, PI * 2);
        ctx.clip();
        ctx.drawImage(off, 0, 0, S, S);

        // Flat top-lit cylindrical stone bevel (subtle carved cap, not a glossy sphere)
        const bevel = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.15, cx, cy, R * 1.05);
        bevel.addColorStop(0.0, pal.hi);
        bevel.addColorStop(0.55, 'rgba(0,0,0,0)');
        bevel.addColorStop(1.0, pal.lo);
        ctx.fillStyle = bevel;
        ctx.fillRect(0, 0, S, S);

        // Recessed concentric fluted stone chisel rings
        ctx.strokeStyle = pal.lo;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, PI * 2); ctx.stroke();
        ctx.strokeStyle = pal.hi;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx - 2, cy - 2, R * 0.74, PI * 0.9, PI * 1.9); ctx.stroke();

        // Thin carved Art Deco brass/steel ring inlay
        ctx.strokeStyle = pal.ring;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.56, 0, PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.restore();

        // Crisp outer chiseled rim
        ctx.strokeStyle = pal.rim;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(cx, cy, R - 4, 0, PI * 2);
        ctx.stroke();
    }, 'carved stone pillar');
}
function ensureGolfSprites() {
    if (!golfRailTile) {
        bakeGolfSprites();
        RodaTheme.onChange(bakeGolfSprites);
        RodaMaterials.loadWoodPhotos(bakeGolfSprites);
    }
}

function drawCourseGrass()
{
    ensureGolfSprites();
    const origin = vec2();
    const grass = RODA_GOLF[RodaTheme.get()].grass;

    // real East-Delta dark walnut frame & woven baize/turf green
    drawRect(origin.add(vec2(0.10, -0.18)), COURSE_SIZE.add(vec2(2.0)), rgb(0, 0, 0, 0.36));
    drawTile(origin, COURSE_SIZE.add(vec2(1.76)), golfRailTile);
    drawTile(origin, COURSE_SIZE, golfFeltTile);

`);
    out = swap(out, `        const dark = i % 2 === 0;
        drawRect(vec2(x, 0), vec2(bandW, COURSE_SIZE.y),
            dark ? rgb(.13,.28,.13) : rgb(.20,.40,.20));`, `        if (i % 2)
            drawRect(vec2(x, 0), vec2(bandW, COURSE_SIZE.y), rgb(1, 1, 1, RodaTheme.palette().isLight ? 0.11 : 0.06));`);
    out = swap(out, `rgb(.05,.10,.05,.18));`, `rgb(0,0,0,.08));`);
    out = swap(out, `g.addColorStop(1,   'rgba(0,0,0,.35)');`, `g.addColorStop(1,   \`rgba(0,0,0,\${RodaTheme.palette().isLight ? .1 : .3})\`);`);

    out = swap(out, `drawTile(pos, vec2(.5), icons.circle, rgb(1,1,1,.5));`, `drawTile(pos, vec2(.5), golfDotTile, RodaTheme.color('text', .5));`);
    out = swap(out, `    drawLine(poleBottom, poleTop, .14, rgb(.92,.92,.88));
    drawTile(poleTop, vec2(.22), icons.circle, rgb(1,.95,.55));`, `    drawLine(poleBottom, poleTop, .14, RodaTheme.color('text'));
    drawTile(poleTop, vec2(.22), golfDotTile, RodaTheme.color('accent'));`);
    out = swap(out, `    drawPoly([flagBase, flagTip, flagBack], rgb(.92,.18,.22));
    drawLine(flagBase, flagBack, .04, rgb(.55,.08,.10,.8));`, `    drawPoly([flagBase, flagTip, flagBack], RodaTheme.color('danger'));
    drawLine(flagBase, flagBack, .04, RodaTheme.shade(RodaTheme.color('danger'), .6));`);

    out = between(out, `    // base plank`, `function drawHazardBumper(`, `    // base bar, in the look's board tones
    const [face, hi, lo, edge] = RODA_GOLF[RodaTheme.get()].plank.map(c => RodaTheme.hex(c));
    drawRect(pos, size, face, angle);

    // top highlight stripe (along local +y)
    const up    = vec2(0,1).rotate(angle);
    const right = vec2(1,0).rotate(angle);
    drawRect(pos.add(up.scale(size.y/2 - .12)), vec2(size.x, .14), hi, angle);
    // bottom dark stripe
    drawRect(pos.subtract(up.scale(size.y/2 - .09)), vec2(size.x, .14), lo, angle);

    // thin double rule along the long axis
    const along = size.x > size.y ? right : up, across = size.x > size.y ? up : right;
    const halfLong = along.scale(max(size.x, size.y)/2 - .3);
    for (const i of [-1, 1])
    {
        const c = pos.add(across.scale(i * .11));
        drawLine(c.subtract(halfLong), c.add(halfLong), .05, lo);
    }

    // outline
    const hx = right.scale(size.x/2), hy = up.scale(size.y/2);
    const p1 = pos.add(hx).add(hy);
    const p2 = pos.subtract(hx).add(hy);
    const p3 = pos.subtract(hx).subtract(hy);
    const p4 = pos.add(hx).subtract(hy);
    drawLine(p1, p2, .08, edge);
    drawLine(p2, p3, .08, edge);
    drawLine(p3, p4, .08, edge);
    drawLine(p4, p1, .08, edge);
}

function drawStonePillar(pos, diameter)
{
    ensureGolfSprites();
    // ground shadow
    drawTile(pos.add(vec2(.16, -.20)), vec2(diameter * 1.06), golfDotTile, rgb(0,0,0,.36));
    drawTile(pos, vec2(diameter * 1.08), golfPillarTile);
}

`);
    out = swap(out, `    // base + hazard chevrons + outline in a single canvas-2D pass
    drawCanvas2D(pos, size, angle, false, (ctx) =>`, `    // base + hazard chevrons + outline in a single canvas-2D pass
    const light = RodaTheme.palette().isLight;
    drawCanvas2D(pos, size, angle, false, (ctx) =>`);
    out = between(out, `        // yellow chevron stripes`, `        // dark overlay to mute saturation`, `        // chevron stripes (start far enough left that they cover the
        // full bumper after clipping)
        ctx.fillStyle = light ? RodaTheme.palette().panel : RodaTheme.palette().text;
        const stripeW = .12;
        const step = .22;
        for (let x = -1; x < .5; x += step)
        {
            ctx.beginPath();
            ctx.moveTo(x, -.5);
            ctx.lineTo(x + stripeW, -.5);
            ctx.lineTo(x + stripeW + .5, .5);
            ctx.lineTo(x + .5, .5);
            ctx.closePath();
            ctx.fill();
        }
`);
    out = swap(out, `        // dark overlay to mute saturation
        ctx.fillStyle = 'rgba(120,20,20,.45)';
        ctx.fillRect(-.5, -.5, 1, 1);
        ctx.restore();`, `        ctx.restore();`);

    out = swap(out, `    icons = initDefaultAtlas();

    // visuals
    canvasClearColor = rgb(.08,.12,.08);`, `    icons = initDefaultAtlas();

    // visuals
    canvasClearColor = RodaTheme.live('bg');`);
    out = between(out, `    // pre-generate decorative pebbles/dirt patches`, `    // start at menu`, ``);

    out = swap(out, `    setMenuTheme({accent:'#4caf50', font:'"Trebuchet MS", Helvetica, sans-serif'});
`, '');
    out = swap(out, `drawLine(ball.pos, hole.pos, .08, rgb(1,1,1,.12));`, `drawLine(ball.pos, hole.pos, .08, RodaTheme.color('text', .2));`);
    out = swap(out, `drawTextScreen('MINI GOLF', vec2(mainCanvasSize.x/2, 50), 72, WHITE, 6, BLACK);`,
        `RodaTheme.hud('MINI GOLF', vec2(mainCanvasSize.x/2, 50), 72);`);
    out = swap(out, `                mainContext.strokeStyle = '#ffffff';
                mainContext.lineWidth = 4;
                mainContext.strokeRect(
                    cx - courseW/2 - 6, cy - courseH/2 - 6,
                    courseW + 12, courseH + 12);`, `                mainContext.strokeStyle = RodaTheme.palette().accent;
                mainContext.lineWidth = 2;
                for (const pad of [16, 21])
                    mainContext.strokeRect(
                        cx - courseW/2 - pad, cy - courseH/2 - pad,
                        courseW + pad*2, courseH + pad*2);`);
    out = swap(out, `drawTextScreen('Hole ' + (i+1),
                vec2(cx, cy - courseH/2 - 16), 28, WHITE, 3, BLACK);`, `RodaTheme.hud('Hole ' + (i+1),
                vec2(cx, cy - courseH/2 - 16), 28, RodaTheme.color('text'));`);
    out = swap(out, `drawLine(ball.pos, base, .18, rgb(1,1,1,.7));`, `drawLine(ball.pos, base, .18, RodaTheme.color('text', .75));`);
    out = swap(out, `drawPoly([tip, p1, p2], rgb(1,1,1,.7));`, `drawPoly([tip, p1, p2], RodaTheme.color('text', .75));`);
    out = swap(out, `drawTextScreen(\`Power \${(power*100|0)}%\`, vec2(mainCanvasSize.x/2, mainCanvasSize.y-36), 36, WHITE, 4, BLACK);`,
        `RodaTheme.hud(\`Power \${(power*100|0)}%\`, vec2(mainCanvasSize.x/2, mainCanvasSize.y-36), 36);`);
    out = swap(out, `drawTextScreen('SUNK!', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2), 120, rgb(1,1,1,.95), 8, rgb(0,0,0,.7));`,
        `RodaTheme.hud('SUNK!', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2), 120, RodaTheme.color('text'));`);
    out = swap(out, `drawTextScreen(hud, vec2(mainCanvasSize.x/2, 52), 36, WHITE, 4, rgb(0,0,0,.6));`,
        `RodaTheme.hud(hud, vec2(mainCanvasSize.x/2, 52), 36, RodaTheme.color('text'));`);
    return out.replaceAll('icons.circle', 'golfDotTile');
}
