// Shared 1920s Art Deco playing deck for FreeCell and Klondike:
// linen-textured porcelain card stock, refined geometric Art Deco borders & notches,
// Cairo / Roda Island sunburst-fan card back with metallic foil trim, woven baize felt table tile,
// and double-ruled foundation plaques.
export default function (js, { swap, between }) {
    let out = swap(js, `// Defaults match games/freecell.html's original look.`, `// Colours default to the current Roda look.`);
    out = between(out, `const _CARD_DEFAULT_RED`, `// Glyph layout in world units`, `const RODA_CARD = {
    deco: {
        face: '#F7F3EA', faceLo: '#E5DCCB', edge: '#4E5E7C', rule: '#B89352',
        red: '#B81D2A', black: '#151B24',
        back: '#182235', backLo: '#0D131F', trim: '#E8A33D', trimHi: '#FCE29B',
        felt: '#1A4236',
    },
    tactile: {
        face: '#FFFFFF', faceLo: '#EAECEF', edge: '#697382', rule: '#8E99A8',
        red: '#B51F2B', black: '#1D2330',
        back: '#2B4C73', backLo: '#1B314D', trim: '#D6DEE8', trimHi: '#FFFFFF',
        felt: '#2E6352',
    },
    phosphor: {
        face: '#E3F0FA', faceLo: '#C3D7E8', edge: '#2CE6FF', rule: '#4E8FB0',
        red: '#C81337', black: '#070B12',
        back: '#0B1324', backLo: '#050810', trim: '#2CE6FF', trimHi: '#A8F7FF',
        felt: '#0E2A26',
    },
};
const RODA_FELT = RodaTheme.live('felt');
const _CARD_DEFAULT_RED   = new Color;
const _CARD_DEFAULT_BLACK = new Color;
let _rodaFeltSprite = null;

function drawRodaFeltTable()
{
    if (_rodaFeltSprite)
        drawTile(cameraPos, getCameraSize().scale(1.06), _rodaFeltSprite);
}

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
            '1920s Art Deco linen card front');
        _cardSprites.tint = drawToTexture(25, _cardPaint(_paintTintShape),
            'card-shaped solid-white silhouette for tint overlays');
        _cardSprites.back = drawToTexture(26, _cardPaint(paintBack),
            '1920s Cairo sunburst Art Deco card back');
        _rodaFeltSprite = drawToTexture(27, ctx => {
            RodaMaterials.paintFelt(ctx, 0, 0, DRAW_SIZE, DRAW_SIZE, {
                base: look.felt, seed: 47, variance: 11, spotlight: true,
            });
        }, 'woven baize felt table');

        // De-halo the white tiles (ranks, suits, tint mask) but keep card front (24), back (26), and felt (27).
        whitenAtlasAlpha([24, 26, 27]);
    };
    paint();
    RodaTheme.onChange(paint);
    document.fonts.load('700 200px Jost').then(paint);
}

`);
    out = swap(out, `ctx.font = 'bold ' + size + 'px sans-serif';`, `ctx.font = '700 ' + size + 'px ' + RodaTheme.font;`);
    out = between(out, `function _paintCardBg(ctx)`, `function _paintTintShape(ctx)`, `function _paintCardBg(ctx)
{
    const look = RODA_CARD[RodaTheme.get()];
    const r = 13;
    const o = _CARD_INSET, s = _CARD_SILH_PX;

    // Subtle crisp edge bezel
    ctx.fillStyle = look.edge;
    _cardRoundedRect(ctx, o, o, s, s, r);
    ctx.fill();

    // Porcelain / ivory card stock with gentle top-left light gradient
    const g = ctx.createLinearGradient(o, o, o + s, o + s);
    g.addColorStop(0.0, look.face);
    g.addColorStop(0.55, look.face);
    g.addColorStop(1.0, look.faceLo);
    ctx.fillStyle = g;
    _cardRoundedRect(ctx, o + 3, o + 3, s - 6, s - 6, r - 2);
    ctx.fill();

    // Fine 1920s woven linen micro-texture clipped to face
    ctx.save();
    _cardRoundedRect(ctx, o + 3, o + 3, s - 6, s - 6, r - 2);
    ctx.clip();
    RodaMaterials.paintLinenOverlay(ctx, o + 3, o + 3, s - 6, s - 6, 0.032);
    ctx.restore();

    // Double-ruled Art Deco inner frame with stepped corner ticks
    ctx.strokeStyle = look.rule;
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 1.6;
    _cardRoundedRect(ctx, o + 8, o + 7, s - 16, s - 14, r - 5);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    _cardRoundedRect(ctx, o + 12, o + 11, s - 24, s - 22, r - 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

`);
    out = between(out, `function _paintDefaultCardBack(ctx)`, `function _cardRoundedRect(`, `function _paintDefaultCardBack(ctx)
{
    const look = RODA_CARD[RodaTheme.get()];
    const r = 13;
    const o = _CARD_INSET, s = _CARD_SILH_PX;
    const cx = o + s / 2, cy = o + s / 2;

    // Outer metallic rim
    ctx.fillStyle = look.edge;
    _cardRoundedRect(ctx, o, o, s, s, r);
    ctx.fill();

    // Deep enamel backing with diagonal sheen
    const bg = ctx.createLinearGradient(o, o, o + s, o + s);
    bg.addColorStop(0.0, look.back);
    bg.addColorStop(0.5, look.back);
    bg.addColorStop(1.0, look.backLo);
    ctx.fillStyle = bg;
    _cardRoundedRect(ctx, o + 4, o + 4, s - 8, s - 8, r - 2);
    ctx.fill();

    // Metallic foil gradient for Art Deco sunburst rays & rules
    const foil = ctx.createLinearGradient(o + 14, o + 14, o + s - 14, o + s - 14);
    foil.addColorStop(0.0, look.trimHi);
    foil.addColorStop(0.45, look.trim);
    foil.addColorStop(0.75, look.trimHi);
    foil.addColorStop(1.0, look.trim);

    ctx.save();
    _cardRoundedRect(ctx, o + 20, o + 18, s - 40, s - 36, r - 7);
    ctx.clip();

    // 1920s Roda Island / Cairo radiating sunburst fan from both top & bottom arches
    ctx.strokeStyle = foil;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.6;
    const rays = 16;
    for (let i = 0; i <= rays; i++) {
        const ang = (i / rays) * PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * s * 0.85, cy + Math.sin(ang) * s * 0.85);
        ctx.stroke();
    }

    // Fine crossed diamond lattice
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 1.1;
    for (let i = -_CARD_TILE_PX; i < _CARD_TILE_PX * 2; i += 24) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + _CARD_TILE_PX, _CARD_TILE_PX);
        ctx.moveTo(i, _CARD_TILE_PX); ctx.lineTo(i + _CARD_TILE_PX, 0);
        ctx.stroke();
    }

    // Stepped concentric Art Deco fan arches at top & bottom
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 2;
    for (const rad of [28, 44, 60]) {
        ctx.beginPath(); ctx.arc(cx, o + 18, rad, 0, PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, o + s - 18, rad, PI, PI * 2); ctx.stroke();
    }
    ctx.restore();

    // Double hairline foil frame with stepped corner notches
    ctx.strokeStyle = foil;
    ctx.lineWidth = 3.2;
    _cardRoundedRect(ctx, o + 12, o + 11, s - 24, s - 22, r - 6);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    _cardRoundedRect(ctx, o + 19, o + 17, s - 38, s - 34, r - 7);
    ctx.stroke();

    // Central Egyptian-Deco diamond medallion
    ctx.fillStyle = look.backLo;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48);
    ctx.lineTo(cx + 38, cy);
    ctx.lineTo(cx, cy + 48);
    ctx.lineTo(cx - 38, cy);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = foil;
    ctx.stroke();

    // Inner diamond star
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30);
    ctx.lineTo(cx + 22, cy);
    ctx.lineTo(cx, cy + 30);
    ctx.lineTo(cx - 22, cy);
    ctx.closePath();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = foil;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();
}

`);
    out = between(out, `// Draws a faint empty-slot outline`, `// Clears finished tweens.`, `// Draws an empty-slot outline at \`pos\`. A foundation (\`foundation = true\`) has a double accent rule and a
// four-suit marker; a free cell or tableau slot has a single plain rule.
function drawCardSlot(pos, foundation = false)
{
    const rule = (inset, stroke, t) =>
    {
        const w = CARD_SIZE.x - inset * 2, h = CARD_SIZE.y - inset * 2;
        drawRect(pos.add(vec2(0,  h/2)), vec2(w + t, t), stroke);
        drawRect(pos.add(vec2(0, -h/2)), vec2(w + t, t), stroke);
        drawRect(pos.add(vec2(-w/2, 0)), vec2(t, h + t), stroke);
        drawRect(pos.add(vec2( w/2, 0)), vec2(t, h + t), stroke);
    };
    drawCardShape(pos, CARD_SIZE, rgb(0, 0, 0, foundation ? .24 : .16));
    if (!foundation) return rule(0, RodaTheme.color('text', .22), .07);
    const gold = RodaTheme.color('accent', .78);
    rule(0, gold, .09);
    rule(.24, gold, .06);
    const mark = RodaTheme.color('text', .32);
    for (let s = 0; s < 4; ++s)
        drawTile(pos.add(vec2(s & 1 ? 1.1 : -1.1, s < 2 ? 1.4 : -1.4)), vec2(1.4), _cardSprites.suits[s], mark);
}

`);
    return out + PLAY_HELP;
}

// What every card game tells the player: why a move is refused, and that a game is lost.
const PLAY_HELP = `
const NOT_A_RUN = 'Only cards that run downwards in alternating colours move together.';

function cardName(card) { return _CARD_RANK_LABELS[card.value] + _CARD_SUIT_GLYPHS[card.suit]; }

// Why \`count\` cards led by \`card\` cannot go on a foundation showing \`top\`, or null when they can.
function foundationProblem(top, card, count)
{
    if (count > 1) return 'A foundation takes one card at a time.';
    if (!top) return card.value === 0 ? null : 'A foundation starts with an Ace.';
    if (top.value === 12) return 'This foundation is full.';
    return top.suit === card.suit && top.value + 1 === card.value ? null
        : 'This foundation takes the ' + cardName({ value: top.value + 1, suit: top.suit }) + ' next.';
}

// Why \`card\` cannot go on \`top\` in a column, or null when it can.
function columnProblem(top, card)
{
    if (top.suit % 2 !== card.suit % 2 && top.value === card.value + 1) return null;
    if (top.value === 0) return 'Nothing goes on an Ace in a column.';
    return 'Only a ' + (top.suit % 2 ? 'red ' : 'black ') + _CARD_RANK_LABELS[top.value - 1] +
        ' goes on the ' + cardName(top) + '.';
}

// \`aimed\` is the stack a card was dropped on, \`target\` the best one there that takes it.
function cardDropAt(stacks, head, origin, isLegal)
{
    let target = null, bestArea = 0, aimed = null, aimedArea = 0;
    for (const s of stacks)
    {
        const pos = s.topCard() ? s.topCard().pos : s.pos;
        const dx = CARD_SIZE.x - abs(head.x - pos.x);
        const dy = CARD_SIZE.y - abs(head.y - pos.y);
        if (dx <= 0 || dy <= 0) continue;
        if (dx * dy > aimedArea)
        {
            aimedArea = dx * dy;
            aimed = s;
        }
        if (s !== origin && dx * dy > bestArea && isLegal(s))
        {
            bestArea = dx * dy;
            target = s;
        }
    }
    return { target, aimed: aimed === origin ? null : aimed };
}

// Replaces the last reason at once: queued toasts would answer a move already forgotten.
function sayWhy(text)
{
    const position = 'bottom-left';
    clearTimeout(toastTimers[position]);
    for (const el of document.querySelectorAll('.ljs-toast.pos-' + position)) el.remove();
    toastCurrent[position] = null;
    showMenuToast({ position, text, duration: 4 });
}

// Judges each new position and says when the game is lost. start() returns null when it cannot judge
// yet, or a step function giving undefined while searching, then true (lost), false or null (unknown).
class LostWatch
{
    constructor({ position, start, history, newGame })
    {
        Object.assign(this, { position, start, history, newGame });
        this.reset();
    }
    reset()
    {
        this.key = null;
        this.search = null;
        this.warned = false;
        this.lost = new Set();
    }
    update()
    {
        const key = this.position();
        if (key !== this.key)
        {
            this.key = key;
            this.search = this.start();
        }
        const lost = this.search ? this.search() : undefined;
        if (lost === undefined) return;
        this.search = null;
        if (lost === false) this.warned = false;
        if (!lost) return;
        this.lost.add(key);
        if (this.warned) return;
        this.warned = true;
        this.warn();
    }
    // Back to the last position not known to be lost.
    takeBack()
    {
        do this.history.undoMove();
        while (this.history.undo.length > 1 && this.lost.has(this.position()));
        this.warned = false;
    }
    warn()
    {
        const id = '__lost';
        const button = (label, then) => ({ type: 'button', id: label, label, onClick: () =>
        {
            dialog.destroy();
            if (then) then();
        }});
        const items = [{ type: 'text', text: 'This game can no longer be won.' }];
        if (this.history.undo.length > 1) items.push(button('UNDO', () => this.takeBack()));
        items.push(button('NEW GAME', () => this.newGame()), button('KEEP LOOKING'));
        const dialog = createMenu({ id, dismissable: false, onHide: popMenu, items });
        pushMenu(id);
    }
}
`;
