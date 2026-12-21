// Pilot visual upgrade for LittleJS Astroblast:
// Dual/triple Roda looks (Deco, Metal Light star chart, Phosphor vector),
// faceted inner-lined asteroids, crisp hull & thruster accent, plasma bolts,
// double-line Deco arena frame & clean Jost HUD.
export default function (html) {
  let out = html.replace(/\r\n/g, '\n');

  // 1. Ship.render()
  const shipTarget = `            drawGlowLineList([nose, l, r], LINE_WIDTH, col, true);

            // tiny cockpit line
            drawGlowLine(c.add(dir.scale(SHIP_RADIUS*.35)), c.subtract(dir.scale(SHIP_RADIUS*.25)), LINE_WIDTH_THIN, col);`;
  const shipReplace = `            const hullCol = SPACE_HULL;
            const coreCol = SPACE_INK;
            drawGlowLineList([nose, l, r], LINE_WIDTH * 1.15, hullCol, true);
            drawGlowLine(c.add(dir.scale(SHIP_RADIUS*.45)), c.subtract(dir.scale(SHIP_RADIUS*.25)), LINE_WIDTH_THIN, coreCol);`;
  if (!out.includes(shipTarget)) throw new Error('astroblast.html Ship.render marker not found');
  out = out.replace(shipTarget, shipReplace);

  // 2. Bullet.render()
  const bulletTarget = `    render()
    {
        drawGlowCircle(this.pos, .2, rgb(1,1,1));
    }`;
  const bulletReplace = `    render()
    {
        drawGlowCircle(this.pos, .24, SPACE_ACCENT);
        drawGlowCircle(this.pos, .11, SPACE_INK);
    }`;
  if (!out.includes(bulletTarget)) throw new Error('astroblast.html Bullet.render marker not found');
  out = out.replace(bulletTarget, bulletReplace);

  // 3. Rock.render()
  const rockTarget = `    render()
    {
        drawWrapped(this.pos, this.r * 1.15, p =>
            drawGlowLineList(this.points, LINE_WIDTH, rgb(1,1,1), true, p, this.angle));
    }`;
  const rockReplace = `    render()
    {
        const theme = RodaTheme.get();
        const edgeCol = theme === 'phosphor' ? RodaTheme.color('danger')
                      : theme === 'tactile'  ? RodaTheme.hex('#DDE1E8')
                                             : RodaTheme.hex('#A7B5CE');
        const innerCol = theme === 'phosphor' ? RodaTheme.color('accent', .5)
                       : theme === 'tactile'  ? RodaTheme.color('accent', .55)
                                              : RodaTheme.color('accent', .45);
        const innerPts = this.points.map(v => v.scale(.58));
        drawWrapped(this.pos, this.r * 1.15, p => {
            drawGlowLineList(this.points, LINE_WIDTH * 1.1, edgeCol, true, p, this.angle);
            drawLineList(innerPts, LINE_WIDTH_THIN * .85, innerCol, true, p, this.angle);
        });
    }`;
  if (!out.includes(rockTarget)) throw new Error('astroblast.html Rock.render marker not found');
  out = out.replace(rockTarget, rockReplace);

  // 4. gameRender() + gameRenderPost()
  const grStart = out.indexOf('function gameRender()');
  const grEnd = out.indexOf('engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);');
  if (grStart < 0 || grEnd < 0) throw new Error('astroblast.html gameRender markers not found');

  const grReplace = `// space is dark in every look, so Metal Light's own accent and ink would not read on it
const SPACE_HULL = RodaTheme.tones('#F6C775', '#8FB4DE', '#8AF3FF');
const SPACE_ACCENT = RodaTheme.tones('#E8A33D', '#8FB4DE', '#2CE6FF');
const SPACE_INK = RodaTheme.tones('#E6E9EF', '#E6E9EF', '#E8F4FF');
function gameRender()
{
    const theme = RodaTheme.get();
    // Space backdrop tailored to each of the 3 looks (Metal Light keeps a star-chart indigo)
    const spaceCol = theme === 'phosphor' ? RodaTheme.hex('#05070E')
                   : theme === 'tactile'  ? RodaTheme.hex('#1E2532')
                                          : RodaTheme.hex('#10151E');
    canvasClearColor = spaceCol;
    drawRect(cameraPos, worldSize.scale(1.2), spaceCol, 0);

    // stars
    starfield.draw();

    // Double-line Roda Deco arena frame
    const w = worldHalf.x - .22, h = worldHalf.y - .22;
    const outerCol = RodaTheme.color('accent', theme === 'phosphor' ? .38 : .28);
    const innerCol = RodaTheme.color('lineBright', .32);
    drawLineList([vec2(-w,-h), vec2(w,-h), vec2(w,h), vec2(-w,h)], LINE_WIDTH_FAINT, outerCol, true);
    const w2 = w - .24, h2 = h - .24;
    drawLineList([vec2(-w2,-h2), vec2(w2,-h2), vec2(w2,h2), vec2(-w2,h2)], LINE_WIDTH_FAINT * .7, innerCol, true);
}

function gameRenderPost()
{
    if (!isPlaying() || inCabinet) return;

    const sh = rgb(0, 0, 0, .75);
    drawTextScreen(\`SCORE  \${score}\`, vec2(22, 34), 34, SPACE_ACCENT, 2, sh, 'left', 'Jost, sans-serif');
    drawTextScreen(\`LIVES  \${max(0,lives)}   ·   LEVEL  \${level}\`, vec2(22, 68), 22, RodaTheme.hex('#E6E9EF'), 2, sh, 'left', 'Jost, sans-serif');

    if (gameOver)
    {
        drawTextScreen('GAME OVER', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 - 30), 68, SPACE_ACCENT, 4, sh, 'center', 'Jost, sans-serif');
    }
    else if (!ship && respawnTimer.isSet() && respawnTimer.active())
    {
        drawTextScreen('GET READY', vec2(mainCanvasSize.x/2, mainCanvasSize.y/2 + 10), 48, RodaTheme.hex('#E6E9EF'), 3, sh, 'center', 'Jost, sans-serif');
    }
}

// ============================================================
// Startup
// ============================================================
`;

  return out.slice(0, grStart) + grReplace + out.slice(grEnd);
}
