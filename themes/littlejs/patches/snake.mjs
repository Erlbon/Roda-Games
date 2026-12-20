// Step 3 visual upgrade for LittleJS Snake:
// Dual/triple Roda looks (Deco, Tactile Light, Phosphor), double-line Deco arena,
// subtle architectural grid, diamond target pickup with pulsing ring, tapered
// bevelled body segments with crisp directional eyes, reduced-motion safety & Jost HUD.
export function patchSnake(html) {
  let out = html.replace(/\r\n/g, '\n');

  const startMarker = 'function gameRender()';
  const endMarker = 'engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);';
  const i0 = out.indexOf(startMarker);
  const i1 = out.indexOf(endMarker);
  if (i0 < 0 || i1 < 0) throw new Error('snake.html render markers not found');

  const replacement = `function gameRender()
{
    const th = RodaTheme.palette();
    const bgCol = RodaTheme.color('bg');
    const rm = RodaTheme.reducedMotion();
    canvasClearColor = bgCol;

    // background
    drawRect(cameraPos, getCameraSize(), bgCol);

    // playfield — centered at (0, fieldOffsetY) with double-line Roda Deco frame
    const fieldSize   = vec2(gridW*cellSize, gridH*cellSize);
    const fieldCenter = vec2(0, fieldOffsetY);
    drawRect(fieldCenter, fieldSize.add(vec2(.62)), RodaTheme.color('lineBright'));
    drawRect(fieldCenter, fieldSize.add(vec2(.42)), bgCol);
    drawRect(fieldCenter, fieldSize.add(vec2(.20)), RodaTheme.color('line'));
    drawRect(fieldCenter, fieldSize, RodaTheme.color('sunken'));

    // subtle architectural grid lines
    {
        const halfW = gridW/2;
        const halfH = gridH/2;
        const col = RodaTheme.color('line', th.isLight ? .35 : .42);
        for (let x=-halfW+1; x<halfW; ++x)
            drawLine(vec2(x,-halfH+fieldOffsetY), vec2(x,halfH+fieldOffsetY), .028, col);
        for (let y=-halfH+1; y<halfH; ++y)
            drawLine(vec2(-halfW,y+fieldOffsetY), vec2(halfW,y+fieldOffsetY), .028, col);
    }

    // food — crisp diamond target pickup with pulsing ring (distinct shape + colour)
    for (const f of foods)
    {
        const p = cellToWorld(f.pos);
        const pulse  = rm ? .72 : (.72 + sin(foodPulseTimer * 5) * .05);
        const growIn = f.spawn > 0 ? clamp(1 - f.spawn/.25, 0, 1) : 1;
        const size   = pulse * (.45 + .55*growIn);
        const foodCol = RodaTheme.get() === 'deco' ? RodaTheme.color('accent') : RodaTheme.color('danger');
        drawTile(p, vec2(size + .34), icons.circle, foodCol.withAlpha(.20));
        drawRect(p, vec2(size * .76), RodaTheme.color('text'), PI/4);
        drawRect(p, vec2(size * .62), foodCol, PI/4);
        drawRect(p, vec2(size * .22), RodaTheme.color('text'), PI/4);
    }

    // bonus fruit — time-limited gold with a depleting timer ring
    if (bonus)
    {
        const p     = cellToWorld(bonus);
        const frac  = clamp(bonusTimer / bonusLifeMax, 0, 1);
        const warn  = bonusTimer < 1.8 && !rm;
        const blink = warn ? .55 + .45*sin(time*16) : 1;
        const pulse = rm ? .80 : (.80 + sin(foodPulseTimer * 7) * .06);
        const bCol  = RodaTheme.color('accentHi', blink);
        drawTile(p, vec2(pulse + .42), icons.glow, RodaTheme.color('accent', .20*blink));
        drawRect(p, vec2(pulse * .78), bCol, PI/4);
        drawRect(p, vec2(pulse * .44), RodaTheme.color('text', blink), PI/4);
        drawTimerRing(p, pulse + .52, frac, bCol);
    }

    // snakes — draw AI first so the player sits on top where they overlap
    for (let i=snakes.length-1; i>=0; --i)
        drawSnake(snakes[i]);
}

function drawSnake(s)
{
    const th = RodaTheme.palette();
    const rm = RodaTheme.reducedMotion();
    const body = s.body, old = s.old;
    const flash     = s.flashTimer > 0 && !rm ? sin(s.flashTimer * 40) > 0 : false;
    const headSwell = s.growPulse  > 0 && !rm ? .12 * (s.growPulse / .25) : 0;
    const prog      = (!roundOver && s.alive) ? clamp(1 - stepTimer/stepInterval, 0, 1) : 1;

    const pts = [];
    for (let i=0; i<body.length; ++i)
    {
        const from = old[i] || body[i];
        pts.push(cellToWorld(from).lerp(cellToWorld(body[i]), prog));
    }

    const baseCol = (s === ai) ? RodaTheme.color('info') : RodaTheme.color('good');
    const bodyW = .84;
    for (let i=pts.length-1; i>=0; --i)
    {
        const t = i / max(1, body.length-1);
        const w = bodyW * (1 - t * .22);
        const col = (!s.alive && flash)
            ? RodaTheme.color('danger')
            : new Color(
                lerp(baseCol.r * .65, baseCol.r, 1 - t),
                lerp(baseCol.g * .65, baseCol.g, 1 - t),
                lerp(baseCol.b * .65, baseCol.b, 1 - t),
                1
              );
        drawRect(pts[i].add(vec2(0, -.04)), vec2(w + .04), th.isLight ? rgb(.13,.11,.10,.16) : rgb(0,0,0,.35));
        drawRect(pts[i], vec2(w), col);
        // top specular bevel
        drawRect(pts[i].add(vec2(0, w * .34)), vec2(w * .78, .08), th.isLight ? rgb(1,1,1,.42) : rgb(1,1,1,.22));
    }

    // head with crisp directional eyes
    const hp   = pts[0];
    const hw   = bodyW + headSwell;
    const hcol = (!s.alive && flash) ? RodaTheme.color('danger') : baseCol;
    drawRect(hp, vec2(hw + .06), RodaTheme.color('text'));
    drawRect(hp, vec2(hw - .04), hcol);

    const forward = vec2(s.dir.x, s.dir.y);
    const side    = vec2(-s.dir.y, s.dir.x);
    const eyeA = hp.add(forward.scale(.16)).add(side.scale( .20));
    const eyeB = hp.add(forward.scale(.16)).add(side.scale(-.20));

    if (s.alive)
    {
        const pupilCol = th.isLight ? RodaTheme.hex('#FFFDF8') : RodaTheme.hex('#12171F');
        drawRect(eyeA, vec2(.18), pupilCol);
        drawRect(eyeB, vec2(.18), pupilCol);
    }
    else
    {
        const r = .12, w = .06, xcol = RodaTheme.color('bg');
        for (const c of [eyeA, eyeB])
        {
            drawLine(c.add(vec2(-r,-r)), c.add(vec2( r, r)), w, xcol);
            drawLine(c.add(vec2(-r, r)), c.add(vec2( r,-r)), w, xcol);
        }
    }
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    const th = RodaTheme.palette();
    const sh = th.isLight ? rgb(1,1,1,.65) : rgb(0,0,0,.75);
    const cx = mainCanvasSize.x/2;
    const by = mainCanvasSize.y - 42;

    if (versus)
    {
        if (!isPlaying()) return;
        const popScale = scorePopTimer > 0 && !RodaTheme.reducedMotion() ? 1 + .20 * (scorePopTimer / .35) : 1;
        drawTextScreen(\`FIRST TO \${versusWinApples}\`, vec2(cx, by + 24), 16, RodaTheme.color('muted'), 1, sh, 'center', 'Jost, sans-serif');
        drawTextScreen(\`YOU \${player.apples}\`, vec2(cx - 240, by), 34 * popScale, RodaTheme.color('good'), 2, sh, 'center', 'Jost, sans-serif');
        drawTextScreen(\`AI \${ai.apples}\`,      vec2(cx + 240, by), 34,            RodaTheme.color('info'), 2, sh, 'center', 'Jost, sans-serif');
        return;
    }

    const popScale  = scorePopTimer > 0 && !RodaTheme.reducedMotion() ? 1 + .24 * (scorePopTimer / .45) : 1;
    const scoreSize = 48 * popScale;
    drawTextScreen(\`\${score}\`, vec2(cx, mainCanvasSize.y - 54), scoreSize, RodaTheme.color('accent'), 2, sh, 'center', 'Jost, sans-serif');

    if (!roundOver && bonus)
    {
        const warn = bonusTimer < 1.8 && !RodaTheme.reducedMotion();
        const a = warn ? .55 + .45*sin(time*16) : 1;
        drawTextScreen(\`+ \${bonusValue}\`, vec2(150, by - 6), 24, RodaTheme.color('accentHi', a), 2, sh, 'center', 'Jost, sans-serif');
        drawTextScreen(\`\${ceil(bonusTimer)}s\`, vec2(150, by + 20), 16, RodaTheme.color('muted'), 1, sh, 'center', 'Jost, sans-serif');
    }
}

///////////////////////////////////////////////////////////////////////////////
`;

  return out.slice(0, i0) + replacement + out.slice(i1);
}
