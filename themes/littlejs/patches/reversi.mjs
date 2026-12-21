// Reversi: the look's green cloth in a double-rule housing, rimmed black and white discs, Jost HUD.

export default function (html, { swap, between }) {
    let out = between(html, `function drawDiscFlip(pos, color, scaleX = 1, scaleY = 1)`, `function drawFlippingDisc(`, `// black and white are each [fill, rim]
const RODA_REVERSI = {
    deco:     {felt:'#27604C', line:'#10322A', black:['#0C0F15','#3A4358'], white:['#EEF1F6','#A7B0C0'], last:'warn'},
    tactile:  {felt:'#5F8F6B', line:'#3A5E45', black:['#1D2330','#0B0E15'], white:['#FFFFFF','#AEB3BB'], last:'danger'},
    phosphor: {felt:'#0F3B2A', line:'#3F8A4A', black:['#05070C','#FF3E9D'], white:['#E8F4FF','#7BA8C7'], last:'warn'},
};

// [fill, rim] of one side in the current look
const rodaDisc = color => RODA_REVERSI[RodaTheme.get()][color === DISC_BLACK ? 'black' : 'white']
    .map(hex => RodaTheme.hex(hex));

function drawDiscFlip(pos, color, scaleX = 1, scaleY = 1)
{
    const radiusX = DISC_RADIUS * scaleX;
    const radiusY = DISC_RADIUS * scaleY;
    const [fill, rim] = rodaDisc(color);

    // Shadow (ellipse)
    drawTile(pos.add(vec2(0.08, -0.08)), vec2(radiusX * 2 * 0.95, radiusY * 2 * 0.95), icons.circle, rgb(0, 0, 0, 0.3));

    // Disc with highlight
    drawTile(pos, vec2(radiusX * 2, radiusY * 2), icons.circle, rim);
    drawTile(pos, vec2(radiusX * 2 * 0.86, radiusY * 2 * 0.86), icons.circle, fill);
    drawTile(pos.add(vec2(-0.15 * scaleX, 0.15 * scaleY)), vec2(radiusX * 2 * 0.3, radiusY * 2 * 0.3), icons.circle,
        rgb(1, 1, 1, color === DISC_BLACK ? .35 : .75));
}

`);

    out = swap(out, `    drawRect(boardCenter, vec2(boardWorldSize + 0.4), rgb(0.1, 0.1, 0.1));
    drawRect(boardCenter, vec2(boardWorldSize), rgb(0.15, 0.5, 0.15));`, `    const look = RODA_REVERSI[RodaTheme.get()];
    RodaTheme.frame(boardCenter, vec2(boardWorldSize), RodaTheme.hex(look.felt), [.4, .26, .12]);
    const lineColor = RodaTheme.hex(look.line);`);
    // one swap each for the vertical and the horizontal grid lines
    out = swap(out, `rgb(0.1, 0.35, 0.1)`, `lineColor`);
    out = swap(out, `rgb(0.1, 0.35, 0.1)`, `lineColor`);
    out = swap(out, `const pulseSize = 1 + sin(time * 5) * 0.12;
        drawTile(pos, vec2(DISC_RADIUS * 2.3 * pulseSize), icons.circle, hsl(.15,1,.4));
        drawTile(pos, vec2(DISC_RADIUS * 2.1 * pulseSize), icons.circle, hsl(.15,1,.5));`,
        `const pulseSize = RodaTheme.reducedMotion() ? 1 : 1 + sin(time * 5) * 0.12;
        drawTile(pos, vec2(DISC_RADIUS * 2.3 * pulseSize), icons.circle, RodaTheme.color(look.last));`);
    out = between(out, `            const color = currentPlayer === DISC_BLACK ?
                rgb(0.3, 0.3, 0.3,`, `            drawTile(pos, vec2(DISC_RADIUS * 0.8), icons.circle, color);`,
        `            const [color, rim] = rodaDisc(currentPlayer);
            color.a = rim.a = isHover ? 1 : .7;
            drawTile(pos, vec2(DISC_RADIUS * 0.96), icons.circle, rim);
`);

    out = swap(out, 'drawTextScreen(`Black: ${blackScore}`, vec2(30, 30), 32, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`Black: ${blackScore}`, vec2(30, 30), 32, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, 'drawTextScreen(`White: ${whiteScore}`, vec2(30, 70), 32, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`White: ${whiteScore}`, vec2(30, 70), 32, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, `const color = currentPlayer === DISC_BLACK ? rgb(0.3, 0.3, 0.3) : rgb(0.95, 0.95, 0.95);
        drawTextScreen(playerText, vec2(30, 110), 28, color, 4, BLACK, 'left');`,
        `RodaTheme.hud(playerText, vec2(30, 110), 28, RodaTheme.color('accent'), 'left');`);
    out = swap(out, 'drawTextScreen(`U: Undo (${moveHistory.length})`, vec2(30, 145), 18,\n            rgb(0.6, 0.8, 1), 2, BLACK, \'left\');',
        'RodaTheme.hud(`U: Undo (${moveHistory.length})`, vec2(30, 145), 18, RodaTheme.color(\'muted\'), \'left\');');
    // between, not swap: several of these source lines end in a space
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
