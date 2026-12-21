// Pilot visual upgrade for LittleJS 2048:
// Dual/triple Roda looks (Deco, Metal Light, Phosphor), chamfered/bevelled
// material-graded tiles, double-line Deco board housing, clean Jost numerals,
// reduced-motion-safe merge glow & HUD.
export default function (html) {
  const startMarker = 'function tileFillColor(v)';
  const endMarker = 'engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);';
  const i0 = html.indexOf(startMarker);
  const i1 = html.indexOf(endMarker);
  if (i0 < 0 || i1 < 0) throw new Error('2048.html render markers not found');

  const replacement = `const RODA_2048_TILES = {
    deco: {
        2:    ['#29344A','#1D2536','#E6E9EF'],
        4:    ['#32405B','#232E43','#E6E9EF'],
        8:    ['#365A73','#243F54','#E6E9EF'],
        16:   ['#3C7366','#274E45','#E6E9EF'],
        32:   ['#755C35','#523F23','#F7E7C8'],
        64:   ['#A3682D','#73471B','#FFF5E4'],
        128:  ['#C47729','#8D5216','#FFF8EB'],
        256:  ['#D9892C','#9C5D17','#FFF9EE'],
        512:  ['#E8A33D','#AD721E','#12171F'],
        1024: ['#F2B857','#BD8426','#12171F'],
        2048: ['#F9CF7E','#C98722','#12171F'],
    },
    tactile: {
        2:    ['#FFFFFF','#E4E6EA','#1D2330'],
        4:    ['#E6EBF2','#CBD4E0','#1D2330'],
        8:    ['#B9CADF','#96AECA','#1D2330'],
        16:   ['#7D9CC0','#5E7FA6','#FFFFFF'],
        32:   ['#4A719C','#365880','#FFFFFF'],
        64:   ['#2F4C6C','#203750','#FFFFFF'],
        128:  ['#1F7A8C','#155866','#FFFFFF'],
        256:  ['#3F7D2E','#2C5A20','#FFFFFF'],
        512:  ['#6A4C86','#4B3461','#FFFFFF'],
        1024: ['#9B2D2D','#711E1E','#FFFFFF'],
        2048: ['#A97B14','#7C590A','#FFFFFF'],
    },
    phosphor: {
        2:    ['#15223C','#0D1528','#7BA8C7'],
        4:    ['#1B3157','#101F3B','#2CE6FF'],
        8:    ['#12425A','#0A2838','#2CE6FF'],
        16:   ['#1A4E3C','#0E3024','#9BFF47'],
        32:   ['#4A3A14','#2E230A','#FFD147'],
        64:   ['#5E1E46','#3A102B','#FF8EC6'],
        128:  ['#731950','#480E31','#FF3E9D'],
        256:  ['#4B2475','#2D144A','#D49BFF'],
        512:  ['#166A78','#0B404A','#8AF3FF'],
        1024: ['#8A6214','#573C0A','#FFE484'],
        2048: ['#2CE6FF','#0C7E96','#07090F'],
    },
};

function roda2048TileColors(v)
{
    const theme = window.RodaTheme ? RodaTheme.get() : 'deco';
    const map = RODA_2048_TILES[theme] || RODA_2048_TILES.deco;
    return map[v] || map[2048];
}

function tileFillColor(v)
{
    const pair = roda2048TileColors(v);
    return RodaTheme.hex(pair[0]);
}

function tileTextColor(v)
{
    const pair = roda2048TileColors(v);
    return RodaTheme.hex(pair[2]);
}

function drawDecoTile(c, size, topHex, botHex, borderHex, isHigh)
{
    const top = RodaTheme.hex(topHex);
    const bot = RodaTheme.hex(botHex);
    const border = RodaTheme.hex(borderHex);
    const th = RodaTheme.palette();
    // Outer frame + subtle ground shadow
    drawRect(c.add(vec2(0, -.03)), size.add(vec2(.04)), th.isLight ? rgb(.13,.11,.10,.16) : rgb(0,0,0,.42));
    drawRect(c, size, border);
    const inner = size.subtract(vec2(.06));
    drawRect(c, inner, bot);
    // Top-lit upper half sheen
    drawRect(c.add(vec2(0, inner.y * .18)), vec2(inner.x, inner.y * .62), top);
    // Crisp top bevel edge
    drawRect(c.add(vec2(0, inner.y * .46)), vec2(inner.x - .08, .035), th.isLight ? rgb(1,1,1,.72) : rgb(1,1,1,.22));
    // Subtle corner accent ticks for 256+ tiles
    if (isHigh)
    {
        const acc = RodaTheme.color('accentHi', .7);
        drawRect(c.add(vec2(0, -inner.y * .44)), vec2(inner.x * .42, .03), acc);
    }
}

function gameRender()
{
    const th = RodaTheme.palette();
    const bgCol = RodaTheme.color('bg');
    canvasClearColor = bgCol;
    drawRect(cameraPos, vec2(200), bgCol);

    const boardSize = boardWorldSize();
    // Outer Roda Deco double-line housing
    RodaTheme.frame(vec2(0, 0), vec2(boardSize), RodaTheme.color('panel'), [.24, .16, .08]);

    // Recessed cell wells
    const wellCol = RodaTheme.color('sunken');
    const wellRim = RodaTheme.color('line', .45);
    for (let y = 0; y < GRID; ++y)
    for (let x = 0; x < GRID; ++x)
    {
        const wc = cellCenterWorld(x, y);
        drawRect(wc, vec2(CELL_SIZE * .95), wellRim);
        drawRect(wc, vec2(CELL_SIZE * .91), wellCol);
    }

    const rm = RodaTheme.reducedMotion();
    const sorted = tiles.slice().sort((a, b) => (a.dying ? 0 : 1) - (b.dying ? 0 : 1));
    for (const t of sorted)
    {
        const c = cellCenterWorld(t.ax, t.ay);

        let scale = 1;
        if (t.spawnT > 0)
            scale = rm ? 1 : smoothStep(1 - t.spawnT / SPAWN_TIME);
        if (t.mergeT > 0 && !rm)
            scale *= 1 + .16 * (t.mergeT / MERGE_POP_TIME);

        const size = vec2(CELL_SIZE * .90 * scale);
        const [topHex, botHex, fgHex] = roda2048TileColors(t.shownValue);
        const borderHex = t.shownValue >= 256 ? th.accent : th.line;
        if (t.mergeT > 0 && !rm)
        {
            const a = (t.mergeT / MERGE_POP_TIME) * .35;
            drawRect(c, size.scale(1.12), RodaTheme.color('accent', a));
        }
        drawDecoTile(c, size, topHex, botHex, borderHex, t.shownValue >= 256);

        if (scale > .35)
        {
            const digits = ('' + t.shownValue).length;
            const textSize = clamp(.48 - .065 * (digits - 1), .23, .48) * scale;
            drawText(
                '' + t.shownValue,
                c.add(vec2(0, -textSize * .04)),
                textSize,
                RodaTheme.hex(fgHex),
                0,
                undefined,
                'center',
                'Jost, sans-serif'
            );
        }
    }
}

///////////////////////////////////////////////////////////////////////////////
function gameRenderPost()
{
    if (!isPlaying()) return;

    const th = RodaTheme.palette();
    const x = 28;
    const shadow = th.isLight ? rgb(1, 1, 1, .6) : rgb(0, 0, 0, .65);
    drawTextScreen('SCORE  ' + score, vec2(x, 48), 38, RodaTheme.color('accent'), 2, shadow, 'left', 'Jost, sans-serif');
    const best = getBestScore();
    if (best)
        drawTextScreen('BEST  ' + best, vec2(x, 84), 22, RodaTheme.color('muted'), 1, shadow, 'left', 'Jost, sans-serif');
}

///////////////////////////////////////////////////////////////////////////////
`;

  return html.slice(0, i0) + replacement + html.slice(i1);
}
