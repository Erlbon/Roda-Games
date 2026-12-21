// Pilot visual upgrade for LittleJS Brickout:
// Dual/triple Roda looks (Deco, Metal Light, Phosphor), double-line Deco arena,
// top-lit bevelled bricks in cohesive theme palettes, crisp geometric powerup
// emblems replacing raw emojis, reduced-motion-safe ball trail & HUD.
export default function (html) {
  let out = html;

  // 1. Replace drawPowerLetter + drawBeveled
  const p0 = out.indexOf('function drawPowerLetter(pos, type, scale = 1)');
  const p1 = out.indexOf('function resetPaddle()');
  if (p0 < 0 || p1 < 0) throw new Error('brickout.html drawBeveled markers not found');

  const helpers = `const RODA_POWER_GLYPH = { W: '↔', M: '✦', L: '▲', C: '◆', F: '✹', S: '◌', '1': '+' };

function drawPowerLetter(pos, type, scale = 1)
{
    const th = RodaTheme.palette();
    const glyph = RODA_POWER_GLYPH[type] || type;
    const fg = th.isLight ? RodaTheme.hex('#FFFFFF') : RodaTheme.hex('#12171F');
    drawText(glyph, pos.add(vec2(0, -.03)), .72 * scale, fg, 0, undefined, 'center', 'Jost, sans-serif');
}

`;
  out = out.slice(0, p0) + helpers + out.slice(p1);

  // 2. Replace gameRender & gameRenderPost
  const r0 = out.indexOf('function gameRender()');
  const r1 = out.indexOf('engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);');
  if (r0 < 0 || r1 < 0) throw new Error('brickout.html gameRender markers not found');

  const renderBlock = `function rodaBrickColor(b)
{
    const pal = RodaTheme.palette().bricks;
    const row = clamp(Math.round(19 - b.pos.y), 0, pal.length - 1);
    return RodaTheme.hex(pal[row % pal.length]);
}

// Glossy enameled Art Deco bakelite brick with cast shadow, rim bevel, and bright glass sheen
function drawEnameledBrick(pos, size, fill)
{
    const th = RodaTheme.palette();
    // Cast drop shadow
    drawRect(pos.add(vec2(0.05, -0.09)), size, rgb(0, 0, 0, th.isLight ? .20 : .45));
    // Outer dark rim
    drawRect(pos, size, RodaTheme.shade(fill, th.isLight ? .62 : .42));
    // Main enamel body
    const inner = size.subtract(vec2(.12, .12));
    drawRect(pos, inner, fill);
    // Upper lit half (curved glass-like sheen)
    drawRect(pos.add(vec2(0, inner.y * .22)), vec2(inner.x - .04, inner.y * .46), RodaTheme.shade(fill, 1.24));
    // Crisp top specular strip
    drawRect(pos.add(vec2(0, inner.y * .40)), vec2(inner.x - .18, .075), rgb(1, 1, 1, th.isLight ? .72 : .48));
    // Bottom recessed shade
    drawRect(pos.add(vec2(0, -inner.y * .38)), vec2(inner.x - .04, inner.y * .16), rgb(0, 0, 0, .28));
    // Fine Art Deco hairline inner groove
    drawRect(pos, vec2(inner.x - .36, .03), rgb(1, 1, 1, .16));
}

// Brushed metal Deco corner tick inside the cabinet
function drawCabinetDecoTicks(center, size, col)
{
    const hx = size.x / 2 - .55, hy = size.y / 2 - .55, l = 1.6, t = .09;
    for (const sx of [-1, 1]) for (const sy of [-1, 1])
    {
        const cx = center.x + sx * hx, cy = center.y + sy * hy;
        drawRect(vec2(cx - sx * l / 2, cy), vec2(l, t), col);
        drawRect(vec2(cx, cy - sy * l / 2), vec2(t, l), col);
        drawRect(vec2(cx - sx * .28, cy - sy * .28), vec2(.24, .24), col, PI / 4);
    }
}

function gameRender()
{
    const th = RodaTheme.palette();
    const bgCol = RodaTheme.color('bg');
    canvasClearColor = bgCol;
    const center = levelSize.scale(.5);

    // Outer backdrop & double-line Roda Deco brushed-cabinet frame
    drawRect(cameraPos, levelSize.scale(3), bgCol);
    RodaTheme.frame(center, levelSize, RodaTheme.color('sunken'), [.56, .34, .14]);
    // Subtle overhead cabinet lamp spotlight
    drawTile(center.add(vec2(0, levelSize.y * .18)), vec2(levelSize.x * .95, levelSize.y * .9), icons.circle,
        th.isLight ? rgb(1, 1, 1, .28) : rgb(1, 1, 1, .04));
    drawCabinetDecoTicks(center, levelSize, RodaTheme.color('lineBright', .55));

    const rm = RodaTheme.reducedMotion();

    // bricks
    for (const b of bricks)
    {
        if (!b.alive) continue;

        if (b.type === BRICK_UNBREAKABLE)
        {
            drawEnameledBrick(b.pos, b.size, RodaTheme.color('lineBright'));
            drawRect(b.pos, vec2(b.size.x - .55, .07), RodaTheme.color('bg', .55));
        }
        else if (b.type === BRICK_TOUGH)
        {
            drawEnameledBrick(b.pos, b.size, RodaTheme.color('accent'));
            if (b.hp >= b.maxHp)
                drawRect(b.pos, vec2(.34, .34), RodaTheme.color('bg'), PI / 4);
        }
        else if (b.special)
        {
            const pulse = rm ? 1 : (1 + .025 * sin(time * 5 + b.pos.x));
            const col = rodaBrickColor(b);
            drawRect(b.pos, b.size.scale(pulse), RodaTheme.color('accentHi'));
            drawEnameledBrick(b.pos, b.size.subtract(vec2(.16, .16)).scale(pulse), col);
            drawPowerLetter(b.pos, b.dropType, pulse);
        }
        else
            drawEnameledBrick(b.pos, b.size, rodaBrickColor(b));
    }

    // shatter (fading destroyed bricks)
    for (const s of shatter)
    {
        const k = 1 - s.life / s.maxLife;
        const c = RodaTheme.color('accentHi', k);
        drawRect(s.pos, s.size.scale(k), c);
    }

    // powerups
    for (const p of powerups)
    {
        const pulse = rm ? 1 : (1 + .12 * sin(time * 7));
        const c = RodaTheme.color('accent');
        drawRect(p.pos, p.size.scale(1.35 * pulse), c.withAlpha(.22));
        RodaTheme.bevel(p.pos, p.size, c);
        drawPowerLetter(p.pos, p.type);
    }

    // bullets
    for (const s of bullets)
        drawRect(s.pos, s.size, RodaTheme.color('accentHi'));

    // paddle
    let paddleCol = stickyTimer > 0 ? RodaTheme.color('good') :
                    laserTimer > 0  ? RodaTheme.color('danger') :
                                      RodaTheme.color('accent');
    if (paddleFlash > 0 && !rm)
    {
        const k = paddleFlash * .7;
        paddleCol = new Color(
            lerp(paddleCol.r, 1, k),
            lerp(paddleCol.g, 1, k),
            lerp(paddleCol.b, 1, k),
            1,
        );
    }
    RodaTheme.bevel(paddlePos, paddleSize, paddleCol);
    drawRect(paddlePos, vec2(paddleSize.x - 1.0, .08), RodaTheme.color('text', .85));

    // balls
    for (const b of balls)
    {
        if (!rm)
        {
            for (let i = 0; i < b.trail.length; ++i)
            {
                const k = (i + 1) / (b.trail.length + 1);
                drawTile(b.trail[i], vec2(b.size * k), icons.circle, RodaTheme.color('accent', k * .35));
            }
        }

        const ballColor =
            fireballTimer > 0 ? RodaTheme.color('danger') :
            slowTimer     > 0 ? RodaTheme.color('info') :
                                RodaTheme.color('accentHi');
        drawTile(b.pos, vec2(b.size), icons.circle, RodaTheme.color('text'));
        drawTile(b.pos, vec2(b.size * .76), icons.circle, ballColor);
        drawTile(
            b.pos.add(vec2(-b.size * .16, b.size * .16)),
            vec2(b.size * .30),
            icons.circle,
            rgb(1, 1, 1, .85),
        );
    }

    // floating combo text
    for (const t of floatTexts)
    {
        const k = 1 - t.life / t.maxLife;
        drawText(t.text, t.pos, .85, RodaTheme.color('accentHi', k), .12, RodaTheme.color('bg', k), 'center', 'Jost, sans-serif');
    }
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    const th = RodaTheme.palette();
    const sh = th.isLight ? rgb(1, 1, 1, .6) : rgb(0, 0, 0, .7);
    if (isPlaying() && state === 'serve')
    {
        drawTextScreen('CLICK OR SPACE TO LAUNCH',
            vec2(mainCanvasSize.x / 2, mainCanvasSize.y - 40), 28,
            RodaTheme.color('accent'), 2, sh, 'center', 'Jost, sans-serif');
    }

    if (isPlaying())
    {
        drawTextScreen(\`SCORE  \${score}\`, vec2(20, 22), 26, RodaTheme.color('accent'), 2, sh, 'left', 'Jost, sans-serif');
        drawTextScreen(\`WAVE \${wave}  ·  LEVEL \${level}/\${LEVELS.length}\`,
            vec2(mainCanvasSize.x / 2, 22), 22, RodaTheme.color('text'), 2, sh, 'center', 'Jost, sans-serif');
        drawTextScreen(\`LIVES  \${lives}\`, vec2(mainCanvasSize.x - 180, 22), 26, RodaTheme.color('text'), 2, sh, 'right', 'Jost, sans-serif');

        if (combo >= 2)
        {
            drawTextScreen(\`×\${combo} COMBO\`,
                vec2(mainCanvasSize.x / 2, 74),
                28, RodaTheme.color('accentHi'), 2, sh, 'center', 'Jost, sans-serif');
        }

        let status = '';
        if (paddleExtra > 0) status += \`WIDE +\${paddleExtra.toFixed(0)}   \`;
        if (stickyTimer > 0) status += \`STICKY \${stickyTimer.toFixed(0)}s   \`;
        if (laserTimer  > 0) status += \`LASER \${laserTimer.toFixed(0)}s   \`;
        if (fireballTimer > 0) status += \`FIRE \${fireballTimer.toFixed(0)}s   \`;
        if (slowTimer   > 0) status += \`SLOW \${slowTimer.toFixed(0)}s   \`;
        if (balls.length > 1) status += \`BALLS \${balls.length}\`;
        if (status)
            drawTextScreen(status, vec2(mainCanvasSize.x / 2, 48), 19, RodaTheme.color('muted'), 1, sh, 'center', 'Jost, sans-serif');
    }
}

///////////////////////////////////////////////////////////////////////////////
`;
  return out.slice(0, r0) + renderBlock + out.slice(r1);
}
