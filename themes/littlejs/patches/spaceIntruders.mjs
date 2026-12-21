// Space Intruders: the night sky stays, tuned per look, inside a double-line frame; five jewel tones for the invader
// rows, brass/steel shields lit from above, Jost HUD. The CRT glass stays off in the light look.
export default function (html, { swap, between }) {
    const all = (text, from, to) => swap(text, from, to).replaceAll(from, () => to);

    let out = swap(html, `'use strict';
`, `'use strict';

const RODA = {
    sky:    RodaTheme.tones('#10151E', '#1E2532', '#05070E'),
    red:    RodaTheme.tones('#E66767', '#E2787C', '#FF3E9D'),
    green:  RodaTheme.tones('#4BC08A', '#7FC98F', '#9BFF47'),
    blue:   RodaTheme.tones('#5B9DF2', '#74B4EA', '#2CE6FF'),
    purple: RodaTheme.tones('#B084EB', '#B79BDD', '#C06CFF'),
    gold:   RodaTheme.tones('#E8A33D', '#E4C468', '#FFD147'),
    ship:   RodaTheme.tones('#9CCBFF', '#C2DAF5', '#8AF3FF'),
    shot:   RodaTheme.tones('#E6E9EF', '#F0F1F3', '#E8F4FF'),
    bomb:   RodaTheme.tones('#F6C775', '#F2D98C', '#FFE08A'),
    shield: RodaTheme.tones('#96702F', '#8E9BB0', '#2F7F9A'),
    label:  RodaTheme.tones('#E8A33D', '#9FB8D6', '#2CE6FF'),
};
`);

    out = between(out, `// HUD text in the engine's pixel font`, `function drawSpriteBitmapScreen`, `function drawHudText(text, pos, size, color, align='center')
{
    drawTextScreen(text, pos, size * 1.2, color, size / 8, rgb(0,0,0,.75), align, RodaTheme.font);
}

`);

    out = all(out, `rgb(.2,.9,.95)`, `RODA.ship`);
    out = all(out, `rgb(.95,.95,.95)`, `RODA.shot`);
    out = swap(out, `rgb(.95,.3,.3));`, `RODA.red);`);
    out = between(out, `            rgb(.95,.2,.2),   // row 0`, `        ];
        const base`, `            RODA.red, RODA.green, RODA.blue, RODA.purple, RODA.gold
`);
    out = swap(out, `rgb(.95,.95,.2)); // Larger, yellow for visibility`, `RODA.bomb); // Larger for visibility`);
    out = swap(out, `this.color = rgb(.95,.25,.25);`, `this.color = RODA.shield;`);
    out = swap(out, `        const sz = vec2(ps, ps);`, `        const sz = vec2(ps, ps);
        const lit = RodaTheme.shade(this.color, 1.35);`);
    out = swap(out, `drawRect(vec2(ox + gx * ps + half, py), sz, this.color);`,
        `drawRect(vec2(ox + gx * ps + half, py), sz, this.alive[rowStart + this.gridW + gx] ? this.color : lit);`);
    out = swap(out, `vec2(3, 1.4), rgb(.95,.25,.25));`, `vec2(3, 1.4), RODA.red);`);
    out = swap(out, `[rgb(1,1,0), rgb(0,1,1), rgb(1,0,1), rgb(0,1,0)]`, `[RODA.gold, RODA.blue, RODA.purple, RODA.green]`);
    out = swap(out, `const flash = sin(t + i * 1.5) > 0 ? 1 : 0.4;`,
        `const flash = RodaTheme.reducedMotion() || sin(t + i * 1.5) > 0 ? 1 : 0.4;`);
    out = swap(out, `SPRITE_PIXEL, rgb(.95,.25,.25), 1.4);`, `SPRITE_PIXEL, RODA.red, 1.4);`);

    out = swap(out, `    new PostProcessPlugin(tvShader);`, `    // no CRT glass in the light look
    const crt = () => RodaTheme.palette().isLight ? undefined : tvShader;
    new PostProcessPlugin(crt());
    RodaTheme.onChange(() => postProcess.setShaderCode(crt()));`);

    out = between(out, `function gameRender()`, `function gameRenderPost()`, `function gameRender()
{
    drawRect(cameraPos, levelSize.add(vec2(20,20)), RODA.sky);
    RodaTheme.frame(cameraPos, vec2(59.5, 33.25), RODA.sky, [.36, .24, .1]);

    // double rule right below the player
    drawRect(vec2(levelSize.x/2, playerY - .78), vec2(levelSize.x - 1, .1), RODA.label);
    drawRect(vec2(levelSize.x/2, playerY - 1), vec2(levelSize.x - 1, .05), RODA.label);
}

`);

    out = swap(out, `const color = rgb(.2,.95,.25);`, `const color = RODA.label;`);
    out = swap(out, `        const pulse = 0.7 + sin(levelAnnounce * 0.15) * 0.3;
        const announceColor = rgb(.2 * pulse, .95 * pulse, .25 * pulse);`,
        `        const pulse = RodaTheme.reducedMotion() ? 1 : 0.7 + sin(levelAnnounce * 0.15) * 0.3;
        const announceColor = RodaTheme.shade(RODA.label, pulse);`);
    out = swap(out, `80, announceColor, 'center', true);`, `80, announceColor);`);
    out = swap(out, `32, RODA.shot, 'center', true);`, `32, RODA.shot);`);
    // the menus take the look's own title style
    out = swap(out, `    setMenuTheme({accent:'#46d846', radius:0});
`, '');
    out = swap(out, `        titleFx: {fill:'neon', motion:'float', sparkle:true, color:'#3f3'},
`, '');
    return swap(out, `80, rgb(.95,.25,.25), 'center', true);`, `80, RODA.red);`);
}
