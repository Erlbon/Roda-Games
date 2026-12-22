// Sokoban: steel walls, silver/slate floor, bevelled crates that turn green and gain a mark on a target, Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'hardshadow', color:'#fb3', motion:'jelly'},
`, '');

    out = between(out, `// Colors
const COLOR_WALL`, `// Game state`, `// Colors
const COLOR_TARGET = RodaTheme.live('danger');
const COLOR_BOX_ON_TARGET = RodaTheme.live('good');

`);

    out = between(out, `function drawBox(pos, onTarget)`, `///////////////////////////////////////////////////////////////////////////////
async function gameInit()`, `function drawBox(pos, onTarget)
{
    const color = onTarget ? COLOR_BOX_ON_TARGET : RodaTheme.hex(RodaTheme.palette().bricks[1]);
    const size = .85;

    RodaTheme.bevel(pos, vec2(size), color);

    // Inner cross pattern
    const lineColor = RodaTheme.shade(color, .7);
    drawRect(pos, vec2(size * .6, size * .12), lineColor);
    drawRect(pos, vec2(size * .12, size * .6), lineColor);

    // Checkmark if on target
    if (onTarget)
    {
        drawRect(pos, vec2(size * .3), rgb(1,1,1,.75), PI/4);
    }
}

function drawPlayer(pos)
{
    const size = .75;
    const bobOffset = RodaTheme.reducedMotion() ? 0 : sin(time * 4) * .03;
    const drawPos = pos.add(vec2(0, bobOffset));
    // phosphor's and slate's blue is 'info'; in Metal Light the steel blue accent stands further from the green crates
    const color = RodaTheme.color(RodaTheme.palette().isLight ? 'accent' : 'info');

    RodaTheme.disc(drawPos, size, color);

    // Face - eyes
    const eyeOffset = .15;
    const eyeSize = .14;
    const dark = RodaTheme.hex('#12171F');
    drawTile(drawPos.add(vec2(-eyeOffset, .1)), vec2(eyeSize), icons.circle, WHITE);
    drawTile(drawPos.add(vec2(eyeOffset, .1)), vec2(eyeSize), icons.circle, WHITE);
    drawTile(drawPos.add(vec2(-eyeOffset, .08)), vec2(eyeSize * .5), icons.circle, dark);
    drawTile(drawPos.add(vec2(eyeOffset, .08)), vec2(eyeSize * .5), icons.circle, dark);

    // Smile
    drawRect(drawPos.add(vec2(0, -.12)), vec2(.22, .06), dark);
}

function drawTarget(pos)
{
    const pulse = RodaTheme.reducedMotion() ? .5 : .5 + sin(time * 3) * .15;

    drawRect(pos, vec2(.34), COLOR_TARGET.scale(1, pulse), PI/4);
    drawRect(pos, vec2(.16), COLOR_TARGET, PI/4);
}

`);

    return between(out, `function gameRender()`, `///////////////////////////////////////////////////////////////////////////////
engineInit(`, `function gameRender()
{
    const light = RodaTheme.palette().isLight;
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, vec2(50), canvasClearColor);

    const floorCol = RodaTheme.color(light ? 'panel' : 'raisedBot');
    const wallCol = RodaTheme.color(RodaTheme.get() === 'phosphor' ? 'line' : 'lineBright');
    RodaTheme.frame(vec2(gridWidth / 2 - 0.5, gridHeight / 2 - 0.5), vec2(gridWidth, gridHeight).add(vec2(.3)));

    // Draw grid
    for (let y = 0; y < gridHeight; y++)
    {
        for (let x = 0; x < gridWidth; x++)
        {
            const pos = vec2(x, y);
            const tile = grid[y][x];

            // Draw floor for all non-empty tiles
            if (tile !== EMPTY && tile !== WALL)
                drawRect(pos, vec2(.96), floorCol);

            // Draw walls: a block with two courses of joints
            if (tile === WALL)
            {
                RodaTheme.bevel(pos, vec2(.98), wallCol, .1);
                const joint = RodaTheme.shade(wallCol, .72);
                drawRect(pos.add(vec2(0, .15)), vec2(.88, .03), joint);
                drawRect(pos.add(vec2(0, -.2)), vec2(.88, .03), joint);
            }

            // Draw targets
            if (tile === TARGET)
            {
                drawTarget(pos);
            }

            // Draw boxes
            if (tile === BOX)
            {
                drawBox(pos, false);
            }
            else if (tile === BOX_ON_TARGET)
            {
                drawTarget(pos); // Show target underneath
                drawBox(pos, true);
            }
        }
    }

    // Draw player
    drawPlayer(playerPos);
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    // UI - Level info
    const levelText = \`Level \${currentLevel + 1}/\${LEVELS.length}\`;
    RodaTheme.hud(levelText, vec2(20, 24), 28, RodaTheme.color('accent'), 'left');

    // Moves and pushes (stacked under level, top-left)
    const statsText = \`Moves: \${moves}  Pushes: \${pushes}\`;
    RodaTheme.hud(statsText, vec2(20, 56), 22, RodaTheme.color('text'), 'left');

    // Controls hint
    const controlsText = 'Arrows/WASD: Move | Z/U: Undo | R: Restart | N/P: Skip';
    RodaTheme.hud(controlsText, vec2(mainCanvasSize.x / 2, mainCanvasSize.y - 20), 18, RodaTheme.color('muted'));

    // Level complete message
    if (levelComplete)
    {
        // Veil over the board
        drawRect(cameraPos, vec2(100), RodaTheme.color('bg', .8));

        // Victory message
        const isLastLevel = currentLevel >= LEVELS.length - 1;

        if (isLastLevel)
        {
            RodaTheme.hud('CONGRATULATIONS!', vec2(mainCanvasSize.x / 2, mainCanvasSize.y / 2 - 40), 52);
            RodaTheme.hud('You completed all levels!', vec2(mainCanvasSize.x / 2, mainCanvasSize.y / 2 + 20), 32, RodaTheme.color('text'));
        }
        else
        {
            RodaTheme.hud('LEVEL COMPLETE!', vec2(mainCanvasSize.x / 2, mainCanvasSize.y / 2 - 30), 48, RodaTheme.color('good'));
            RodaTheme.hud(\`Moves: \${moves}  Pushes: \${pushes}\`, vec2(mainCanvasSize.x / 2, mainCanvasSize.y / 2 + 20), 28, RodaTheme.color('text'));
        }

        if (messageTimer > 1.0)
        {
            if (RodaTheme.reducedMotion() || sin(time * 5) > 0)
            {
                const nextText = isLastLevel ? 'Click or Space to play again' : 'Click or Space for next level';
                RodaTheme.hud(nextText, vec2(mainCanvasSize.x / 2, mainCanvasSize.y / 2 + 70), 24, RodaTheme.color('muted'));
            }
        }
    }
}

`);
}
