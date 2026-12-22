// Minesweeper: Deco-framed field of raised silver/slate tiles, flat once opened, Jost numbers and HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'hardshadow', color:'#f00', motion:'wave'},
`, '');

    return between(out, `function gameRender()`, `///////////////////////////////////////////////////////////////////////////////
// Startup LittleJS Engine`, `function gameRender()
{
    const light = RodaTheme.palette().isLight;
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, getCameraSize(), canvasClearColor);

    // the frame's fill shows through the gaps between cells as grid lines
    RodaTheme.frame(vec2(0,0), boardSize, RodaTheme.color('line'));

    const closedCol = RodaTheme.color(light ? 'line' : 'raisedTop');
    const openCol = RodaTheme.color(light ? 'panel' : 'sunken');

    // draw cells
    for (let y=0; y<boardH; y++)
    for (let x=0; x<boardW; x++)
    {
        const i = idx(x,y);
        const pos = cellCenter(x,y);
        const s = vec2(cellSize).scale(.95);

        const isRevealed = !!revealed[i];
        const isMine = !!mines[i];
        const isFlag = !!flagged[i];

        if (!isRevealed)
        {
            // hidden
            RodaTheme.bevel(pos, s, closedCol, .12);

            if (isFlag)
            {
                // Classic minesweeper flag: pole + base, filled red pennant.
                const poleX = -.12;
                const pole  = RodaTheme.color('text');
                const red   = RodaTheme.color('danger');
                // pole
                drawLine(pos.add(vec2(poleX,-.3)), pos.add(vec2(poleX,.32)), .07, pole);
                // base (small trapezoid drawn as a poly so it has a tapered top)
                drawPoly([
                    vec2(-.28,-.32), vec2(.28,-.32),
                    vec2(.16,-.22),  vec2(-.16,-.22),
                ], pole, 0, pole, pos);
                // pennant — filled right-triangle pointing right off the pole top
                drawPoly([
                    vec2(poleX,.32), vec2(.28,.14), vec2(poleX,-.04),
                ], red, .04, RodaTheme.shade(red, .6), pos);
            }
        }
        else
        {
            // revealed
            drawRect(pos, s, openCol);

            if ((revealAll || gameOver) && isMine)
            {
                drawTile(pos, vec2(.62), icons.circle, RodaTheme.color('danger'));
                drawTile(pos, vec2(.24), icons.circle, RodaTheme.color('text'));
            }
            else if (!isMine)
            {
                const n = nums[i];
                if (n)
                    drawText(''+n, pos, .7, RodaTheme.color('text'), 0, BLACK, 'center', RodaTheme.font, '700');
            }
        }
    }

    // hover highlight
    const c = pickCellFromMouse();
    if (c && isPlaying() && !gameOver && !gameWon)
        drawRect(cellCenter(c.x,c.y), vec2(cellSize).scale(.95), RodaTheme.color('accent', .25));
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    if (!isPlaying()) return;

    const flagsUsed = flagged.reduce((a,b)=>a+b,0);
    const minesLeft = max(0, mineCount - flagsUsed);
    const now = nowTime();
    const t = (gameOver || gameWon) ? (endTime - startTime) : (now - startTime);

    const top = 46;

    // these lines lie over the board, so they get a solid rim
    const over = (text, y, size, col) => drawTextScreen(text, vec2(mainCanvasSize.x/2, y), size, col,
        size/4, RodaTheme.color('panel'), 'center', RodaTheme.font, '600');

    over(\`Mines: \${minesLeft}   Time: \${t|0}s\`, top, 28, RodaTheme.color('text'));

    if (gameOver)
        over('BOOM!', mainCanvasSize.y-60, 52, RodaTheme.color('danger'));

    if (gameWon)
    {
        over('You win! Press R to play again.', mainCanvasSize.y-60, 52, RodaTheme.color('good'));

        // Surface either NEW BEST! or current best.
        const seconds = ceil(endTime - startTime);
        const best = getBestTime(difficulty);
        const line = newBest
            ? \`NEW BEST! \${seconds}s on \${difficulty.toUpperCase()}\`
            : \`\${seconds}s — best \${best}s\`;
        over(line, mainCanvasSize.y-110, 32, RodaTheme.color(newBest ? 'accent' : 'muted'));
    }
}

`);
}
