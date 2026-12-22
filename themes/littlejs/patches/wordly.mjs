// Wordly: silver/slate tiles and raised keys, Jost. Right, misplaced and absent letters keep their own colours in every look.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'shine', color:'#6aaa64', spacing:0.12},
`, '');
    out = swap(out, `submitBest: false, onContinue: () => quitToTitle() });
    } else {`, `submitBest: false, titleFx: null, onContinue: () => quitToTitle() });
    } else {`);
    out = swap(out, `            showGameOverDialog({ won: true, customMessage: lines.join('\\n'),
                submitBest: false,`, `            showGameOverDialog({ won: true, customMessage: lines.join('\\n'),
                submitBest: false, titleFx: null,`);
    out = swap(out, `customMessage: 'The word was ' + answer,
                submitBest: false,`, `customMessage: 'The word was ' + answer,
                submitBest: false, titleFx: null,`);

    out = between(out, `function palette() {`, `///////////////////////////////////////////////////////////////////////////////
// STATE`, `// amber and phosphor green are too close to the yellow for the look's own 'good'
const MARKS = {
    deco:     { correct: '#4BC08A', present: '#E8A33D', absent: '#384359', key: '#4E5E7C' },
    tactile:  { correct: '#3F7D2E', present: '#D2A21C', absent: '#5A616C', key: '#FFFFFF' },
    phosphor: { correct: '#1F9E55', present: '#FFD147', absent: '#33466B', key: '#2A4A78' },
};
function palette() {
    const marks = MARKS[RodaTheme.get()];
    const light = RodaTheme.palette().isLight;
    return {
        correct: RodaTheme.hex(highContrast ? '#f5793a' : marks.correct),
        present: RodaTheme.hex(highContrast ? '#85c0f9' : marks.present),
        absent: RodaTheme.hex(marks.absent),
        key: RodaTheme.hex(marks.key),
        tile: RodaTheme.color(light ? 'panel' : 'sunken'), border: RodaTheme.color('lineBright'),
        text: RodaTheme.color('text'), bg: RodaTheme.color('bg'),
    };
}
// dark or white lettering, whichever reads on that fill
const ink = fill => RodaTheme.hex(.299 * fill.r + .587 * fill.g + .114 * fill.b > .55 ? '#12171F' : '#FFFFFF');

`);

    out = between(out, `function drawCell(pos, size, fill, border, letter, textCol) {`, `function drawGrid() {`,
        `function drawCell(pos, size, fill, border, letter) {
    if (border) {
        drawRect(pos, size, border);
        drawRect(pos, size.subtract(vec2(.1)), fill);
    } else
        RodaTheme.bevel(pos, size, fill, .1);
    if (letter) drawText(letter, pos, size.y * .65, border ? RodaTheme.color('text') : ink(fill), 0, BLACK, 'center', RodaTheme.font, '700');
}

`);
    out = swap(out, `    const submittedRow = guesses.length - 1;`, `    const submittedRow = guesses.length - 1;
    RodaTheme.frame(tilePos((ROWS - 1) / 2, (COLS - 1) / 2),
        vec2(COLS * STEP - GAP + .4, ROWS * STEP - GAP + .4), RodaTheme.color('bg'));`);
    out = swap(out, `let letter = '', fill = pal.tile, border = pal.border, textCol = pal.text;`,
        `let letter = '', fill = pal.tile, border = pal.border;`);
    out = swap(out, `drawCell(p, size, fill, border, letter, textCol);`, `drawCell(p, size, fill, border, letter);`);

    out = between(out, `        // Untried keys are a clear medium gray`, `function gameRender() {`,
        `        // Untried keys stand raised; letters proven NOT in the word lie flat with faded lettering.
        if (st === 'absent') {
            drawRect(k.pos, k.size.scale(.94), RodaTheme.color('sunken'));
            drawText(k.label, k.pos, k.size.y * .5, RodaTheme.color('muted', .5), 0, BLACK, 'center', RodaTheme.font, '600');
            continue;
        }
        const fill = st ? pal[st] : pal.key;
        RodaTheme.bevel(k.pos, k.size, fill, .1);
        drawText(k.label, k.pos, k.size.y * .5, st ? ink(fill) : pal.text, 0, BLACK, 'center', RodaTheme.font, '600');
    }
}

`);

    out = swap(out, `drawText('THE WORD WAS', vec2(0, -0.85), 0.7, hsl(0,0,.85));`,
        `drawText('THE WORD WAS', vec2(0, -0.85), 0.7, RodaTheme.color('muted'));`);
    return between(out, `    if (message && !messageTimer.elapsed())`, `///////////////////////////////////////////////////////////////////////////////
engineInit(`, `    if (message && !messageTimer.elapsed())
        drawTextScreen(message, vec2(mainCanvasSize.x/2, mainCanvasSize.y*.10),
            36, RodaTheme.color('text'), 10, RodaTheme.color('panel'));
    if (reviewMode)
        drawTextScreen('tap or ESC to exit', vec2(mainCanvasSize.x/2, mainCanvasSize.y*.94),
            26, RodaTheme.color('text'), 9, RodaTheme.color('panel'));
}

`);
}
