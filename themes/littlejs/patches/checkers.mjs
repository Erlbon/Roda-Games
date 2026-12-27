// Checkers: real inlaid wood veneer board + glossy lathe-turned bakelite/lacquered wood discs
// with concentric grooves, specular shine, and metallic Art Deco sunburst king crowns.
export default function (html, { swap, between }) {
    let out = swap(html, `function drawPiece(pos, piece, scale = 1)`, `const RODA_CHECKERS = {
    deco: {
        last:'warn', crown:'#F3C466', crownLo:'#A56B15', ink:'#1A1108',
        red:{main:'#C43A32', hi:'#FF9B8E', lo:'#6E1510', rim:'#F2D29A'},
        black:{main:'#241E1C', hi:'#6E635D', lo:'#0C0908', rim:'#E8A33D'},
    },
    tactile: {
        last:'purple', crown:'#FFFFFF', crownLo:'#B8C2D0', ink:'#1D2330',
        red:{main:'#A93232', hi:'#E78A8A', lo:'#5E1616', rim:'#F0F1F3'},
        black:{main:'#252D3D', hi:'#6A7891', lo:'#0D111A', rim:'#D9DFE8'},
    },
    phosphor: {
        last:'warn', crown:'#FFE07A', crownLo:'#C98A00', ink:'#07090F',
        red:{main:'#FF3B66', hi:'#FFC2D1', lo:'#7B0F28', rim:'#FF8FB0'},
        black:{main:'#0D1626', hi:'#355582', lo:'#04070D', rim:'#2CE6FF'},
    },
};

let checkersBoardSprite = null;
let checkersPieceSprites = {};
let checkersDotSprite = null;

function paintCheckersDisc(tile, side, king, look) {
    return drawToTexture(tile, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2 - DRAW_SIZE * 0.02;
        const R = DRAW_SIZE * 0.42;
        const thickness = DRAW_SIZE * 0.068;

        // Soft directional cast shadow beneath the raised cylinder
        ctx.save();
        const sh = ctx.createRadialGradient(cx + R * 0.08, cy + thickness + R * 0.10, R * 0.25, cx + R * 0.08, cy + thickness + R * 0.10, R * 1.08);
        sh.addColorStop(0.0, 'rgba(0,0,0,0.48)');
        sh.addColorStop(0.72, 'rgba(0,0,0,0.28)');
        sh.addColorStop(1.0, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.ellipse(cx + R * 0.08, cy + thickness + R * 0.10, R * 1.04, R * 0.92, 0, 0, PI * 2);
        ctx.fill();
        ctx.restore();

        // 3D cylindrical side wall (gives real physical puck thickness)
        const wallG = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        wallG.addColorStop(0.0, side.lo);
        wallG.addColorStop(0.28, side.main);
        wallG.addColorStop(0.55, side.lo);
        wallG.addColorStop(1.0, side.lo);
        ctx.fillStyle = wallG;
        ctx.beginPath();
        ctx.ellipse(cx, cy + thickness, R, R * 0.92, 0, 0, PI * 2);
        ctx.fill();

        // Top lacquered surface
        const topG = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.30, R * 0.05, cx, cy, R * 1.05);
        topG.addColorStop(0.0, side.hi);
        topG.addColorStop(0.32, side.main);
        topG.addColorStop(0.88, side.lo);
        topG.addColorStop(1.0, side.lo);
        ctx.fillStyle = topG;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R, R * 0.92, 0, 0, PI * 2);
        ctx.fill();

        // Crisp bevelled rim highlight (top-left light catches the chamfer)
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = R * 0.028;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.96, R * 0.88, 0, PI * 0.92, PI * 1.98);
        ctx.stroke();

        // Subtle recessed inner dish + single crisp Art Deco inlay ring (cleaner than bullseye rings)
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = R * 0.032;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.72, R * 0.66, 0, 0, PI * 2);
        ctx.stroke();

        ctx.strokeStyle = side.rim;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = R * 0.022;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.67, R * 0.61, 0, 0, PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Soft curved glossy window reflection across upper-left quadrant
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.88, R * 0.80, 0, 0, PI * 2);
        ctx.clip();
        const gloss = ctx.createLinearGradient(cx - R * 0.8, cy - R * 0.8, cx + R * 0.2, cy + R * 0.1);
        gloss.addColorStop(0.0, 'rgba(255,255,255,0.34)');
        gloss.addColorStop(0.45, 'rgba(255,255,255,0.08)');
        gloss.addColorStop(0.55, 'rgba(255,255,255,0)');
        ctx.fillStyle = gloss;
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.18, cy - R * 0.24, R * 0.78, R * 0.44, -0.35, 0, PI * 2);
        ctx.fill();
        ctx.restore();

        // Metallic Art Deco sunburst crown medallion on Kings
        if (king) {
            const kR = R * 0.38;
            const kg = ctx.createLinearGradient(cx - kR, cy - kR, cx + kR, cy + kR);
            kg.addColorStop(0.0, look.crown);
            kg.addColorStop(0.5, look.crown);
            kg.addColorStop(1.0, look.crownLo);
            ctx.fillStyle = kg;
            ctx.beginPath();
            ctx.ellipse(cx, cy, kR, kR * 0.92, 0, 0, PI * 2);
            ctx.fill();
            ctx.strokeStyle = look.ink;
            ctx.lineWidth = R * 0.032;
            ctx.stroke();

            ctx.fillStyle = look.ink;
            ctx.beginPath();
            ctx.moveTo(cx - kR * 0.56, cy + kR * 0.30);
            ctx.lineTo(cx - kR * 0.50, cy - kR * 0.18);
            ctx.lineTo(cx - kR * 0.20, cy + kR * 0.04);
            ctx.lineTo(cx, cy - kR * 0.42);
            ctx.lineTo(cx + kR * 0.20, cy + kR * 0.04);
            ctx.lineTo(cx + kR * 0.50, cy - kR * 0.18);
            ctx.lineTo(cx + kR * 0.56, cy + kR * 0.30);
            ctx.closePath();
            ctx.fill();
        }
    }, 'checkers piece');
}

function bakeCheckersSprites() {
    if (!atlasCtx) initDrawToTexture(4); // 4x4 = 16 tiles (supported by textureGenerator)
    const th = RodaTheme.get();
    const look = RODA_CHECKERS[th];
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    checkersBoardSprite = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.055);
        const inner = S - pad * 2;
        const sq = inner / 8;

        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            seed: 109, freq: 0.06, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.1);
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(pad - 3, pad - 3, inner + 6, inner + 6);

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isLight = (r + c) % 2 === 1;
                const x = Math.round(pad + c * sq);
                const y = Math.round(pad + (7 - r) * sq);
                const w = Math.round(pad + (c + 1) * sq) - x;
                const h = Math.round(pad + (8 - r) * sq) - y;
                const preset = isLight ? wood.lightSq : wood.darkSq;
                RodaMaterials.paintWoodVeneer(ctx, x, y, w, h, Object.assign({}, preset, {
                    seed: 29 + r * 37 + c * 61,
                    ox: c * 33 + r * 21,
                    oy: r * 41 + c * 13,
                    horizontal: (r + c) % 2 === 0,
                    freq: isLight ? 0.08 : 0.095,
                    bevel: true,
                }));
            }
        }
    }, 'inlaid wood veneer checkers board');

    checkersPieceSprites = {
        r:  paintCheckersDisc(1, look.red, false, look),
        rk: paintCheckersDisc(2, look.red, true, look),
        b:  paintCheckersDisc(3, look.black, false, look),
        bk: paintCheckersDisc(4, look.black, true, look),
    };
    checkersDotSprite = drawDefaultIcon('circle', 5);
}

function drawPiece(pos, piece, scale = 1)`);

    out = between(out, `function drawPiece(pos, piece, scale = 1)`, `function drawBoard()`, `function drawPiece(pos, piece, scale = 1)
{
    if (!checkersBoardSprite) {
        bakeCheckersSprites();
        RodaTheme.onChange(bakeCheckersSprites);
        RodaMaterials.loadWoodPhotos(bakeCheckersSprites);
    }
    const key = (playerOf(piece) === PLAYER_RED ? 'r' : 'b') + (isKing(piece) ? 'k' : '');
    const sprite = checkersPieceSprites[key];
    if (sprite)
        drawTile(pos, vec2(PIECE_RADIUS * 2.28 * scale), sprite);
}

`);

    out = swap(out, `    drawRect(vec2(0, 0), vec2(boardWorldSize + 0.6), hsl(.08, .7, .12));
    drawRect(vec2(0, 0), vec2(boardWorldSize + 0.3), hsl(.08, .6, .25));`, `    if (!checkersBoardSprite) {
        bakeCheckersSprites();
        RodaTheme.onChange(bakeCheckersSprites);
        RodaMaterials.loadWoodPhotos(bakeCheckersSprites);
    }
    const look = RODA_CHECKERS[RodaTheme.get()];
    const rm = RodaTheme.reducedMotion();
    const fullSpan = boardWorldSize / (1 - 0.11);
    drawRect(vec2(0.08, -0.14), vec2(fullSpan + 0.16), rgb(0, 0, 0, 0.36));
    drawTile(vec2(0, 0), vec2(fullSpan), checkersBoardSprite);`);
    out = swap(out, `const color = light ? hsl(.1, .4, .8) : hsl(.07, .7, .22);`, `const color = undefined;`);
    out = swap(out, `drawRect(pos, vec2(CELL_SIZE), color);`, `if (color) drawRect(pos, vec2(CELL_SIZE), color);`);
    out = swap(out, `rgb(1, 1, 0.3, 0.2)`, `RodaTheme.color(look.last, .35)`);
    out = swap(out, `rgb(1, 1, 0.3, 0.3)`, `RodaTheme.color(look.last, .5)`);
    out = swap(out, `const pulse = 1 + sin(time * 5) * 0.08;`, `const pulse = rm ? 1 : 1 + sin(time * 5) * 0.08;`);
    out = swap(out, `rgb(0.3, 1, 0.3, 0.35)`, `RodaTheme.color('accent', .55)`);
    out = swap(out, `const color = m.capture ? rgb(1, 0.3, 0.3, 0.7) : rgb(0.3, 1, 0.4, 0.6);
            drawTile(pos, vec2(PIECE_RADIUS * 2 * 0.6), icons.circle, color);`, `if (m.capture)
                drawRect(pos, vec2(PIECE_RADIUS * .85), RodaTheme.color('danger', .9), PI / 4);
            else
                drawTile(pos, vec2(PIECE_RADIUS * 2 * 0.48), checkersDotSprite, RodaTheme.color('accentHi', .9));`);
    out = swap(out, `const hintAlpha = 0.3 + sin(time * 4) * 0.15;`, `const hintAlpha = rm ? .35 : .3 + sin(time * 4) * .12;`);
    out = swap(out, `rgb(0.3, 1, 0.5, hintAlpha)`, `RodaTheme.color('accent', hintAlpha)`);

    out = swap(out, 'drawTextScreen(`Red: ${redCount}`,   vec2(30, 30), 32, rgb(1, 0.5, 0.5), 4, BLACK, \'left\');',
        'RodaTheme.hud(`Red: ${redCount}`, vec2(30, 30), 32, RodaTheme.color(\'danger\'), \'left\');');
    out = swap(out, 'drawTextScreen(`Black: ${blackCount}`, vec2(30, 70), 32, rgb(0.8, 0.8, 0.8), 4, BLACK, \'left\');',
        'RodaTheme.hud(`Black: ${blackCount}`, vec2(30, 70), 32, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, `const color = currentPlayer === PLAYER_RED ? rgb(1, 0.4, 0.4) : rgb(0.9, 0.9, 0.9);
        drawTextScreen(playerText, vec2(30, 110), 28, color, 4, BLACK, 'left');`,
        `const color = RodaTheme.color(currentPlayer === PLAYER_RED ? 'danger' : 'text');
        RodaTheme.hud(playerText, vec2(30, 110), 28, color, 'left');`);
    out = swap(out, `drawTextScreen('Continue jumping!', vec2(30, 145), 22,
                rgb(1, 0.9, 0.2), 3, BLACK, 'left');`,
        `RodaTheme.hud('Continue jumping!', vec2(30, 145), 22, RodaTheme.color('accent'), 'left');`);
    out = swap(out, 'drawTextScreen(`U: Undo (${moveHistory.length})`, vec2(30, screenSize.y - 60), 18,\n            rgb(0.6, 0.8, 1), 2, BLACK, \'left\');',
        'RodaTheme.hud(`U: Undo (${moveHistory.length})`, vec2(30, screenSize.y - 60), 18, RodaTheme.color(\'muted\'), \'left\');');
    out = swap(out, `drawTextScreen('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64,
            rgb(1, 0.8, 0), 6, BLACK);`, `RodaTheme.banner('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64);`);
    out = swap(out, `resultColor = winner === PLAYER_HUMAN ? rgb(0, 1, 0.3) : rgb(1, 0.3, 0.3);`,
        `resultColor = RodaTheme.color(winner === PLAYER_HUMAN ? 'good' : 'danger');`);
    out = swap(out, `resultColor = winner === PLAYER_RED ? rgb(1, 0.4, 0.4) : rgb(0.9, 0.9, 0.9);`,
        `resultColor = RodaTheme.color(winner === PLAYER_RED ? 'danger' : 'text');`);
    out = swap(out, `resultColor = winner === PLAYER_RED ? rgb(1, 0.4, 0.4) : rgb(1, 1, 1);`,
        `resultColor = RodaTheme.color(winner === PLAYER_RED ? 'danger' : 'text');`);
    out = swap(out, `drawTextScreen(resultText, vec2(screenSize.x / 2, screenSize.y / 2), 48,
            resultColor, 5, BLACK);`, `RodaTheme.banner(resultText, vec2(screenSize.x / 2, screenSize.y / 2), 48, resultColor);`);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24,
            WHITE, 3, BLACK);`, `RodaTheme.banner('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24);`);
    out = swap(out, `drawTextScreen('U: Undo | R: Restart | ESC: Pause', vec2(screenSize.x / 2, screenSize.y - 30), 20,
        rgb(0.7, 0.7, 0.7), 2, BLACK);`,
        `RodaTheme.hud('U: Undo | R: Restart | ESC: Pause', vec2(screenSize.x / 2, screenSize.y - 30), 20, RodaTheme.color('muted'));`);

    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#d22f2f', font:'Georgia, serif'});
`, '');
    return swap(out, `        titleFx: {fill:'hardshadow', color:'#f00'},
`, '');
}
