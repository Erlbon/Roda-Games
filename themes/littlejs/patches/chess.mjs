// Chess: real inlaid wood veneer board (maple/walnut, silvered-ash/smoked-walnut, ebony/sapphire),
// mitered Art Deco wood & brass frame, turned/lacquered 3D-shaded chess pieces that shine,
// crisp Deco move markers, and Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `const LIGHT_SQUARE = hsl(.1, .35, .75);
const DARK_SQUARE  = hsl(.08, .4, .42);`, `const RODA_CHESS = {
    deco: {
        w: { fill:'#F5EEDB', hi:'#FFFFFF', lo:'#C9B996', rim:'#2B1D12', glint:'rgba(255,255,255,0.65)' },
        b: { fill:'#2A1E17', hi:'#6E5340', lo:'#120C08', rim:'#E8A33D', glint:'rgba(248,214,140,0.45)' },
        last: 'warn',
        label: '#F2CA7A',
    },
    tactile: {
        w: { fill:'#F7F8FA', hi:'#FFFFFF', lo:'#C7CDD8', rim:'#263142', glint:'rgba(255,255,255,0.75)' },
        b: { fill:'#263142', hi:'#5C6B82', lo:'#111722', rim:'#D9E1EC', glint:'rgba(220,234,255,0.52)' },
        last: 'purple',
        label: '#E4EAF2',
    },
    phosphor: {
        w: { fill:'#E4F3FF', hi:'#FFFFFF', lo:'#88B7D8', rim:'#07101C', glint:'rgba(255,255,255,0.72)' },
        b: { fill:'#0D1524', hi:'#29476D', lo:'#04070D', rim:'#2CE6FF', glint:'rgba(44,230,255,0.55)' },
        last: 'warn',
        label: '#7BE8FF',
    },
};
let chessBoardSprite = null;
`);

    out = between(out, `    initDrawToTexture(4); // 4x4 = 16 tiles of 488px`, `    // A solid white disc`, `    initDrawToTexture(4); // 4x4 = 16 tiles of 488px
    paintPieceSprites();
    RodaTheme.onChange(paintPieceSprites);
    RodaMaterials.loadWoodPhotos(paintPieceSprites);
`);
    out = swap(out, `drawToTexture(tile++, ctx => {`, `drawToTexture(12, ctx => {`);
    out = swap(out, `// Paint one chess glyph centered`, `function paintChessBoardTile()
{
    const th = RodaTheme.get();
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    return drawToTexture(13, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.055);
        const inner = S - pad * 2;
        const sq = inner / BOARD_SIZE;

        // Outer wood frame with real veneer grain
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            seed: 91, freq: 0.06, bevel: false, sheen: 0.24,
        }));

        // Subtle mitered outer bevel
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(1.5, S - 1.5); ctx.lineTo(1.5, 1.5); ctx.lineTo(S - 1.5, 1.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.moveTo(S - 1.5, 1.5); ctx.lineTo(S - 1.5, S - 1.5); ctx.lineTo(1.5, S - 1.5);
        ctx.stroke();

        // Stepped Art Deco double brass/steel pinstripe inlay on frame
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.1);

        // Recessed shadow well around the 8x8 playing surface
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(pad - 3, pad - 3, inner + 6, inner + 6);

        // Individual inlaid wood veneer squares (each square gets its own unique grain seed & orientation)
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                const isLight = (r + c) % 2 === 1;
                const x = Math.round(pad + c * sq);
                const y = Math.round(pad + (BOARD_SIZE - 1 - r) * sq);
                const w = Math.round(pad + (c + 1) * sq) - x;
                const h = Math.round(pad + (BOARD_SIZE - r) * sq) - y;
                const preset = isLight ? wood.lightSq : wood.darkSq;
                RodaMaterials.paintWoodVeneer(ctx, x, y, w, h, Object.assign({}, preset, {
                    seed: 17 + r * 31 + c * 73,
                    ox: c * 37 + r * 19,
                    oy: r * 43 + c * 11,
                    horizontal: (r + c) % 2 === 0,
                    freq: isLight ? 0.08 : 0.095,
                    bevel: true,
                }));
            }
        }

        // Crisp inner hairline border framing the 64 squares
        ctx.strokeStyle = wood.trimHi;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pad, pad, inner, inner);
        ctx.globalAlpha = 1;

        // Global overhead satin varnish sheen across the entire inlaid board
        const sheen = ctx.createRadialGradient(S * 0.34, S * 0.24, S * 0.04, S * 0.5, S * 0.5, S * 0.72);
        sheen.addColorStop(0, 'rgba(255,252,240,0.16)');
        sheen.addColorStop(0.45, 'rgba(255,252,240,0.03)');
        sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = sheen;
        ctx.fillRect(pad, pad, inner, inner);
    }, 'inlaid wood veneer chessboard');
}

function paintPieceSprites()
{
    chessBoardSprite = paintChessBoardTile();
    const types = [PIECE_PAWN, PIECE_KNIGHT, PIECE_BISHOP, PIECE_ROOK, PIECE_QUEEN, PIECE_KING];
    const look = RODA_CHESS[RodaTheme.get()];
    let tile = 0;
    for (const color of [COLOR_WHITE, COLOR_BLACK]) {
        const pal = look[color];
        const label = color === COLOR_WHITE ? 'white ' : 'black ';
        for (const type of types)
            pieceSprites[color][type] = paintPieceTile(tile++, PIECE_GLYPHS[type], pal, label + type);
    }
}

// Paint one chess piece centered in a tile with grounded contact shadow,
// radial lacquered gradient, crisp rim stroke, and a glossy specular highlight arc.
// Paint one chess glyph centered`);

    out = between(out, `function paintPieceTile(tile, glyph, fill, outline, description)`, `function drawBoard()`, `function paintPieceTile(tile, glyph, pal, description)
{
    return drawToTexture(tile, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2 + DRAW_SIZE * 0.015;
        ctx.font = (DRAW_SIZE * 0.80) + 'px "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Grounded soft contact shadow cast onto the wood square
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(cx + DRAW_SIZE * 0.025, cy + DRAW_SIZE * 0.34, DRAW_SIZE * 0.30, DRAW_SIZE * 0.09, 0, 0, PI * 2);
        ctx.fill();
        ctx.restore();

        // Outer metallic/contrasting edge shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = DRAW_SIZE * 0.04;
        ctx.shadowOffsetX = DRAW_SIZE * 0.018;
        ctx.shadowOffsetY = DRAW_SIZE * 0.032;
        ctx.lineWidth = DRAW_SIZE * 0.052;
        ctx.strokeStyle = pal.rim;
        ctx.strokeText(glyph, cx, cy);
        ctx.restore();

        // Lacquered 3D body gradient (top-left lit ivory / ebony / porcelain / obsidian)
        const grad = ctx.createLinearGradient(cx - DRAW_SIZE * 0.28, cy - DRAW_SIZE * 0.38, cx + DRAW_SIZE * 0.26, cy + DRAW_SIZE * 0.36);
        grad.addColorStop(0.0, pal.hi);
        grad.addColorStop(0.38, pal.fill);
        grad.addColorStop(1.0, pal.lo);
        ctx.fillStyle = grad;
        ctx.fillText(glyph, cx, cy);

        // Crisp inner specular rim on top-left edge so the piece shines against wood
        ctx.save();
        ctx.lineWidth = DRAW_SIZE * 0.014;
        ctx.strokeStyle = pal.glint;
        ctx.strokeText(glyph, cx - DRAW_SIZE * 0.006, cy - DRAW_SIZE * 0.008);
        ctx.restore();

        // Subtle base pedestal highlight ring
        ctx.save();
        ctx.strokeStyle = pal.glint;
        ctx.lineWidth = DRAW_SIZE * 0.012;
        ctx.beginPath();
        ctx.ellipse(cx, cy + DRAW_SIZE * 0.31, DRAW_SIZE * 0.23, DRAW_SIZE * 0.025, 0, PI * 1.05, PI * 1.95);
        ctx.stroke();
        ctx.restore();
    }, description);
}

`);

    out = between(out, `function drawBoard()`, `    // Last-move highlight (under pieces)`, `function drawBoard()
{
    const boardSize = BOARD_SIZE * SQUARE_SIZE;
    const look = RODA_CHESS[RodaTheme.get()];
    const fullSpan = boardSize / (1 - 0.11); // matches 5.5% frame border in baked tile

    // Soft cast shadow beneath the wooden board frame
    drawRect(vec2(0.08, -0.14), vec2(fullSpan + 0.16), rgb(0, 0, 0, 0.36));

    // Single baked inlaid wood veneer board + mitered Art Deco frame
    if (chessBoardSprite)
        drawTile(vec2(0, 0), vec2(fullSpan), chessBoardSprite);

`);

    out = swap(out, `rgb(1, 1, 0.3, 0.25)`, `RodaTheme.color(look.last, .34)`);
    out = swap(out, `rgb(1, 0.2, 0.2, 0.45)`, `RodaTheme.color('danger', .65)`);
    out = swap(out, `const hintAlpha = 0.3 + sin(time * 4) * 0.15;`,
        `const hintAlpha = RodaTheme.reducedMotion() ? .22 : .18 + sin(time * 3.2) * .08;`);
    out = swap(out, `drawRect(getSquareWorldPos(sq.row, sq.col), vec2(SQUARE_SIZE * 0.9), rgb(0.3, 1, 0.5, hintAlpha));`,
        `{ const hp = getSquareWorldPos(sq.row, sq.col), hs = SQUARE_SIZE * 0.44, t = 0.045, hc = RodaTheme.color('accent', hintAlpha + 0.32);
            drawRect(hp.add(vec2(-hs, hs)), vec2(0.18, t), hc); drawRect(hp.add(vec2(-hs, hs)), vec2(t, 0.18), hc);
            drawRect(hp.add(vec2(hs, hs)), vec2(0.18, t), hc); drawRect(hp.add(vec2(hs, hs)), vec2(t, 0.18), hc);
            drawRect(hp.add(vec2(-hs, -hs)), vec2(0.18, t), hc); drawRect(hp.add(vec2(-hs, -hs)), vec2(t, 0.18), hc);
            drawRect(hp.add(vec2(hs, -hs)), vec2(0.18, t), hc); drawRect(hp.add(vec2(hs, -hs)), vec2(t, 0.18), hc); }`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.4)`, `RodaTheme.color('accent', .48)`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.7)`, `RodaTheme.color('accentHi', .9)`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.6)`, `RodaTheme.color('accent', .82)`);
    out = swap(out, `const lblColor = rgb(0.8, 0.7, 0.5);`, `const lblColor = RodaTheme.hex(look.label);`);
    out = swap(out, `const span = BOARD_SIZE * SQUARE_SIZE + 0.4; // board + frame`, `const span = BOARD_SIZE * SQUARE_SIZE + 1.0; // inlaid wood board + Deco frame`);

    out = swap(out, `drawTextScreen(playerText, vec2(screenSize.x / 2, 35), 28, WHITE, 4, BLACK);`,
        `RodaTheme.hud(playerText, vec2(screenSize.x / 2, 32), 28, RodaTheme.color('text'));`);
    out = swap(out, `drawTextScreen('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64, rgb(1, 0.8, 0), 6, BLACK);`,
        `RodaTheme.banner('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64);`);
    out = swap(out, `drawTextScreen(banner, vec2(screenSize.x / 2, screenSize.y / 2), 36, WHITE, 5, BLACK);`,
        `RodaTheme.banner(banner, vec2(screenSize.x / 2, screenSize.y / 2), 36);`);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 22, rgb(0.7,0.7,0.7), 2, BLACK);`,
        `RodaTheme.banner('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 22);`);
    out = swap(out, `drawTextScreen(hintText, vec2(screenSize.x / 2, screenSize.y - 30), 18, rgb(0.7, 0.7, 0.7), 2, BLACK);`,
        `RodaTheme.hud(hintText, vec2(screenSize.x / 2, screenSize.y - 16), 18, RodaTheme.color('muted'));`);

    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#b5793c', font:'Georgia, serif'});
`, '');
    return swap(out, `        titleFx: {fill:'3d'},
`, '');
}
