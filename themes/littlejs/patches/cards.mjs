// Shared deck for FreeCell and Klondike: light faces with a fine inner rule, Jost ranks, a double-ruled lozenge back,
// Deco slots and the look's green felt. Red and black suits stay red and near-black in every look.
export default function (js, { swap, between }) {
    let out = swap(js, `// Defaults match games/freecell.html's original look.`, `// Colours default to the current Roda look.`);
    out = between(out, `const _CARD_DEFAULT_RED`, `// Glyph layout in world units`, `// The palette has no card faces.
const RODA_CARD = {
    deco:     { face: '#E9ECF2', edge: '#4E5E7C', rule: '#9AA4B5', red: '#BE1E2D', black: '#12171F', back: '#1B2232', trim: '#E8A33D' },
    tactile:  { face: '#FFFFFF', edge: '#5A616C', rule: '#AEB3BB', red: '#C01F2B', black: '#1D2330', back: '#3C5F86', trim: '#F0F1F3' },
    phosphor: { face: '#DCEBF7', edge: '#2CE6FF', rule: '#7BA8C7', red: '#C9102F', black: '#07090F', back: '#0C1221', trim: '#2CE6FF' },
};
const RODA_FELT = RodaTheme.live('felt');
const _CARD_DEFAULT_RED   = new Color;
const _CARD_DEFAULT_BLACK = new Color;

`);
    out = between(out, `    _cardSprites = { ranks: [], suits: [], bg: null, tint: null, back: null };`, `// Draws a face-up card.`, `    const paint = () =>
    {
        const look = RODA_CARD[RodaTheme.get()];
        _CARD_DEFAULT_RED.setHex(look.red);
        _CARD_DEFAULT_BLACK.setHex(look.black);

        _cardSprites = { ranks: [], suits: [], bg: null, tint: null, back: null };
        for (let i = 0; i < 13; ++i)
            _cardSprites.ranks.push(drawToTexture(i,
                _cardPaint(_paintRankTile(rankLabels[i])), 'card rank ' + rankLabels[i]));
        for (let i = 0; i < 4; ++i)
            _cardSprites.suits.push(drawToTexture(16 + i,
                _cardPaint(_paintSuitTile(suitGlyphs[i])), 'card suit ' + suitGlyphs[i]));
        _cardSprites.bg = drawToTexture(24, _cardPaint(_paintCardBg),
            'card front, rounded white rectangle with thin dark border');
        _cardSprites.tint = drawToTexture(25, _cardPaint(_paintTintShape),
            'card-shaped solid-white silhouette for tint overlays');
        _cardSprites.back = drawToTexture(26, _cardPaint(paintBack),
            'card back design');

        // De-halo the white tiles (ranks, suits, tint mask) but keep the card
        // front (24) and back (26) — those have intentional dark/coloured art.
        whitenAtlasAlpha([24, 26]);
    };
    paint();
    RodaTheme.onChange(paint);
    // The ranks are baked into the atlas, so paint them again once Jost has loaded.
    document.fonts.load('700 200px Jost').then(paint);
}

`);
    out = swap(out, `ctx.font = 'bold ' + size + 'px sans-serif';`, `ctx.font = 'bold ' + size + 'px ' + RodaTheme.font;`);
    out = between(out, `function _paintCardBg(ctx)`, `function _paintTintShape(ctx)`, `function _paintCardBg(ctx)
{
    const look = RODA_CARD[RodaTheme.get()];
    const r = 14;
    const o = _CARD_INSET, s = _CARD_SILH_PX;
    ctx.fillStyle = look.edge;
    _cardRoundedRect(ctx, o, o, s, s, r);
    ctx.fill();
    ctx.fillStyle = look.face;
    _cardRoundedRect(ctx, o + 4, o + 4, s - 8, s - 8, r - 2);
    ctx.fill();
    ctx.strokeStyle = look.rule;
    ctx.lineWidth = 2;
    _cardRoundedRect(ctx, o + 9, o + 7, s - 18, s - 14, r - 6);
    ctx.stroke();
}

`);
    out = between(out, `function _paintDefaultCardBack(ctx)`, `function _cardRoundedRect(`, `function _paintDefaultCardBack(ctx)
{
    const look = RODA_CARD[RodaTheme.get()];
    const r = 14;
    const o = _CARD_INSET, s = _CARD_SILH_PX, mid = o + s / 2;
    ctx.fillStyle = look.edge;
    _cardRoundedRect(ctx, o, o, s, s, r);
    ctx.fill();
    ctx.fillStyle = look.back;
    _cardRoundedRect(ctx, o + 4, o + 4, s - 8, s - 8, r - 2);
    ctx.fill();

    ctx.save();
    _cardRoundedRect(ctx, o + 24, o + 24, s - 48, s - 48, r - 8);
    ctx.clip();
    ctx.strokeStyle = look.trim;
    ctx.globalAlpha = .35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = -_CARD_TILE_PX; i < _CARD_TILE_PX * 2; i += 27)
    {
        ctx.moveTo(i, 0);                ctx.lineTo(i + _CARD_TILE_PX, _CARD_TILE_PX);
        ctx.moveTo(i, _CARD_TILE_PX);    ctx.lineTo(i + _CARD_TILE_PX, 0);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = look.trim;
    ctx.lineWidth = 4;
    _cardRoundedRect(ctx, o + 14, o + 12, s - 28, s - 24, r - 6);
    ctx.stroke();
    ctx.lineWidth = 2;
    _cardRoundedRect(ctx, o + 23, o + 21, s - 46, s - 42, r - 8);
    ctx.stroke();

    // central lozenge
    ctx.fillStyle = look.back;
    ctx.beginPath();
    ctx.moveTo(mid, mid - 46);
    ctx.lineTo(mid + 40, mid);
    ctx.lineTo(mid, mid + 46);
    ctx.lineTo(mid - 40, mid);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();
}

`);
    return between(out, `// Draws a faint empty-slot outline`, `// Clears finished tweens.`, `// Draws an empty-slot outline at \`pos\`. A foundation (\`foundation = true\`) has a double accent rule and a
// four-suit marker; a free cell or tableau slot has a single plain rule.
function drawCardSlot(pos, foundation = false)
{
    const rule = (inset, stroke, t) =>
    {
        const w = CARD_SIZE.x - inset, h = CARD_SIZE.y - inset;
        drawRect(vec2(pos.x, pos.y + h/2), vec2(w + t, t), stroke);
        drawRect(vec2(pos.x, pos.y - h/2), vec2(w + t, t), stroke);
        drawRect(vec2(pos.x - w/2, pos.y), vec2(t, h - t), stroke);
        drawRect(vec2(pos.x + w/2, pos.y), vec2(t, h - t), stroke);
    };

    if (foundation)
    {
        drawRect(pos, CARD_SIZE, RodaTheme.color('accent', .14));
        rule(0, RodaTheme.color('accent'), .18);
        rule(.7, RodaTheme.color('accent', .8), .08);

        // Faint 2×2 cluster of the four suit pips — the classic "build all
        // four suits here" marker. Needs the atlas; skip if not built yet.
        if (_cardSprites)
        {
            const pipColor = RodaTheme.color('text', .18);
            const dx = CARD_SIZE.x * 0.19, dy = CARD_SIZE.y * 0.19;
            const ps = vec2(2);
            drawTile(pos.add(vec2(-dx,  dy)), ps, _cardSprites.suits[0], pipColor);
            drawTile(pos.add(vec2( dx,  dy)), ps, _cardSprites.suits[1], pipColor);
            drawTile(pos.add(vec2(-dx, -dy)), ps, _cardSprites.suits[2], pipColor);
            drawTile(pos.add(vec2( dx, -dy)), ps, _cardSprites.suits[3], pipColor);
        }
        return;
    }

    drawRect(pos, CARD_SIZE, rgb(0, 0, 0, RodaTheme.palette().isLight ? .08 : .25));
    rule(0, RodaTheme.color('text', .35), .1);
}

`);
}
