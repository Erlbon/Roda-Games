// Drop Four (Connect4): real East-Delta dark walnut vertical rack with stepped Art Deco double-rule
// brass/steel inlay, recessed carved circular slots with inner rim depth, glossy 3D ruby & amber bakelite discs,
// and crisp Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `function getDiscColor(player)`, `function drawDisc(pos, player, scale = 1)`, `const RODA_DROP = {
    deco: {
        red:    { main:'#C83535', hi:'#FF9B92', lo:'#6D1212', rim:'#F2D29A' },
        yellow: { main:'#E5A830', hi:'#FFE59E', lo:'#8E5B08', rim:'#FFF0C4' },
        holeTop: 'rgba(0,0,0,0.68)', holeBot: 'rgba(255,225,175,0.22)',
        wellBg: '#120C08',
    },
    tactile: {
        red:    { main:'#AE2F2F', hi:'#EA8C8C', lo:'#611515', rim:'#F0F1F3' },
        yellow: { main:'#D49B26', hi:'#FCE08C', lo:'#7F5506', rim:'#FFFFFF' },
        holeTop: 'rgba(12,18,28,0.58)', holeBot: 'rgba(255,255,255,0.45)',
        wellBg: '#C8CED6',
    },
    phosphor: {
        red:    { main:'#FF3362', hi:'#FFC2D1', lo:'#7E0B28', rim:'#FF92B2' },
        yellow: { main:'#FFD147', hi:'#FFF4C2', lo:'#9C6D00', rim:'#FFFFFF' },
        holeTop: 'rgba(0,0,0,0.78)', holeBot: 'rgba(44,230,255,0.34)',
        wellBg: '#060A12',
    },
};

const rodaSideInk = player => RodaTheme.color(player === DISC_RED ? 'danger' : 'warn');
let c4RackTile = null, c4RedTile = null, c4YellowTile = null, c4DotTile = null;

function paintC4Disc(tile, side) {
    return drawToTexture(tile, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2;
        const R = DRAW_SIZE * 0.44;

        // Soft cast shadow inside the slot
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.beginPath();
        ctx.arc(cx + R * 0.05, cy + R * 0.07, R * 0.99, 0, PI * 2);
        ctx.fill();

        // Outer beveled lip
        const rimG = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        rimG.addColorStop(0.0, side.hi);
        rimG.addColorStop(0.45, side.main);
        rimG.addColorStop(1.0, side.lo);
        ctx.fillStyle = rimG;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, PI * 2);
        ctx.fill();

        // Thin metallic trim edge
        ctx.strokeStyle = side.rim;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = R * 0.036;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.94, 0, PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Recessed inner face
        const faceG = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.04, cx, cy, R * 0.92);
        faceG.addColorStop(0.0, side.hi);
        faceG.addColorStop(0.36, side.main);
        faceG.addColorStop(1.0, side.lo);
        ctx.fillStyle = faceG;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.72, 0, PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = R * 0.032;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.72, 0, PI * 2);
        ctx.stroke();

        // Curved glossy specular reflection
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.88, 0, PI * 2);
        ctx.clip();
        const gloss = ctx.createLinearGradient(cx - R * 0.8, cy - R * 0.8, cx + R * 0.2, cy + R * 0.15);
        gloss.addColorStop(0.0, 'rgba(255,255,255,0.42)');
        gloss.addColorStop(0.45, 'rgba(255,255,255,0.08)');
        gloss.addColorStop(0.55, 'rgba(255,255,255,0)');
        ctx.fillStyle = gloss;
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.18, cy - R * 0.24, R * 0.74, R * 0.38, -0.35, 0, PI * 2);
        ctx.fill();
        ctx.restore();
    }, 'connect4 bakelite disc');
}

function bakeC4Sprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const look = RODA_DROP[th];
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    c4RackTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const padX = S * 0.045;
        const padY = S * 0.055;
        const innerW = S - padX * 2;
        const innerH = S - padY * 2;
        const cellW = innerW / COLS;
        const cellH = innerH / ROWS;
        const holeR = Math.min(cellW, cellH) * 0.405;

        // Real East-Delta dark walnut vertical rack
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 163, horizontal: false, bevel: false, sheen: 0.24,
        }));

        // Outer beveled wood edges
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(1.5, S - 1.5); ctx.lineTo(1.5, 1.5); ctx.lineTo(S - 1.5, 1.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.moveTo(S - 1.5, 1.5); ctx.lineTo(S - 1.5, S - 1.5); ctx.lineTo(1.5, S - 1.5);
        ctx.stroke();

        // Stepped Art Deco double-rule brass/steel inlay border
        RodaMaterials.strokeDecoRule(ctx, padX * 0.36, padY * 0.32, S - padX * 0.72, S - padY * 0.64, wood.trim, 2.2, 5, 1.0);

        // Carved recessed circular slots (real depth with inner shadow & bottom catch-light)
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cx = padX + (c + 0.5) * cellW;
                const cy = padY + (ROWS - 0.5 - r) * cellH;

                // Subtle brass/steel chamfer halo around the hole rim
                ctx.strokeStyle = look.holeBot;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.arc(cx, cy, holeR + 1.5, PI * 0.10, PI * 0.90);
                ctx.stroke();

                // Dark recessed well
                const wg = ctx.createRadialGradient(cx, cy - holeR * 0.15, holeR * 0.15, cx, cy, holeR * 1.02);
                wg.addColorStop(0.0, look.wellBg);
                wg.addColorStop(0.82, look.wellBg);
                wg.addColorStop(1.0, 'rgba(0,0,0,0.68)');
                ctx.fillStyle = wg;
                ctx.beginPath();
                ctx.arc(cx, cy, holeR, 0, PI * 2);
                ctx.fill();

                // Crisp top inner shadow rim (overhang of the walnut rack)
                ctx.strokeStyle = look.holeTop;
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(cx, cy, holeR - 1.5, PI * 1.06, PI * 1.94);
                ctx.stroke();
            }
        }
    }, 'connect4 walnut rack');

    c4RedTile = paintC4Disc(1, look.red);
    c4YellowTile = paintC4Disc(2, look.yellow);
    c4DotTile = drawToTexture(3, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
}

function ensureC4Sprites() {
    if (!c4RackTile) {
        bakeC4Sprites();
        RodaTheme.onChange(bakeC4Sprites);
        RodaMaterials.loadWoodPhotos(bakeC4Sprites);
    }
}

function getDiscColor(player)
{
    return RodaTheme.hex(RODA_DROP[RodaTheme.get()][player === DISC_RED ? 'red' : 'yellow'].main);
}

function getDiscHighlight(player)
{
    return RodaTheme.hex(RODA_DROP[RodaTheme.get()][player === DISC_RED ? 'red' : 'yellow'].hi);
}

`);

    out = between(out, `function drawDisc(pos, player, scale = 1)`, `function drawBoard()`, `function drawDisc(pos, player, scale = 1)
{
    ensureC4Sprites();
    const sprite = player === DISC_RED ? c4RedTile : c4YellowTile;
    if (sprite)
        drawTile(pos, vec2(DISC_RADIUS * 2.16 * scale), sprite);
}

`);

    out = swap(out, `    drawRect(boardCenter, vec2(boardW + 0.5, boardH + 0.5), rgb(0.05, 0.05, 0.2));
    drawRect(boardCenter, vec2(boardW, boardH), hsl(.62, .75, .35));`, `    ensureC4Sprites();
    const rm = RodaTheme.reducedMotion();
    const rackW = boardW / (1 - 0.09);
    const rackH = boardH / (1 - 0.11);
    drawRect(boardCenter.add(vec2(0.10, -0.18)), vec2(rackW + 0.18, rackH + 0.18), rgb(0, 0, 0, 0.36));
    drawTile(boardCenter, vec2(rackW, rackH), c4RackTile);`);
    out = swap(out, `drawTile(pos, vec2(DISC_RADIUS * 2), icons.circle, rgb(0.02, 0.02, 0.06));`, ``);
    out = swap(out, `const pulse = 1 + sin(time * 6) * 0.1;
            drawTile(pos, vec2(DISC_RADIUS * 2.2 * pulse), icons.circle, rgb(1, 1, 1, 0.4));`,
        `const pulse = rm ? 1 : 1 + sin(time * 6) * 0.1;
            drawTile(pos, vec2(DISC_RADIUS * 2.15 * pulse), c4DotTile, rgb(1, 1, 1, 0.35));
            drawRect(pos, vec2(.58), RodaTheme.hex('#12171F'), PI / 4);
            drawRect(pos, vec2(.38), WHITE, PI / 4);`);
    out = swap(out, `const bobY = sin(time * 4) * 0.1;`, `const bobY = rm ? 0 : sin(time * 4) * 0.1;`);

    out = swap(out, `const color = getDiscColor(currentPlayer);
        drawTextScreen(playerText, vec2(screenSize.x / 2, 35), 32, color, 4, BLACK);`,
        `RodaTheme.hud(playerText, vec2(screenSize.x / 2, 35), 32, rodaSideInk(currentPlayer));`);
    out = swap(out, 'drawTextScreen(`U: Undo`, vec2(30, 30), 18,\n            rgb(0.6, 0.8, 1), 2, BLACK, \'left\');',
        'RodaTheme.hud(`U: Undo`, vec2(30, 30), 18, RodaTheme.color(\'muted\'), \'left\');');
    out = swap(out, `drawTextScreen('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64,
            rgb(1, 0.8, 0), 6, BLACK);`, `RodaTheme.banner('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64);`);
    out = swap(out, `resultColor = WHITE;`, `resultColor = RodaTheme.color('text');`);
    out = swap(out, `resultColor = winner === PLAYER_HUMAN ? rgb(0, 1, 0.3) : rgb(1, 0.3, 0.3);`,
        `resultColor = RodaTheme.color(winner === PLAYER_HUMAN ? 'good' : 'danger');`);
    out = swap(out, `resultText = winner === DISC_RED ? "AI Red Wins!" : "AI Yellow Wins!";
            resultColor = getDiscColor(winner);`, `resultText = winner === DISC_RED ? "AI Red Wins!" : "AI Yellow Wins!";
            resultColor = rodaSideInk(winner);`);
    out = swap(out, `resultText = winner === DISC_RED ? "Red Wins!" : "Yellow Wins!";
            resultColor = getDiscColor(winner);`, `resultText = winner === DISC_RED ? "Red Wins!" : "Yellow Wins!";
            resultColor = rodaSideInk(winner);`);
    out = swap(out, `drawTextScreen(resultText, vec2(screenSize.x / 2, screenSize.y / 2), 48,
            resultColor, 5, BLACK);`, `RodaTheme.banner(resultText, vec2(screenSize.x / 2, screenSize.y / 2), 48, resultColor);`);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24,
            WHITE, 3, BLACK);`, `RodaTheme.banner('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 24);`);
    out = swap(out, `drawTextScreen('U: Undo | R: Restart | ESC: Pause', vec2(screenSize.x / 2, screenSize.y - 30), 20,
        rgb(0.7, 0.7, 0.7), 2, BLACK);`,
        `RodaTheme.hud('U: Undo | R: Restart | ESC: Pause', vec2(screenSize.x / 2, screenSize.y - 30), 20, RodaTheme.color('muted'));`);

    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#ffdd00'});
`, '');
    return swap(out, `        titleFx: {fill:'neon', color:'#fd0'},
`, '');
}
