// Drop Four: the rack in the look's tones inside a double rule, red and yellow discs, marked winning line, Jost HUD.

export default function (html, { swap, between }) {
    let out = between(html, `function getDiscColor(player)`, `function drawDisc(pos, player, scale = 1)`, `// red and yellow are each [fill, highlight]
const RODA_DROP = {
    deco:     {rack:'#2F3A52', hole:'#0E131B', red:['#D64545','#F09090'], yellow:['#F2C14E','#FFE2A0']},
    tactile:  {rack:'#4A719C', hole:'#D9DCE1', red:['#A82B2B','#D97777'], yellow:['#F2C12E','#FFE08A']},
    phosphor: {rack:'#1E3A5F', hole:'#050810', red:['#FF3355','#FF9AAB'], yellow:['#FFD147','#FFF0B8']},
};

// palette red and gold read as lettering in every look, unlike the disc fills
const rodaSideInk = player => RodaTheme.color(player === DISC_RED ? 'danger' : 'warn');

function getDiscColor(player)
{
    return RodaTheme.hex(RODA_DROP[RodaTheme.get()][player === DISC_RED ? 'red' : 'yellow'][0]);
}

function getDiscHighlight(player)
{
    return RodaTheme.hex(RODA_DROP[RodaTheme.get()][player === DISC_RED ? 'red' : 'yellow'][1]);
}

`);

    out = swap(out, `    drawRect(boardCenter, vec2(boardW + 0.5, boardH + 0.5), rgb(0.05, 0.05, 0.2));
    drawRect(boardCenter, vec2(boardW, boardH), hsl(.62, .75, .35));`, `    const look = RODA_DROP[RodaTheme.get()];
    const rm = RodaTheme.reducedMotion();
    RodaTheme.frame(boardCenter, vec2(boardW, boardH), RodaTheme.hex(look.rack), [.5, .34, .16]);`);
    out = swap(out, `drawTile(pos, vec2(DISC_RADIUS * 2), icons.circle, rgb(0.02, 0.02, 0.06));`,
        `drawTile(pos, vec2(DISC_RADIUS * 2), icons.circle, RodaTheme.hex(look.hole));`);
    out = swap(out, `const pulse = 1 + sin(time * 6) * 0.1;
            drawTile(pos, vec2(DISC_RADIUS * 2.2 * pulse), icons.circle, rgb(1, 1, 1, 0.4));`,
        `const pulse = rm ? 1 : 1 + sin(time * 6) * 0.1;
            drawTile(pos, vec2(DISC_RADIUS * 2.2 * pulse), icons.circle, rgb(1, 1, 1, 0.4));
            drawRect(pos, vec2(.62), RodaTheme.hex('#12171F'), PI / 4);
            drawRect(pos, vec2(.42), WHITE, PI / 4);`);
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
