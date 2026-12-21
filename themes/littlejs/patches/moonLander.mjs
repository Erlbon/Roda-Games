// Moon Lander: the night scene stays, tuned per look, with a double-ruled horizon, a deco-banded lander and pad, and
// the instruments in a silver or slate double-line panel with Jost lettering.
export default function (html, { swap, between }) {
    let out = swap(html, `'use strict';
`, `'use strict';

const RODA = {
    sky:     RodaTheme.tones('#0C1018', '#141B29', '#03050B'),
    horizon: RodaTheme.tones('#1D2740', '#34425C', '#0B1C36'),
    far:     RodaTheme.tones('#161D2B', '#283143', '#0A1122'),
    mid:     RodaTheme.tones('#202A3C', '#39445A', '#0F1A30'),
    ground:  RodaTheme.tones('#2C374C', '#525D72', '#162644'),
    rim:     RodaTheme.tones('#C99A4E', '#D9DCE1', '#2CE6FF'),
    ocean:   RodaTheme.tones('#2F5E9E', '#4A719C', '#0B7B94'),
    land:    RodaTheme.tones('#3F8F68', '#5E9A72', '#5FAE3A'),
    cloud:   RodaTheme.tones('#E6E9EF', '#F0F1F3', '#E8F4FF'),
    hull:    RodaTheme.tones('#D8DCE4', '#E8EAEE', '#D6ECFF'),
    trim:    RodaTheme.tones('#E8A33D', '#5C8CC4', '#FF3E9D'),
    metal:   RodaTheme.tones('#8A93A8', '#9AA3B3', '#5C92BC'),
    nozzle:  RodaTheme.tones('#3A4358', '#4A5468', '#1E3A5F'),
    glass:   RodaTheme.tones('#5B9DF2', '#2F9AB4', '#2CE6FF'),
    pad:     RodaTheme.tones('#4BC08A', '#7FC98F', '#9BFF47'),
    beacon:  RodaTheme.tones('#E8A33D', '#E4C468', '#FFD147'),
};
`);

    out = swap(out, `const legCol = rgb(.66,.69,.76);`, `const legCol = RODA.metal;`);
    out = swap(out, `rgb(.28,.30,.36), .05, outline,`, `RODA.nozzle, .05, outline,`);
    out = swap(out, `const finCol = rgb(.82,.30,.26);`, `const finCol = RODA.trim;`);
    out = swap(out, `drawPoly(body, rgb(.88,.90,.95), .1, outline, this.pos, this.angle);`,
        `drawPoly(body, RODA.hull, .1, outline, this.pos, this.angle);`);
    out = swap(out, `        // nose cone accent`, `        // deco double band
        for (const y of [-.46, -.62])
            drawLine(w(vec2(-.42,y)), w(vec2(.42,y)), .05, finCol);

        // nose cone accent`);
    out = swap(out, `icons.circle, rgb(.62,.66,.74));`, `icons.circle, RODA.metal);`);
    out = swap(out, `icons.circle, rgb(.28,.55,1));`, `icons.circle, RODA.glass);`);

    out = swap(out, `        BLACK, hsl(.75,1,.1), 0, true, true);`, `        RODA.sky, RODA.horizon, 0, true, true);`);
    out = swap(out, `rgb(.35,.6,1,.22)`, `RODA.ocean.withAlpha(.25)`);
    out = swap(out, `rgb(.16,.4,.78)`, `RODA.ocean`);
    out = swap(out, `rgb(.3,.6,.42,.9)`, `RODA.land`);
    out = swap(out, `rgb(.32,.58,.4,.9)`, `RODA.land`);
    out = swap(out, `rgb(.9,.95,1,.5)`, `RODA.cloud.withAlpha(.5)`);

    out = swap(out, `        drawLineList(tops, .16, rim);     // lit surface edge`, `    {
        drawLineList(tops, .16, rim);     // lit surface edge, doubled below
        drawLineList(tops.map(p => p.subtract(vec2(0,.45))), .05, rim.withAlpha(.6));
    }`);

    out = between(out, `function renderPad()`, `function gameRender()`, `function renderPad()
{
    const c = landingPad.pos;
    // glow + slab
    drawTile(c.add(vec2(0,.1)), vec2(padWidth*1.5, 1.4), icons.circle, RODA.pad.withAlpha(.12));
    drawRect(c, vec2(padWidth, PAD_THICK), RODA.pad);
    drawRect(c.add(vec2(0,.08)), vec2(padWidth - .3, .06), RODA.sky);
    drawRect(c.add(vec2(0,-.06)), vec2(padWidth - .3, .06), RODA.sky);

    // pulsing beacons at each end
    const pulse = RodaTheme.reducedMotion() ? .8 : .6 + .4*oscillate(2.5, 1, time);
    for (const sx of [-1, 1])
    {
        const b = vec2(padX + sx*padWidth/2, padY + PAD_THICK);
        drawTile(b.add(vec2(0,.9)), vec2(2.4*pulse), icons.glow, RODA.beacon.withAlpha(.4*pulse));
        drawLine(b, b.add(vec2(0,1.8)), .22, RODA.metal);
        drawRect(b.add(vec2(0,1.9)), vec2(.42), RODA.beacon.withAlpha(pulse), PI/4);
    }
}

`);

    out = swap(out, `rgb(.07,.08,.14), 50);`, `RODA.far, 50);`);
    out = swap(out, `rgb(.12,.13,.20), 70);`, `RODA.mid, 70);`);
    out = swap(out, `rgb(.20,.20,.26), 120, rgb(.45,.47,.55));`, `RODA.ground, 120, RODA.rim);`);

    out = between(out, `    const labelW = 44, h = 13;`, `///////////////////////////////////////////////////////////////////////////////
// Startup`, `    const labelW = 44, h = 13;
    const bx = x + labelW, bw = w - labelW;
    RodaTheme.hud(label, vec2(x, y), 15, RodaTheme.color('text'), 'left');
    drawRect(vec2(bx + bw/2, y), vec2(bw+4, h+4), RodaTheme.color('lineBright'), 0, false, true);
    drawRect(vec2(bx + bw/2, y), vec2(bw+2, h+2), RodaTheme.color('sunken'), 0, false, true);
    const f = clamp(frac, 0, 1);
    drawRect(vec2(bx + bw*f/2, y), vec2(bw*f, h), color, 0, false, true);
    if (tickFrac != null)
        drawRect(vec2(bx + bw*clamp(tickFrac,0,1), y), vec2(2, h+8), RodaTheme.color('text'), 0, false, true);
}

function gameRenderPost()
{
    if (!isPlaying() || inCabinet) return;   // no instrument panel on the idle title or the demo

    const alive = player && !player.destroyed;
    const fuel = alive ? player.fuel : 0;
    const maxFuel = player ? player.maxFuel : 80;
    const vel = alive ? player.velocity.length() : 0;
    const ang = alive ? abs(player.angle) : 0;
    const alt = alive ? max(0, player.pos.y - getTerrainY(player.pos.x)) : 0;

    // --- instrument panel, top-LEFT (top-right stays clear for the toolbar) ---
    const px = 16, py = 14, pw = 252, ph = 150;
    const centre = vec2(px+pw/2, py+ph/2), size = vec2(pw, ph);
    for (const [pad, key] of [[10, 'lineBright'], [7, 'panel'], [3, 'line'], [1, 'panel']])
        drawRect(centre, size.add(vec2(pad)), RodaTheme.color(key), 0, false, true);

    RodaTheme.hud(\`LEVEL \${level}\`, vec2(px+16, py+26), 26, RodaTheme.color('accent'), 'left');
    RodaTheme.hud(\`SCORE \${totalScore}\`, vec2(px+16, py+54), 18, RodaTheme.color('text'), 'left');
    RodaTheme.hud(\`ALT \${alt.toFixed(1)}\`, vec2(px+pw-16, py+26), 18, RodaTheme.color('muted'), 'right');

    // gauges: speed/tilt read good inside the safe window, danger outside
    const fFuel = fuel/maxFuel;
    const safeC = RodaTheme.color('good'), badC = RodaTheme.color('danger');
    hudBar(px+16, py+84,  pw-32, 'FUEL', fFuel, fFuel < .25 ? badC : safeC, null);
    hudBar(px+16, py+110, pw-32, 'SPD',  vel/(SAFE_SPEED*2.2), vel < SAFE_SPEED ? safeC : badC, 1/2.2);
    hudBar(px+16, py+136, pw-32, 'TILT', ang/(SAFE_ANGLE*2.2), ang < SAFE_ANGLE ? safeC : badC, 1/2.2);

    // end-of-round messaging is handled by the menus.js dialogs (showLevelCleared /
    // showGameOver) so it works on touch; the brief delay before they appear lets
    // the landing settle / the explosion play.
}

`);
    // the menus take the look's own title style
    out = swap(out, `    setMenuTheme({accent:'#9cc4ff', font:'"Lucida Console", Monaco, monospace'});
`, '');
    out = swap(out, `        titleFx: {fill:'outline', color:'#cdf'},
`, '');
    return out;
}
