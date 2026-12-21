// FreeCell: the look's green felt and highlight colours. The deck and slots come from cards.mjs.
export default function (html, { swap }) {
    let out = swap(html, `canvasClearColor = new Color().setHex('#264d40');   // felt green`, `canvasClearColor = RODA_FELT;`);
    out = swap(out, `const HOVER_TINT = new Color(0.55, 0.8, 1.0, 0.4);
    const DROP_TINT  = new Color(0.3, 1.0, 0.4, 0.4);`, `const HOVER_TINT = RodaTheme.color('accent', .35);
    const DROP_TINT  = RodaTheme.color('good', .45);`);
    out = swap(out, `//   blue  = "this would lift if you click" (hover, hand empty)`, `//   accent = "this would lift if you click" (hover, hand empty)`);
    out = swap(out, `icon:     '🎉',`, `icon:     '◆',`);
    out = swap(out, `    setMenuTheme({accent:'#33cc66', font:'Tahoma, Geneva, sans-serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'shine', color:'#3c6'},
`, '');
    return swap(out, `icon:     '😶',`, `icon:     '◇',`);
}
