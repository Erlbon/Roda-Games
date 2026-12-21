// Go: double-rule board in the look's tones, rimmed black and white stones, diamond territory marks, Jost HUD.

// what Go and Capture Go have in common: the board, the stones, the turn line and the menu colours
export function goLook(html, { swap, between }) {
    let out = between(html, `// Draw a single stone (circle + specular highlight).`, `// Draw the board: background`, `// black and white are each [fill, rim]
const RODA_GO = {
    deco:     {board:'#5A6680', line:'#D2A85C', black:['#0C0F15','#2A3142'], white:['#EEF1F6','#B8C0CF'], last:'warn'},
    tactile:  {board:'#BCC2CB', line:'#4A5263', black:['#1D2330','#0B0E15'], white:['#FFFFFF','#7A828E'], last:'accent'},
    phosphor: {board:'#1E3A5F', line:'#5A9BC8', black:['#05070C','#FF3E9D'], white:['#E8F4FF','#7BA8C7'], last:'warn'},
};

// [fill, rim] of one side in the current look
const rodaStone = stoneColor => RODA_GO[RodaTheme.get()][stoneColor === STONE_BLACK ? 'black' : 'white']
    .map(hex => RodaTheme.hex(hex));

// Draw a single stone (circle + specular highlight).
function drawStone(pos, stoneColor, scale)
{
    scale = scale === undefined ? 1 : scale;
    const r = STONE_RADIUS * scale;
    const [fill, rim] = rodaStone(stoneColor);

    // Shadow
    drawTile(pos.add(vec2(0.05, -0.05)), vec2(r * 0.96), icons.circle, rgb(0, 0, 0, 0.28));

    drawTile(pos, vec2(r), icons.circle, rim);
    drawTile(pos, vec2(r * .86), icons.circle, fill);

    // Specular highlight — upper-left
    const off = r * 0.2;
    drawTile(pos.add(vec2(-off, off)), vec2(r * 0.3), icons.circle,
        rgb(1, 1, 1, stoneColor === STONE_BLACK ? .35 : .75));
}

`);

    out = between(out, `    // Wooden board background.`, `    // Grid lines`, `    const look = RODA_GO[RodaTheme.get()];
    RodaTheme.frame(vec2(0, 0), vec2(boardHalf * 2), RodaTheme.hex(look.board), [.24, .16, .08]);

`);
    out = swap(out, `const lineColor = rgb(0.18, 0.12, 0.06);`, `const lineColor = RodaTheme.hex(look.line);`);
    out = swap(out, `const pulse  = 1 + sin(time * 6) * 0.1;`, `const pulse  = RodaTheme.reducedMotion() ? 1 : 1 + sin(time * 6) * 0.1;`);
    out = swap(out, `hsl(0.12, 0.9, 0.55, 0.55)`, `RodaTheme.color(look.last, .85)`);
    out = between(out, `            const ghostColor = currentPlayer === STONE_BLACK`, `            drawTile(pos, vec2(STONE_RADIUS), icons.circle, ghostColor);`,
        `            const ghostColor = rodaStone(currentPlayer)[0];
            ghostColor.a = alpha;
`);
    out = swap(out, `const turnColor = currentPlayer === STONE_BLACK ? rgb(0.85, 0.85, 0.85) : rgb(1, 1, 1);
        drawTextScreen(turnText, vec2(20, 102), 26, turnColor, 4, BLACK, 'left');`,
        `RodaTheme.hud(turnText, vec2(20, 102), 26, RodaTheme.color('text'), 'left');`);
    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#c79a4b'});
`, '');
    return swap(out, `        titleFx: {fill:'outline'},
`, '');
}

export default function (html, { swap, between }) {
    let out = goLook(html, { swap, between });
    out = between(out, `                // Shade owned empty points (territory).`, `        // Dead stones:`, `                // Mark owned empty points (territory).
                if (ownerMap[i] !== STONE_EMPTY)
                {
                    const [fill, rim] = rodaStone(ownerMap[i]);
                    drawRect(pos, vec2(.28), rim, PI / 4);
                    drawRect(pos, vec2(.19), fill, PI / 4);
                }
            }
        }
`);
    out = swap(out, `rgb(1, 0.2, 0.2, 0.4)`, `RodaTheme.color('danger', .55)`);

    out = swap(out, 'drawTextScreen(`Captures  B ${blackCaptures} · W ${whiteCaptures}`, vec2(20, 30), 24, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`Captures  B ${blackCaptures} · W ${whiteCaptures}`, vec2(20, 30), 24, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, 'drawTextScreen(`Pass (${consecutivePasses}/2)`, vec2(20, 60), 24, hsl(0.1, 0.9, 0.6), 4, BLACK, \'left\');',
        'RodaTheme.hud(`Pass (${consecutivePasses}/2)`, vec2(20, 60), 24, RodaTheme.color(\'accent\'), \'left\');');
    out = swap(out, `drawTextScreen('GO', vec2(cx, cy - 90), 64, hsl(0.1, 0.9, 0.55), 6, BLACK);`,
        `RodaTheme.banner('GO', vec2(cx, cy - 90), 64, RodaTheme.color('accent'));`);
    out = swap(out, `resultColor = winner === null ? WHITE : humanWon ? rgb(0,1,0.3) : rgb(1,0.3,0.3);`,
        `resultColor = RodaTheme.color(winner === null ? 'text' : humanWon ? 'good' : 'danger');`);
    out = swap(out, `resultColor = WHITE;
        }`, `resultColor = RodaTheme.color('text');
        }`);
    out = swap(out, `drawTextScreen(resultText, vec2(cx, cy - 30), 52, resultColor, 5, BLACK);`,
        `RodaTheme.banner(resultText, vec2(cx, cy - 30), 52, resultColor);`);
    out = swap(out, 'drawTextScreen(`Black ${finalScore.black}  ·  White ${finalScore.white}  (komi ${GO_KOMI})`,\n                vec2(cx, cy + 24), 30, WHITE, 4, BLACK);',
        'RodaTheme.banner(`Black ${finalScore.black}  ·  White ${finalScore.white}  (komi ${GO_KOMI})`,\n                vec2(cx, cy + 24), 30);');
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(cx, cy + 72), 22, WHITE, 3, BLACK);`,
        `RodaTheme.banner('Press R to restart or ESC to pause', vec2(cx, cy + 72), 22);`);
    out = swap(out, `drawTextScreen('Click to place · P: Pass · R: Restart · ESC: Pause',
            vec2(sw / 2, sh - 28), 18, rgb(0.6, 0.6, 0.6), 2, BLACK);`,
        `RodaTheme.hud('Click to place · P: Pass · R: Restart · ESC: Pause',
            vec2(sw / 2, sh - 16), 18, RodaTheme.color('muted'));`);

    // the word is wider than the square toolbar button at icon size
    out = swap(out, `label:'PASS',`,
        `label: Object.assign(document.createElement('span'), {textContent: 'PASS', style: 'font: 600 .5em Jost, sans-serif'}),`);
    return out;
}
