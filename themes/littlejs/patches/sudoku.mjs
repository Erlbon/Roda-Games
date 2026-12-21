// Sudoku: Deco-framed board, raised silver/slate number pad, Jost. Givens stay bold on a darker cell.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'outline', color:'#8af'},
`, '');
    out = swap(out, `        submitBest: false, // per-difficulty best handled above`, `        submitBest: false, // per-difficulty best handled above
        titleFx: null,`);

    return between(out, `function gameRender()`, `///////////////////////////////////////////////////////////////////////////////
engineInit(`, `function gameRender()
{
    const light = RodaTheme.palette().isLight;
    const rm = RodaTheme.reducedMotion();
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, getCameraSize(), canvasClearColor);

    const gridC = vec2(0, GRID_Y);
    RodaTheme.frame(gridC, vec2(9 * CS));

    const selVal = selected >= 0 ? val[selected] : 0;

    // cell backgrounds + highlights
    for (let i = 0; i < 81; i++)
    {
        const pos = cellCenter(i);
        const bg = fixed[i] ? RodaTheme.color(light ? 'raisedBot' : 'raisedTop')
            : RodaTheme.color(light ? 'panel' : 'sunken');
        drawRect(pos, vec2(0.97), bg);

        if (showHighlights && selVal && val[i] === selVal)
            drawRect(pos, vec2(0.97), RodaTheme.color('good', 0.36));  // same-number

        if (showHighlights && selected >= 0 && arePeers(i, selected))
            drawRect(pos, vec2(0.97), RodaTheme.color('accent', 0.14)); // peer tint
    }

    // selection (pulsing)
    if (selected >= 0)
    {
        const pulse = rm ? 0.45 : 0.42 + 0.12 * sin(nowTime() * 6);
        drawRect(cellCenter(selected), vec2(0.97), RodaTheme.color('accent', pulse));
    }

    // grid lines (thick every 3)
    for (let k = 0; k <= 9; k++)
    {
        const th = (k % 3 === 0) ? 0.09 : 0.03;
        const col = (k % 3 === 0) ? RodaTheme.color(light ? 'muted' : 'lineBright')
            : RodaTheme.color(light ? 'lineBright' : 'line');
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
    // the status lines lie over the board, so they get a solid rim
    const over = (text, y, size, col) => drawTextScreen(text, vec2(mainCanvasSize.x / 2, y), size, col,
        7, RodaTheme.color('panel'), 'center', RodaTheme.font, '600');
    over(line, 46, 32, RodaTheme.color('text'));

    if (notesMode)
        over('NOTES ON', 84, 24, RodaTheme.color('accent'));

    over('1-9 PLACE   N NOTES   H HINT   R NEW', mainCanvasSize.y - 28, 20, RodaTheme.color('muted'));
}

`);
}
