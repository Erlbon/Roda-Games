// Checkers: double-rule board in the look's tones, ringed red and black men, palette move markers, Jost HUD.

export default function (html, { swap, between }) {
    let out = between(html, `function drawPiece(pos, piece, scale = 1)`, `function drawBoard()`, `const RODA_CHECKERS = {
    deco: {
        light:'#7C879E', dark:'#47536C', last:'warn', crown:'#E8A33D', ink:'#12171F',
        red:{main:'#D04848', rim:'#7E2424', hi:'#F09A9A'}, black:{main:'#10141C', rim:'#8F9BB5', hi:'#4A556D'},
    },
    tactile: {
        light:'#F0F1F3', dark:'#9AA8BC', last:'purple', crown:'#F0F1F3', ink:'#1D2330',
        red:{main:'#A53030', rim:'#6B1C1C', hi:'#D57A7A'}, black:{main:'#232A3A', rim:'#0D1119', hi:'#6A748A'},
    },
    phosphor: {
        light:'#3B5B85', dark:'#16294A', last:'warn', crown:'#FFD147', ink:'#07090F',
        red:{main:'#FF3B5C', rim:'#8C1630', hi:'#FFB0BE'}, black:{main:'#05070C', rim:'#2CE6FF', hi:'#2A4A70'},
    },
};

function drawPiece(pos, piece, scale = 1)
{
    const r = PIECE_RADIUS * scale;
    const look = RODA_CHECKERS[RodaTheme.get()];
    const side = playerOf(piece) === PLAYER_RED ? look.red : look.black;

    // Shadow
    drawTile(pos.add(vec2(0.1, -0.1)), vec2(r * 2 * 0.95), icons.circle, rgb(0, 0, 0, 0.3));

    const main = RodaTheme.hex(side.main);
    const rim  = RodaTheme.hex(side.rim);

    drawTile(pos, vec2(r * 2),        icons.circle, rim);
    drawTile(pos, vec2(r * 2 * 0.88), icons.circle, main);
    drawTile(pos, vec2(r * 2 * 0.7),  icons.circle, rim);
    drawTile(pos, vec2(r * 2 * 0.62), icons.circle, main);
    drawTile(pos.add(vec2(-0.18 * scale, 0.18 * scale)), vec2(r * 2 * 0.28), icons.circle, RodaTheme.hex(side.hi));

    if (isKing(piece))
    {
        drawTile(pos, vec2(r * 2 * 0.5), icons.circle, RodaTheme.hex(look.crown));
        drawText('K', pos.add(vec2(0, -0.04)), r * .9, RodaTheme.hex(look.ink));
    }
}

`);

    out = swap(out, `    drawRect(vec2(0, 0), vec2(boardWorldSize + 0.6), hsl(.08, .7, .12));
    drawRect(vec2(0, 0), vec2(boardWorldSize + 0.3), hsl(.08, .6, .25));`, `    const look = RODA_CHECKERS[RodaTheme.get()];
    const rm = RodaTheme.reducedMotion();
    RodaTheme.frame(vec2(0, 0), vec2(boardWorldSize), RodaTheme.hex(look.dark), [.6, .4, .18]);`);
    out = swap(out, `const color = light ? hsl(.1, .4, .8) : hsl(.07, .7, .22);`,
        `const color = RodaTheme.hex(light ? look.light : look.dark);`);
    out = swap(out, `rgb(1, 1, 0.3, 0.2)`, `RodaTheme.color(look.last, .35)`);
    out = swap(out, `rgb(1, 1, 0.3, 0.3)`, `RodaTheme.color(look.last, .55)`);
    out = swap(out, `const pulse = 1 + sin(time * 5) * 0.08;`, `const pulse = rm ? 1 : 1 + sin(time * 5) * 0.08;`);
    out = swap(out, `rgb(0.3, 1, 0.3, 0.35)`, `RodaTheme.color('good', .7)`);
    // captures get a diamond as well as their own colour
    out = swap(out, `const color = m.capture ? rgb(1, 0.3, 0.3, 0.7) : rgb(0.3, 1, 0.4, 0.6);
            drawTile(pos, vec2(PIECE_RADIUS * 2 * 0.6), icons.circle, color);`, `if (m.capture)
                drawRect(pos, vec2(PIECE_RADIUS * .85), RodaTheme.color('danger', .9), PI / 4);
            else
                drawTile(pos, vec2(PIECE_RADIUS * 2 * 0.6), icons.circle, RodaTheme.color('good', .9));`);
    out = swap(out, `const hintAlpha = 0.3 + sin(time * 4) * 0.15;`, `const hintAlpha = rm ? .4 : .4 + sin(time * 4) * .15;`);
    out = swap(out, `rgb(0.3, 1, 0.5, hintAlpha)`, `RodaTheme.color('good', hintAlpha)`);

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
