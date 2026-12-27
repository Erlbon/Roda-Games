// Pegball: Deco pegboard in the look's colours, three peg hues per look, brass or steel fittings, Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `// Atlas draw helpers — replace drawCircle with the baked circle/glow icons
`, `// Atlas draw helpers — replace drawCircle with the baked circle/glow icons

const RODA_PEGS = {
    deco:     {plain: '#5592E8', orange: '#E8892C', power: '#46C27C'},
    tactile:  {plain: '#3C5F86', orange: '#C85F12', power: '#3F8A2E'},
    phosphor: {plain: '#2CB8FF', orange: '#FF8A2A', power: '#8CFF47'},
};
// 'bucket' has no peg of its own and takes the accent
const rodaPeg = (kind, alpha) => RodaTheme.color(RODA_PEGS[RodaTheme.get()][kind] || 'accent', alpha);
`);
    out = swap(out, `    icons = initDefaultAtlas();`, `    initDrawToTexture(8);
    icons = initDefaultAtlas();`);
    out = swap(out, `        color: hsl(.6, .3, .75),`, `        color: RodaTheme.live('lineBright'),`);
    out = swap(out, `        twinkleBase: .3, twinkleAmp: .7,`,
        `        twinkleBase: .3, twinkleAmp: RodaTheme.reducedMotion() ? 0 : .7,`);

    out = between(out, `function emitParticles(pos, hue, count)`, `    new ParticleEmitter(`, `function emitParticles(pos, kind, count)
{
    const c0 = rodaPeg(kind), c1 = rodaPeg(kind, 0);
`);
    out = swap(out, `        false, true              // collideLevel, additive (glow)`,
        `        false, !RodaTheme.palette().isLight   // collideLevel, additive (glow)`);
    out = swap(out, `function addScorePop(pos, text, hue, big)`, `function addScorePop(pos, text, kind, big)`);
    out = swap(out, `        hue,
        size: big ? 1.3 : .9,`, `        kind,
        size: big ? 1.3 : .9,`);
    out = swap(out, `addScorePop(bucket.pos.add(vec2(0, 1)), 'FREE BALL +2500', .15, true);
        emitParticles(bucket.pos, .15, 18);`, `addScorePop(bucket.pos.add(vec2(0, 1)), 'FREE BALL +2500', 'bucket', true);
        emitParticles(bucket.pos, 'bucket', 18);`);
    out = swap(out, `let baseVal, hue, particleCount, popBig;`, `let baseVal, kind, particleCount, popBig;`);
    out = swap(out, `                hue = .33;`, `                kind = 'power';`);
    out = swap(out, `                hue = .08;`, `                kind = 'orange';`);
    out = swap(out, `                hue = .58;`, `                kind = 'plain';`);
    out = swap(out, `addScorePop(p.pos, '+' + val, hue, popBig);
            emitParticles(p.pos, hue, particleCount);`, `addScorePop(p.pos, '+' + val, kind, popBig);
            emitParticles(p.pos, kind, particleCount);`);

    return between(out, `function gameRender()`, `engineInit(gameInit`, `let pbBoardTile = null;
function bakePegBoard() {
    const th = RodaTheme.get();
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    pbBoardTile = drawToTexture(16, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 251, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, 10, 10, S - 20, S - 20, wood.trim, 2.2, 5, 1.0);
        const g = ctx.createRadialGradient(S * 0.5, S * 0.28, S * 0.04, S * 0.5, S * 0.5, S * 0.72);
        g.addColorStop(0, 'rgba(255,248,225,0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0.42)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
    }, 'pegball walnut board');
}
function ensurePegBoard() {
    if (!pbBoardTile) {
        bakePegBoard();
        RodaTheme.onChange(bakePegBoard);
        RodaMaterials.loadWoodPhotos(bakePegBoard);
    }
}

function gameRender()
{
    ensurePegBoard();
    const light = RodaTheme.palette().isLight;
    const still = RodaTheme.reducedMotion();
    canvasClearColor = RodaTheme.color('bg');

    drawRect(vec2(0.10, -0.18), vec2(BOARD_W + 0.9, BOARD_H + 0.9), rgb(0, 0, 0, 0.36));
    drawTile(vec2(0, 0), vec2(BOARD_W + 0.7, BOARD_H + 0.7), pbBoardTile);

    // Twinkling stars
    stars.draw();

    // Pegs (glow on orange and power pegs, fade-out animation on hit)
    for (const p of pegs)
    {
        if (p.dead) continue;
        let scale = 1, alpha = 1;
        if (p.hit)
        {
            const t = p.fadeTime / PEG_FADE;
            scale = 1 + t * .6;
            alpha = 1 - t;
        }
        const r = p.r * scale;
        const kind = p.power ? 'power' : p.orange ? 'orange' : 'plain';
        if (p.power)
        {
            // Faster sparkle pulse so the player can spot it
            const pulse = still ? 1 : .8 + .2 * sin(time * 7 + p.phase);
            drawIcon('glow', p.pos, r * 5,   rodaPeg(kind, .3 * pulse * alpha));
            drawIcon('glow', p.pos, r * 3.4, rodaPeg(kind, .55 * pulse * alpha));
        }
        else if (p.orange)
        {
            const pulse = still ? 1 : .85 + .15 * sin(time * 4 + p.phase);
            drawIcon('glow', p.pos, r * 4, rodaPeg(kind, .3 * pulse * alpha));
            drawIcon('glow', p.pos, r * 3, rodaPeg(kind, .5 * pulse * alpha));
        }
        const color = rodaPeg(kind, alpha);
        drawDisc(p.pos, r * 2, color, RodaTheme.shade(color, light ? .7 : .5));
        drawIcon('circle', p.pos.add(vec2(-r*.3, r*.3)), r * .7, rgb(1, 1, 1, .4 * alpha));
    }

    // Bucket
    RodaTheme.bevel(bucket.pos, bucket.size, RodaTheme.color('accent'), .2);
    drawRect(bucket.pos, vec2(bucket.size.x - .6, .08), RodaTheme.color('bg', .8));

    // Ball trail
    for (const t of trail)
        drawIcon('glow', t.pos, BALL_R * 2.4 * t.life, RodaTheme.color('accentHi', t.life * .5));

    // Ball: bright steel with a rim in the lettering colour
    if (activeBall)
    {
        drawIcon('glow', activeBall.pos, activeBall.r * 4,   RodaTheme.color('accentHi', .2));
        drawIcon('glow', activeBall.pos, activeBall.r * 2.8, RodaTheme.color('accentHi', .3));
        drawDisc(activeBall.pos, activeBall.r * 2, RodaTheme.color(light ? '#FFFFFF' : 'text'), RodaTheme.color(light ? 'text' : 'bg'));
        drawIcon('circle', activeBall.pos.add(vec2(activeBall.r*.15, -activeBall.r*.15)),
            activeBall.r * 1.1, RodaTheme.color('lineBright', .35));
    }

    // Cannon base + rotating barrel
    const metal = RodaTheme.color('accent');
    drawIcon('circle', cannonPos, 1.9, RodaTheme.color('lineBright'));
    drawIcon('circle', cannonPos, 1.55, RodaTheme.color('raisedBot'));
    {
        const ang = aimDir.angle();
        const barrelLen = 1.6, barrelW = .6;
        const bc = cannonPos.add(aimDir.scale(barrelLen/2 + .25));
        drawRect(bc, vec2(barrelW + .15, barrelLen + .15), RodaTheme.shade(metal, .6), ang);
        drawRect(bc, vec2(barrelW,        barrelLen),       metal, ang);
        drawIcon('circle', cannonPos.add(aimDir.scale(barrelLen + .15)), .35, RodaTheme.shade(metal, .6));
    }
    drawIcon('circle', cannonPos, .95, metal);
    drawIcon('circle', cannonPos, .6,  RodaTheme.color('raisedTop'));

    // Aim guide
    if (isPlaying() && !gameOver && ballsRemaining > 0 && !activeBall)
    {
        const start = cannonPos.add(aimDir.scale(2.1));
        for (let i = 0; i < 6; i++)
        {
            const dp = start.add(aimDir.scale(i * .75));
            const f = 1 - i / 6;
            drawIcon('circle', dp, .22, RodaTheme.color('text', f * .85));
        }
    }

    // Score pops (in front of everything in world space)
    for (const sp of scorePops)
    {
        const life = min(1, sp.life * 1.3);
        const shadow = RodaTheme.textShadow();
        shadow.a *= life;
        drawText(sp.text, sp.pos, sp.size, rodaPeg(sp.kind, life), .15, shadow);
    }
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    if (!isPlaying()) return;

    const cx = mainCanvasSize.x / 2;
    const top = 38;
    const still = RodaTheme.reducedMotion();

    RodaTheme.hud('SCORE  ' + score, vec2(40, top), 32, RodaTheme.color('text'), 'left');
    RodaTheme.hud('ORANGE  ' + orangeLeft, vec2(40, top + 30), 22, rodaPeg('orange'), 'left');
    RodaTheme.hud('BALLS  ' + ballsRemaining + (activeBall ? '*' : ''), vec2(cx, top), 32, RodaTheme.color('text'));

    if (comboCount >= 2 && activeBall)
    {
        const wobble = still ? 1 : 1 + sin(time * 8) * .05;
        RodaTheme.hud('x' + comboCount + '  COMBO!', vec2(cx, top + 50), 38 * wobble, RodaTheme.color('accent'));
    }

    if (slowMoT > 0)
    {
        const fade = min(1, slowMoT);
        const wobble = still ? 1 : 1 + sin(time * 12) * .08;
        const shadow = RodaTheme.textShadow();
        shadow.a *= fade;
        drawTextScreen('POWER!',
            vec2(cx, mainCanvasSize.y * .25), 72 * wobble,
            rodaPeg('power', fade), 6, shadow, 'center');
    }
}

///////////////////////////////////////////////////////////////////////////////
`);
}
