// Wordly: East-Delta dark walnut letter-board frame, linen porcelain/slate recessed wells,
// raised embossed mechanical typewriter keycaps, glossy scored tiles, Jost typography.
export default function (html, { swap, between }) {
    let out = swap(html, `<script src="../templates/engineLoader.js`,
        `<script src="../templates/textureGenerator.js"></script>\n<script src="../templates/engineLoader.js`);
    out = swap(out, `        titleFx: {fill:'shine', color:'#6aaa64', spacing:0.12},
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
// STATE`, `const MARKS = {
    deco:     { correct: '#3FB37D', present: '#E29E38', absent: '#394356', key: '#435068' },
    tactile:  { correct: '#3F7D2E', present: '#D4A018', absent: '#5E6570', key: '#F8F9FA' },
    phosphor: { correct: '#1FA85C', present: '#FFD147', absent: '#33466B', key: '#243C64' },
};
let wlFrameTile = null;
function bakeWordlySprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    wlFrameTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.055);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 293, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.34, pad * 0.34, S - pad * 0.68, S - pad * 0.68, wood.trim, 2.2, 5, 1.0);
        ctx.fillStyle = light ? '#EBEDF0' : '#131822';
        ctx.fillRect(pad, pad, S - pad * 2, S - pad * 2);
        RodaMaterials.paintLinenOverlay(ctx, pad, pad, S - pad * 2, S - pad * 2, light ? 0.03 : 0.045);
    }, 'wordly walnut letter board');
}
function ensureWordlySprites() {
    if (!wlFrameTile) {
        bakeWordlySprites();
        RodaTheme.onChange(bakeWordlySprites);
        RodaMaterials.loadWoodPhotos(bakeWordlySprites);
    }
}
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
const ink = fill => RodaTheme.hex(.299 * fill.r + .587 * fill.g + .114 * fill.b > .55 ? '#12171F' : '#FFFFFF');

`);

    out = between(out, `function drawCell(pos, size, fill, border, letter, textCol) {`, `function drawGrid() {`,
        `function drawCell(pos, size, fill, border, letter) {
    const light = RodaTheme.palette().isLight;
    if (border) {
        // Recessed letter well with inner shadow & crisp ceramic tile face
        drawRect(pos.add(vec2(0, -0.04)), size, rgb(1, 1, 1, light ? 0.65 : 0.12));
        drawRect(pos, size, border);
        drawRect(pos, size.subtract(vec2(.09)), fill);
        drawRect(pos.add(vec2(0, size.y * 0.41)), vec2(size.x - .12, .05), rgb(0, 0, 0, light ? 0.08 : 0.25));
    } else {
        // Glossy raised scored tile with top specular sheen & cast shadow
        drawRect(pos.add(vec2(0.03, -0.07)), size, rgb(0, 0, 0, light ? 0.22 : 0.42));
        RodaTheme.bevel(pos, size, fill, .10);
        drawRect(pos.add(vec2(0, size.y * 0.36)), vec2(size.x - .22, .06), rgb(1, 1, 1, 0.34));
    }
    if (letter) drawText(letter, pos, size.y * .64, border ? RodaTheme.color('text') : ink(fill), 0, BLACK, 'center', RodaTheme.font, '700');
}

`);
    out = swap(out, `    const submittedRow = guesses.length - 1;`, `    ensureWordlySprites();
    const submittedRow = guesses.length - 1;
    const gridCenter = tilePos((ROWS - 1) / 2, (COLS - 1) / 2);
    const gridW = (COLS * STEP - GAP + .45) / (1 - 0.11);
    const gridH = (ROWS * STEP - GAP + .45) / (1 - 0.11);
    drawRect(gridCenter.add(vec2(0.08, -0.14)), vec2(gridW + 0.18, gridH + 0.18), rgb(0, 0, 0, 0.32));
    drawTile(gridCenter, vec2(gridW, gridH), wlFrameTile);`);
    out = swap(out, `let letter = '', fill = pal.tile, border = pal.border, textCol = pal.text;`,
        `let letter = '', fill = pal.tile, border = pal.border;`);
    out = swap(out, `drawCell(p, size, fill, border, letter, textCol);`, `drawCell(p, size, fill, border, letter);`);

    out = between(out, `        // Untried keys are a clear medium gray`, `function gameRender() {`,
        `        // Mechanical raised typewriter keycaps; proven-absent letters sink flat
        if (st === 'absent') {
            drawRect(k.pos, k.size.scale(.94), RodaTheme.color('sunken'));
            drawRect(k.pos.add(vec2(0, k.size.y * .40)), vec2(k.size.x * .90, .05), rgb(0, 0, 0, .14));
            drawText(k.label, k.pos, k.size.y * .5, RodaTheme.color('muted', .48), 0, BLACK, 'center', RodaTheme.font, '600');
            continue;
        }
        const fill = st ? pal[st] : pal.key;
        const light = RodaTheme.palette().isLight;
        // Physical keycap side skirt / depth
        drawRect(k.pos.add(vec2(0, -0.09)), k.size, RodaTheme.shade(fill, light ? .68 : .45));
        drawRect(k.pos.add(vec2(0, 0.01)), k.size.subtract(vec2(.04, .06)), fill);
        drawRect(k.pos.add(vec2(0, k.size.y * .38)), vec2(k.size.x - .18, .055), rgb(1, 1, 1, light ? .78 : .28));
        drawText(k.label, k.pos.add(vec2(0, 0.02)), k.size.y * .5, st ? ink(fill) : pal.text, 0, BLACK, 'center', RodaTheme.font, '700');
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
