// Klondike: woven baize felt table, clean toolbar clearance margin so right-side buttons never overlap cards,
// and Roda palette highlights. The 1920s Art Deco deck comes from cards.mjs.
export default function (html, { swap }) {
    let out = swap(html, `canvasClearColor = new Color().setHex('#264d40');   // felt green`, `canvasClearColor = RODA_FELT;`);
    out = swap(out, `cameraFit(vec2(0, (topY + bottomY)/2), vec2(cardsW, topY - bottomY),
        { top: TOP_MARGIN, right: 1, bottom: 1, left: 1 });`, `cameraFit(vec2(0, (topY + bottomY)/2), vec2(cardsW, topY - bottomY),
        { top: TOP_MARGIN, right: 6.2, bottom: 1, left: 1.5 });`);
    out = swap(out, `function gameRender()
{`, `function gameRender()
{
    drawRodaFeltTable();`);
    out = swap(out, `// longer be recycled. Draw a red ✕ over the empty stock slot.`, `// longer be recycled. Draw a danger ✕ over the empty stock slot.`);
    out = swap(out, `const x = new Color(1, 0.3, 0.3, 0.7);`, `const x = RodaTheme.color('danger', .85);`);
    out = swap(out, `const HOVER_TINT = new Color(0.55, 0.8, 1.0, 0.4);
    const DROP_TINT  = new Color(0.3, 1.0, 0.4, 0.4);`, `const HOVER_TINT = RodaTheme.color('accent', .32);
    const DROP_TINT  = RodaTheme.color('good', .42);`);
    out = swap(out, `//   blue  = "this would lift if you click" (hover, hand empty)`, `//   accent = "this would lift if you click" (hover, hand empty)`);
    out = swap(out, `    setMenuTheme({accent:'#22aa88', font:'Georgia, serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'hardshadow', color:'#2a8', shadow:'#fff'},
`, '');
    return swap(out, `icon:     '🎉',`, `icon:     '◆',`);
}
