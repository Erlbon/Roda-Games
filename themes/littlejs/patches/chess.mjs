// Chess: double-rule board in the look's tones, piece sprites repainted per look, palette move markers, Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `const LIGHT_SQUARE = hsl(.1, .35, .75);
const DARK_SQUARE  = hsl(.08, .4, .42);`, `// w and b are each [fill, outline]
const RODA_CHESS = {
    deco:     {light:'#7C879E', dark:'#47536C', w:['#F2F4F8','#12171F'], b:['#10141C','#E8A33D'], last:'warn'},
    tactile:  {light:'#F0F1F3', dark:'#9AA8BC', w:['#FFFFFF','#1D2330'], b:['#1D2330','#D9DCE1'], last:'purple'},
    phosphor: {light:'#3B5B85', dark:'#1E3A5F', w:['#E8F4FF','#07090F'], b:['#05070C','#FF3E9D'], last:'warn'},
};
`);

    out = between(out, `    initDrawToTexture(4); // 4x4 = 16 tiles of 488px`, `    // A solid white disc`, `    initDrawToTexture(4); // 4x4 = 16 tiles of 488px
    paintPieceSprites();
    RodaTheme.onChange(paintPieceSprites);
`);
    out = swap(out, `drawToTexture(tile++, ctx => {`, `drawToTexture(12, ctx => {`);
    out = swap(out, `// Paint one chess glyph centered`, `function paintPieceSprites()
{
    const types = [PIECE_PAWN, PIECE_KNIGHT, PIECE_BISHOP, PIECE_ROOK, PIECE_QUEEN, PIECE_KING];
    let tile = 0;
    for (const color of [COLOR_WHITE, COLOR_BLACK]) {
        const [fill, outline] = RODA_CHESS[RodaTheme.get()][color];
        const label = color === COLOR_WHITE ? 'white ' : 'black ';
        for (const type of types)
            pieceSprites[color][type] = paintPieceTile(tile++, PIECE_GLYPHS[type], fill, outline, label + type);
    }
}

// Paint one chess glyph centered`);

    out = swap(out, `    drawRect(vec2(0, 0), vec2(boardSize + 0.4), rgb(0.1, 0.05, 0.02));`, `    const look = RODA_CHESS[RodaTheme.get()];
    const light = RodaTheme.hex(look.light), dark = RodaTheme.hex(look.dark);
    RodaTheme.frame(vec2(0, 0), vec2(boardSize), dark, [.4, .26, .12]);`);
    out = swap(out, `isLight ? LIGHT_SQUARE : DARK_SQUARE`, `isLight ? light : dark`);
    out = swap(out, `rgb(1, 1, 0.3, 0.25)`, `RodaTheme.color(look.last, .45)`);
    out = swap(out, `rgb(1, 0.2, 0.2, 0.45)`, `RodaTheme.color('danger', .7)`);
    out = swap(out, `const hintAlpha = 0.3 + sin(time * 4) * 0.15;`,
        `const hintAlpha = RodaTheme.reducedMotion() ? .4 : .4 + sin(time * 4) * .15;`);
    out = swap(out, `rgb(0.3, 1, 0.5, hintAlpha)`, `RodaTheme.color('good', hintAlpha)`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.4)`, `RodaTheme.color('good', .7)`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.7)`, `RodaTheme.color('good', .95)`);
    out = swap(out, `rgb(0.4, 0.9, 0.4, 0.6)`, `RodaTheme.color('good', .9)`);
    out = swap(out, `const lblColor = rgb(0.8, 0.7, 0.5);`, `const lblColor = RodaTheme.color('muted');`);

    out = swap(out, `drawTextScreen(playerText, vec2(screenSize.x / 2, 35), 28, WHITE, 4, BLACK);`,
        `RodaTheme.hud(playerText, vec2(screenSize.x / 2, 35), 28, RodaTheme.color('text'));`);
    out = swap(out, `drawTextScreen('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64, rgb(1, 0.8, 0), 6, BLACK);`,
        `RodaTheme.banner('GAME OVER', vec2(screenSize.x / 2, screenSize.y / 2 - 60), 64);`);
    out = swap(out, `drawTextScreen(banner, vec2(screenSize.x / 2, screenSize.y / 2), 36, WHITE, 5, BLACK);`,
        `RodaTheme.banner(banner, vec2(screenSize.x / 2, screenSize.y / 2), 36);`);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 22, rgb(0.7,0.7,0.7), 2, BLACK);`,
        `RodaTheme.banner('Press R to restart or ESC to pause', vec2(screenSize.x / 2, screenSize.y / 2 + 60), 22);`);
    out = swap(out, `drawTextScreen(hintText, vec2(screenSize.x / 2, screenSize.y - 30), 18, rgb(0.7, 0.7, 0.7), 2, BLACK);`,
        `RodaTheme.hud(hintText, vec2(screenSize.x / 2, screenSize.y - 13), 18, RodaTheme.color('muted'));`);

    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#b5793c', font:'Georgia, serif'});
`, '');
    return swap(out, `        titleFx: {fill:'3d'},
`, '');
}
