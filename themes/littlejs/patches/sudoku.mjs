// Sudoku: East-Delta dark walnut & Deco double-rule frame, linen-textured porcelain/slate grid,
// crisp brass/steel 3x3 dividers, glossy bevelled number-pad keys, Jost typography.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'outline', color:'#8af'},
`, '');
    out = swap(out, `<script src="../templates/engineLoader.js`, `<script src="../templates/textureGenerator.js"></script>\n<script src="../templates/engineLoader.js`);
    out = swap(out, `        submitBest: false, // per-difficulty best handled above`, `        submitBest: false, // per-difficulty best handled above
        titleFx: null,`);

    return between(out, `function gameRender()`, `///////////////////////////////////////////////////////////////////////////////
engineInit(`, `let sdkBoardTile = null;
function bakeSudokuSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    sdkBoardTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.05);
        const inner = S - pad * 2;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 223, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.0);
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(pad - 3, pad - 3, inner + 6, inner + 6);

        // Linen-textured porcelain / slate sheet inside the walnut tray
        ctx.fillStyle = light ? '#F8F8FA' : '#141A26';
        ctx.fillRect(pad, pad, inner, inner);
        RodaMaterials.paintLinenOverlay(ctx, pad, pad, inner, inner, light ? 0.032 : 0.05);
    }, 'sudoku walnut and linen board');
}

function ensureSudokuSprites() {
    if (!sdkBoardTile) {
        bakeSudokuSprites();
        RodaTheme.onChange(bakeSudokuSprites);
        RodaMaterials.loadWoodPhotos(bakeSudokuSprites);
    }
}

function gameRender()
{
    ensureSudokuSprites();
    const light = RodaTheme.palette().isLight;
    const rm = RodaTheme.reducedMotion();
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, getCameraSize(), canvasClearColor);

    const gridC = vec2(0, GRID_Y);
    const fullSpan = (9 * CS) / (1 - 0.10);
    drawRect(gridC.add(vec2(0.08, -0.14)), vec2(fullSpan + 0.16), rgb(0, 0, 0, 0.34));
    drawTile(gridC, vec2(fullSpan), sdkBoardTile);

    const selVal = selected >= 0 ? val[selected] : 0;

    // cell backgrounds + highlights
    for (let i = 0; i < 81; i++)
    {
        const pos = cellCenter(i);
        if (fixed[i])
            drawRect(pos, vec2(0.96), RodaTheme.color(light ? 'raisedBot' : 'raisedTop', light ? 0.45 : 0.55));

        if (showHighlights && selVal && val[i] === selVal)
            drawRect(pos, vec2(0.96), RodaTheme.color('good', 0.32));

        if (showHighlights && selected >= 0 && arePeers(i, selected))
            drawRect(pos, vec2(0.96), RodaTheme.color('accent', 0.13));
    }

    // selection (pulsing)
    if (selected >= 0)
    {
        const pulse = rm ? 0.42 : 0.38 + 0.12 * sin(nowTime() * 6);
        drawRect(cellCenter(selected), vec2(0.96), RodaTheme.color('accent', pulse));
    }

    // grid lines (thick metallic/walnut every 3)
    for (let k = 0; k <= 9; k++)
    {
        const th = (k % 3 === 0) ? 0.085 : 0.028;
        const col = (k % 3 === 0)
            ? RodaTheme.color(light ? 'text' : 'accent', light ? 0.72 : 0.78)
            : RodaTheme.color(light ? 'lineBright' : 'line', 0.7);
        const o = -4.5 + k;
        drawLine(vec2(o, GRID_Y - 4.5), vec2(o, GRID_Y + 4.5), th, col);
        drawLine(vec2(-4.5, GRID_Y + o), vec2(4.5, GRID_Y + o), th, col);
    }

    // numbers + notes
    for (let i = 0; i < 81; i++)
    {
        const pos = cellCenter(i);
        if (val[i])
        {
            const conflict = showConflicts && isConflict(i);
            const col = RodaTheme.color(conflict ? 'danger' : fixed[i] ? 'text' : 'info');
            drawText('' + val[i], pos, 0.8, col, 0, BLACK, 'center', RodaTheme.font, fixed[i] ? '700' : '400');
        }
        else if (notes[i])
        {
            for (let d = 1; d <= 9; d++)
                if (notes[i] & (1 << d))
                {
                    const sc = (d - 1) % 3, sr = (d - 1) / 3 | 0;
                    drawText('' + d, pos.add(vec2((sc - 1) * 0.28, (1 - sr) * 0.28)),
                        0.26, RodaTheme.color('muted'));
                }
        }
    }

    // number pad (only while playing)
    if (isPlaying())
    {
        for (const b of getPad())
        {
            const disabled = b.kind === 'hint' && difficulty === 'hard';
            const active = b.kind === 'notes' && notesMode;
            const hover = !disabled && isOverlapping(mousePos, vec2(0.01), b.pos, b.size) && !solved;
            if (disabled)
                drawRect(b.pos, b.size.scale(0.92), RodaTheme.color('sunken'));
            else
                RodaTheme.bevel(b.pos, b.size.scale(0.96),
                    RodaTheme.color(active ? 'accent' : hover ? 'lineBright' : light ? 'panel' : 'raisedTop'), 0.1);
            drawText(b.label, b.pos, b.kind === 'num' ? 0.66 : 0.38,
                disabled ? RodaTheme.color('muted', 0.6) : RodaTheme.color(active ? 'bg' : 'text'),
                0, BLACK, 'center', RodaTheme.font, '600');
        }
    }

    // solve flash
    const ft = nowTime() - flashT;
    if (ft >= 0 && ft < 0.5 && !rm)
        drawRect(cameraPos, getCameraSize(), RodaTheme.color('accentHi', (0.5 - ft) / 0.5 * 0.6));
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    if (!isPlaying()) return;

    const t = (solved ? endTime : nowTime()) - startTime;
    const line = difficulty.toUpperCase() + '    ' + fmtTime(t) +
        (mistakes ? '    X ' + mistakes : '');
    const over = (text, y, size, col) => drawTextScreen(text, vec2(mainCanvasSize.x / 2, y), size, col,
        7, RodaTheme.color('panel'), 'center', RodaTheme.font, '600');
    over(line, 46, 32, RodaTheme.color('text'));

    if (notesMode)
        over('NOTES ON', 84, 24, RodaTheme.color('accent'));

    over('1-9 PLACE   N NOTES   H HINT   R NEW', mainCanvasSize.y - 28, 20, RodaTheme.color('muted'));
}

`);
}
