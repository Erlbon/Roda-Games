// Reversi: real woven baize felt board inside an East-Delta walnut wood & double-rule Art Deco frame,
// glossy 3D-thickness black & white discs with specular sheen, Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `function drawDiscFlip(pos, color, scaleX = 1, scaleY = 1)`, `function drawFlippingDisc(`, `const RODA_REVERSI = {
    deco: {
        felt:'#1D5240', line:'rgba(240,210,145,0.34)',
        black:{main:'#1C1E24', hi:'#5E6676', lo:'#090B0E', rim:'#D9A14A'},
        white:{main:'#F2EFE8', hi:'#FFFFFF', lo:'#C2B9A8', rim:'#4E5E7C'},
        last:'warn',
    },
    tactile: {
        felt:'#326655', line:'rgba(255,255,255,0.28)',
        black:{main:'#202736', hi:'#64728A', lo:'#0B0F17', rim:'#DCE3EC'},
        white:{main:'#F7F8FA', hi:'#FFFFFF', lo:'#C6CCD6', rim:'#5A616C'},
        last:'danger',
    },
    phosphor: {
        felt:'#0E3328', line:'rgba(44,230,255,0.32)',
        black:{main:'#0C1320', hi:'#355582', lo:'#04070D', rim:'#FF3E9D'},
        white:{main:'#E4F3FF', hi:'#FFFFFF', lo:'#88B7D8', rim:'#2CE6FF'},
        last:'warn',
    },
};

let revBoardSprite = null;
let revDiscSprites = {};
let revDotSprite = null;

function paintRevDisc(tile, side) {
    return drawToTexture(tile, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2 - DRAW_SIZE * 0.018;
        const R = DRAW_SIZE * 0.42;
        const thickness = DRAW_SIZE * 0.055;

        const sh = ctx.createRadialGradient(cx + R * 0.08, cy + thickness + R * 0.09, R * 0.25, cx + R * 0.08, cy + thickness + R * 0.09, R * 1.06);
        sh.addColorStop(0.0, 'rgba(0,0,0,0.44)');
        sh.addColorStop(0.75, 'rgba(0,0,0,0.22)');
        sh.addColorStop(1.0, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.ellipse(cx + R * 0.08, cy + thickness + R * 0.09, R * 1.02, R * 0.94, 0, 0, PI * 2);
        ctx.fill();

        // Side wall
        ctx.fillStyle = side.lo;
        ctx.beginPath();
        ctx.ellipse(cx, cy + thickness, R, R * 0.94, 0, 0, PI * 2);
        ctx.fill();

        // Glossy top surface
        const topG = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.05, cx, cy, R * 1.05);
        topG.addColorStop(0.0, side.hi);
        topG.addColorStop(0.36, side.main);
        topG.addColorStop(1.0, side.lo);
        ctx.fillStyle = topG;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R, R * 0.94, 0, 0, PI * 2);
        ctx.fill();

        ctx.strokeStyle = side.rim;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = R * 0.032;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.94, R * 0.88, 0, 0, PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Gloss reflection arc
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 0.86, R * 0.80, 0, 0, PI * 2);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.20, cy - R * 0.26, R * 0.62, R * 0.30, -0.35, 0, PI * 2);
        ctx.fill();
        ctx.restore();
    }, 'reversi disc');
}

function bakeReversiSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const look = RODA_REVERSI[th];
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    revBoardSprite = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.055);
        const inner = S - pad * 2;

        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            seed: 131, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.1);
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillRect(pad - 3, pad - 3, inner + 6, inner + 6);

        RodaMaterials.paintFelt(ctx, pad, pad, inner, inner, {
            base: look.felt, seed: 61, variance: 10, spotlight: true,
        });

        ctx.strokeStyle = wood.trimHi;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(pad, pad, inner, inner);
        ctx.globalAlpha = 1;
    }, 'reversi baize and wood board');

    revDiscSprites = {
        b: paintRevDisc(1, look.black),
        w: paintRevDisc(2, look.white),
    };
    revDotSprite = drawToTexture(3, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
}

function ensureReversiSprites() {
    if (!revBoardSprite) {
        bakeReversiSprites();
        RodaTheme.onChange(bakeReversiSprites);
        RodaMaterials.loadWoodPhotos(bakeReversiSprites);
    }
}

const rodaDiscCol = color => RodaTheme.hex(RODA_REVERSI[RodaTheme.get()][color === DISC_BLACK ? 'black' : 'white'].main);

function drawDiscFlip(pos, color, scaleX = 1, scaleY = 1)
{
    ensureReversiSprites();
    const sprite = revDiscSprites[color === DISC_BLACK ? 'b' : 'w'];
    if (sprite)
        drawTile(pos, vec2(DISC_RADIUS * 2.30 * scaleX, DISC_RADIUS * 2.30 * scaleY), sprite);
}

`);

    out = swap(out, `    drawRect(boardCenter, vec2(boardWorldSize + 0.4), rgb(0.1, 0.1, 0.1));
    drawRect(boardCenter, vec2(boardWorldSize), rgb(0.15, 0.5, 0.15));`, `    ensureReversiSprites();
    const look = RODA_REVERSI[RodaTheme.get()];
    const fullSpan = boardWorldSize / (1 - 0.11);
    drawRect(boardCenter.add(vec2(0.08, -0.14)), vec2(fullSpan + 0.16), rgb(0, 0, 0, 0.36));
    drawTile(boardCenter, vec2(fullSpan), revBoardSprite);
    const lineColor = new Color(1, 1, 1, RodaTheme.palette().isLight ? 0.24 : 0.18);`);
    out = swap(out, `rgb(0.1, 0.35, 0.1)`, `lineColor`);
    out = swap(out, `rgb(0.1, 0.35, 0.1)`, `lineColor`);
    out = swap(out, `const pulseSize = 1 + sin(time * 5) * 0.12;
        drawTile(pos, vec2(DISC_RADIUS * 2.3 * pulseSize), icons.circle, hsl(.15,1,.4));
        drawTile(pos, vec2(DISC_RADIUS * 2.1 * pulseSize), icons.circle, hsl(.15,1,.5));`,
        `const pulseSize = RodaTheme.reducedMotion() ? 1 : 1 + sin(time * 5) * 0.12;
        drawTile(pos, vec2(DISC_RADIUS * 2.25 * pulseSize), revDotSprite, RodaTheme.color(look.last, 0.85));`);
    out = between(out, `            const color = currentPlayer === DISC_BLACK ?
                rgb(0.3, 0.3, 0.3,`, `            drawTile(pos, vec2(DISC_RADIUS * 0.8), icons.circle, color);`,
        `            const color = rodaDiscCol(currentPlayer);
            color.a = isHover ? 0.85 : 0.48;
            drawTile(pos, vec2(DISC_RADIUS * 0.85), revDotSprite, color);
`);
    out = swap(out, `drawTile(pos, vec2(DISC_RADIUS * 0.8), icons.circle, color);`, ``);

    out = swap(out, 'drawTextScreen(`Black: ${blackScore}`, vec2(30, 30), 32, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`Black: ${blackScore}`, vec2(30, 30), 32, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, 'drawTextScreen(`White: ${whiteScore}`, vec2(30, 70), 32, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`White: ${whiteScore}`, vec2(30, 70), 32, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, `const color = currentPlayer === DISC_BLACK ? rgb(0.3, 0.3, 0.3) : rgb(0.95, 0.95, 0.95);
        drawTextScreen(playerText, vec2(30, 110), 28, color, 4, BLACK, 'left');`,
        `RodaTheme.hud(playerText, vec2(30, 110), 28, RodaTheme.color('accent'), 'left');`);
    out = swap(out, 'drawTextScreen(`U: Undo (${moveHistory.length})`, vec2(30, 145), 18,\n            rgb(0.6, 0.8, 1), 2, BLACK, \'left\');',
        'RodaTheme.hud(`U: Undo (${moveHistory.length})`, vec2(30, 145), 18, RodaTheme.color(\'muted\'), \'left\');');
    out = between(out, `drawTextScreen('GAME OVER',`, `let resultText;`,
        `RodaTheme.banner('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64);

        `);
    out = swap(out, `resultColor = WHITE;`, `resultColor = RodaTheme.color('text');`);
    out = swap(out, `resultColor = winner === PLAYER_HUMAN ? rgb(0, 1, 0.3) : rgb(1, 0.3, 0.3);`,
        `resultColor = RodaTheme.color(winner === PLAYER_HUMAN ? 'good' : 'danger');`);
    out = between(out, `            resultColor = winner === DISC_BLACK ? rgb(0.5, 0.5, 0.5) : rgb(1, 1, 1);
        }
        else`, `        drawTextScreen(resultText,`, `            resultColor = RodaTheme.color('text');
        }
        else
        {
            resultText = winner === DISC_BLACK ? "Black Wins!" : "White Wins!";
            resultColor = RodaTheme.color('text');
        }

`);
    out = between(out, `drawTextScreen(resultText,`, `drawTextScreen('Press R`,
        `RodaTheme.banner(resultText, vec2(screenSize.x / 2, screenSize.y / 2), 48, resultColor);

        `);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24,
            WHITE, 3, BLACK);`, `RodaTheme.banner('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24);`);
    out = between(out, `drawTextScreen('U: Undo | R`, `\n}\n`,
        `RodaTheme.hud('U: Undo | R: Restart | ESC: Pause', vec2(screenSize.x / 2, screenSize.y - 30), 20, RodaTheme.color('muted'));`);

    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#2e8b57', font:'"Palatino Linotype", "Book Antiqua", Palatino, serif'});
`, '');
    return swap(out, `        titleFx: {fill:'hardshadow', color:'#fff', shadow:'#060'},
`, '');
}
