// Minesweeper: East-Delta dark walnut & Deco double-rule frame, brushed slate/steel raised tiles,
// sunken wells once revealed, glossy metallic naval mines with specular shine, crisp Jost numbers & HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'hardshadow', color:'#f00', motion:'wave'},
`, '');

    return between(out, `function gameRender()`, `///////////////////////////////////////////////////////////////////////////////
// Startup LittleJS Engine`, `let msFrameTile = null, msTileUp = null, msMineTile = null;
function bakeMinesSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    msFrameTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.75, seed: 211, bevel: false, sheen: 0.22,
        }));
        RodaMaterials.strokeDecoRule(ctx, 8, 8, S - 16, S - 16, wood.trim, 2.2, 5, 1.0);
    }, 'minesweeper walnut frame');

    msTileUp = drawToTexture(1, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintBrushedMetal(ctx, 0, 0, S, S, {
            base: light ? '#D7DCE3' : '#2D374A', seed: 37, strength: 10, sheen: 0.22,
        });
        // Crisp 3D raised bevel
        ctx.fillStyle = light ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(0, 0, S, 36);
        ctx.fillRect(0, 0, 36, S);
        ctx.fillStyle = light ? 'rgba(29,35,48,0.28)' : 'rgba(0,0,0,0.48)';
        ctx.fillRect(0, S - 36, S, 36);
        ctx.fillRect(S - 36, 0, 36, S);
        ctx.strokeStyle = light ? 'rgba(29,35,48,0.25)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 8;
        ctx.strokeRect(40, 40, S - 80, S - 80);
    }, 'raised metal tile');

    msMineTile = drawToTexture(2, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2;
        const R = DRAW_SIZE * 0.26;
        // 8 radial naval mine spikes
        ctx.strokeStyle = '#141922';
        ctx.lineWidth = DRAW_SIZE * 0.055;
        ctx.lineCap = 'round';
        for (let a = 0; a < 8; a++) {
            const ang = a * PI / 4;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + cos(ang) * R * 1.52, cy + sin(ang) * R * 1.52);
            ctx.stroke();
        }
        const g = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.08, cx, cy, R * 1.05);
        g.addColorStop(0.0, '#78849A');
        g.addColorStop(0.38, '#282F3D');
        g.addColorStop(1.0, '#0B0E14');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.arc(cx - R * 0.30, cy - R * 0.30, R * 0.22, 0, PI * 2);
        ctx.fill();
    }, 'glossy naval mine');
}

function ensureMinesSprites() {
    if (!msFrameTile) {
        bakeMinesSprites();
        RodaTheme.onChange(bakeMinesSprites);
        RodaMaterials.loadWoodPhotos(bakeMinesSprites);
    }
}

const MS_NUM_COLORS = {
    tactile:  ['', '#2255A4', '#2C7A3F', '#B02A2A', '#3B2F7E', '#853B19', '#1F7A8C', '#1D2330', '#5A616C'],
    deco:     ['', '#6AA8F5', '#55CC92', '#EB6B6B', '#B084EB', '#E8A33D', '#4CC2D9', '#E6E9EF', '#9AA4B5'],
    phosphor: ['', '#2CE6FF', '#9BFF47', '#FF3E9D', '#C06CFF', '#FFD147', '#45D9C4', '#E8F4FF', '#7BA8C7'],
};

function gameRender()
{
    ensureMinesSprites();
    const light = RodaTheme.palette().isLight;
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, getCameraSize(), canvasClearColor);

    const frameSize = boardSize.add(vec2(1.0));
    drawRect(vec2(0.08, -0.14), frameSize.add(vec2(0.18)), rgb(0, 0, 0, 0.34));
    drawTile(vec2(0, 0), frameSize, msFrameTile);
    drawRect(vec2(0, 0), boardSize.add(vec2(0.08)), RodaTheme.color(light ? 'lineBright' : 'sunken'));

    const openCol = RodaTheme.color(light ? 'panel' : 'sunken');
    const numPal = MS_NUM_COLORS[RodaTheme.get()] || MS_NUM_COLORS.tactile;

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
            drawTile(pos, s, msTileUp);

            if (isFlag)
            {
                const poleX = -.12;
                const pole  = RodaTheme.color('text');
                const red   = RodaTheme.color('danger');
                drawLine(pos.add(vec2(poleX,-.3)), pos.add(vec2(poleX,.32)), .07, pole);
                drawPoly([
                    vec2(-.28,-.32), vec2(.28,-.32),
                    vec2(.16,-.22),  vec2(-.16,-.22),
                ], pole, 0, pole, pos);
                drawPoly([
                    vec2(poleX,.32), vec2(.28,.14), vec2(poleX,-.04),
                ], red, .04, RodaTheme.shade(red, .6), pos);
            }
        }
        else
        {
            drawRect(pos, s, openCol);
            drawRect(pos.add(vec2(0, s.y * 0.46)), vec2(s.x, 0.04), rgb(0, 0, 0, light ? 0.08 : 0.25));

            if ((revealAll || gameOver) && isMine)
            {
                drawRect(pos, s, RodaTheme.color('danger', 0.28));
                drawTile(pos, vec2(cellSize * 0.92), msMineTile);
            }
            else if (!isMine)
            {
                const n = nums[i];
                if (n)
                    drawText(''+n, pos, .7, RodaTheme.hex(numPal[n] || '#FFFFFF'), 0, BLACK, 'center', RodaTheme.font, '700');
            }
        }
    }

    // hover highlight
    const c = pickCellFromMouse();
    if (c && isPlaying() && !gameOver && !gameWon)
        drawRect(cellCenter(c.x,c.y), vec2(cellSize).scale(.95), RodaTheme.color('accent', .24));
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
    const over = (text, y, size, col) => drawTextScreen(text, vec2(mainCanvasSize.x/2, y), size, col,
        size/4, RodaTheme.color('panel'), 'center', RodaTheme.font, '600');

    over(\`Mines: \${minesLeft}   Time: \${t|0}s\`, top, 28, RodaTheme.color('text'));

    if (gameOver)
        over('BOOM!', mainCanvasSize.y-60, 52, RodaTheme.color('danger'));

    if (gameWon)
    {
        over('You win! Press R to play again.', mainCanvasSize.y-60, 52, RodaTheme.color('good'));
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
