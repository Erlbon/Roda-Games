// Robo Rescue: the arena follows the look (brushed silver, slate or night blue) inside a double-line frame, robots and
// family in the look's tones, shots that each keep their own colour, Jost HUD.
export default function (html, { swap }) {
    const all = (text, from, to) => swap(text, from, to).replaceAll(from, () => to);
    let out = html;

    out = swap(out, `'use strict';
`, `'use strict';

const RODA = {
    text:     RodaTheme.live('text'),
    bg:       RodaTheme.live('bg'),
    muted:    RodaTheme.live('muted'),
    accent:   RodaTheme.live('accent'),
    paper:    RodaTheme.tones('#E6E9EF', '#FFFFFF', '#E8F4FF'),
    red:      RodaTheme.tones('#E66767', '#A8302F', '#FF4757'),
    green:    RodaTheme.tones('#4BC08A', '#3F7D2E', '#86E63A'),
    blue:     RodaTheme.tones('#5B9DF2', '#2F6BB0', '#2CE6FF'),
    pink:     RodaTheme.tones('#F7A8D8', '#C0559E', '#FFB0F0'),   // well away from the robots' red
    purple:   RodaTheme.tones('#B084EB', '#6A4C86', '#C06CFF'),
    gold:     RodaTheme.tones('#E8B84A', '#9A7400', '#FFD147'),
    shell:    RodaTheme.tones('#FF9A5C', '#B9521A', '#FF9A45'),
    skin:     RodaTheme.tones('#F2C9B8', '#D4957F', '#FFC2D6'),
};
// the colours that cycle (prog, invulnerable player) stay readable on silver
const rodaHue = (hue, s, l) => hsl(hue, s, RodaTheme.palette().isLight ? l*.62 : l);
`);

    // arena: the frame brightens with the accent on the wave-start sweep
    const start = out.indexOf(`function gameRender()`), end = out.indexOf(`    for (const p of particles) p.render();`);
    if (start < 0 || end < start) throw new Error('arena drawing not found');
    out = out.slice(0, start) + `function gameRender()
{
    drawRect(cameraPos, vec2(200), RODA.bg);

    if (waveStartSweep > 0)
    {
        const sweep = waveStartSweep / 50;
        drawRect(vec2(0), arenaSize.add(vec2(.5 + sweep * .9)), RodaTheme.color('accent', sweep));
        waveStartSweep--;
    }
    RodaTheme.frame(vec2(0), arenaSize, RodaTheme.color('sunken'));

` + out.slice(end);

    // the shade over the safe zone was too faint to see on black, and would be a grey box on silver
    out = swap(out, `    drawRect(vec2(0), vec2(safeZoneRadius*2), rgb(0,0,0,.08));\n`, '');

    // particles
    out = swap(out, `c = rgb(.95, .95, .95);                 // white torso chunks`, `c = RODA.text;                          // torso chunks`);
    out = swap(out, `c = rgb(1, .25, .25);                   // red helmet chunks`, `c = RODA.red;                           // helmet chunks`);
    out = swap(out, `c = hsl(rand(0, 1), 1, .65);            // rainbow accent`,
        `c = RodaTheme.hex(RodaTheme.palette().bricks[randInt(6)]);   // bright flecks`);

    // lives icons match the player
    out = swap(out, `    const body     = rgb(.95, .95, .95);
    const head     = rgb(1, .2, .2);
    const headDark = rgb(.55, .05, .05);
    const dark     = rgb(.25, .25, .3);
    const eyes     = rgb(1, 1, 1);`, `    const body     = RODA.text;
    const head     = RODA.red;
    const headDark = RodaTheme.shade(RODA.red, .55);
    const dark     = RODA.muted;
    const eyes     = RODA.paper;`);
    out = swap(out, `drawText(this.text, this.pos, .9, c, .06, rgb(0,0,0,a));`,
        `drawText(this.text, this.pos, .9, c, .06, RodaTheme.color('bg', a));`);

    // player bullet: blue
    out = swap(out, `        const c = hsl(this.huePhase, 1, .65);
        // outer glow streak`, `        const c = RODA.blue;
        // outer glow streak`);
    out = swap(out, `drawRect(this.pos, vec2(.1, 1), rgb(1,1,1), angle);`, `drawRect(this.pos, vec2(.1, 1), RODA.text, angle);`);
    // spark: red
    out = swap(out, `        const c = hsl(this.phase, 1, .65);`, `        const c = RODA.red;`);
    out = swap(out, `drawRect(this.pos, vec2(.18), rgb(1,1,1));`, `drawRect(this.pos, vec2(.18), RODA.text);`);
    // cruise missile: purple trail, pink head
    out = swap(out, `const c = hsl((this.huePhase + i * .03) % 1, 1, .55);`, `const c = RODA.purple;`);
    out = swap(out, `const head = hsl(this.huePhase, 1, .65);`, `const head = RODA.pink;`);
    out = swap(out, `drawRect(this.pos, vec2(.15), rgb(1, 1, .9));`, `drawRect(this.pos, vec2(.15), RODA.text);`);

    // electrodes cycle through the look's tones, as the original cycled the rainbow
    out = swap(out, `        const p = .92 + sin(this.pulse) * .08;   // subtle breathing, no rotation`,
        `        const still = RodaTheme.reducedMotion();
        const p = still ? .92 : .92 + sin(this.pulse) * .08;   // subtle breathing, no rotation`);
    out = swap(out, `        const dark  = hsl(this.hue, 1, .45);
        const light = hsl(this.hue, 1, .75);`, `        const dark  = RodaTheme.hex(RodaTheme.palette().bricks[still ? 1 : floor(this.hue * 5)]);
        const light = RodaTheme.shade(dark, 1.35);`);
    out = swap(out, `drawRect(this.pos, vec2(.22 * p), rgb(1,1,1));`, `drawRect(this.pos, vec2(.22 * p), RODA.paper);`);

    out = all(out, `this.flash ? rgb(1,1,1) : rgb(1, 1, 1);`, `RODA.paper;`).replaceAll(`this.flash ? rgb(1,1,1)`, `this.flash ? RODA.text`);

    for (const [from, to] of [
        // grunt
        [`scoreGrunt, rgb(1,.4,.4));`, `scoreGrunt, RODA.red);`],
        [`: rgb(.95,.25,.25);
        const dark = rgb(.5, .08, .08);`, `: RODA.red;
        const dark = RodaTheme.shade(RODA.red, .55);`],
        // hulk
        [`const body = rgb(.35, .55, .35), skin = rgb(.55, .75, .45), dark = rgb(.18, .3, .18);`,
            `const body = RodaTheme.shade(RODA.green, .85), skin = RODA.green.lerp(RODA.paper, .3), dark = RodaTheme.shade(RODA.green, .45);`],
        // brain
        [`scoreBrain, rgb(.4, 1, .4));`, `scoreBrain, RODA.green);`],
        [`rgb(1, rand(.3, .7), 1)));`, `RODA.pink.lerp(RODA.paper, rand(.5))));`],
        [`burst(this.possessing.pos, 30, rgb(1, .3, .9));`, `burst(this.possessing.pos, 30, RODA.pink);`],
        [`: rgb(.35, .5, 1);    // blue body (matches FAQ)
        const dark = rgb(.1, .2, .55);
        const brainPink = rgb(1, .55, .75);
        const brainWrinkle = rgb(.7, .15, .35);`, `: RODA.blue;          // blue body (matches FAQ)
        const dark = RodaTheme.shade(RODA.blue, .55);
        const brainPink = RODA.pink;
        const brainWrinkle = RodaTheme.shade(RODA.pink, .62);`],
        [`rgb(1, .8, .9, .7));`, `brainPink.lerp(RODA.paper, .6).withAlpha(.7));`],
        // prog
        [`scoreProg, rgb(1, .2, .85));`, `scoreProg, RODA.pink);`],
        [`const c = hsl((this.huePhase + rand(-.1, .1)) % 1, 1, .65);`,
            `const c = rodaHue((this.huePhase + rand(-.1, .1)) % 1, 1, .65);`],
        [`const baseC = flicker ? rgb(1, 1, 1) : hsl(this.huePhase, 1, .65);`,
            `const baseC = flicker ? RODA.text : rodaHue(this.huePhase, 1, .65);`],
        [`const skin = flicker ? rgb(1, 1, 1) : hsl((this.huePhase + .15) % 1, .85, .55);`,
            `const skin = flicker ? RODA.text : rodaHue((this.huePhase + .15) % 1, .85, .55);`],
        // spheroid
        [`scoreSpheroid, rgb(1, .3, .3));`, `scoreSpheroid, RODA.red);`],
        [`: rgb(1, .25 + sin(this.phase)*.15, .25);
        const inner = rgb(1, .7, .7);`, `: RodaTheme.shade(RODA.red, 1 + sin(this.phase)*.15);
        const inner = RODA.red.lerp(RODA.paper, .55);`],
        [`rgb(1, .2, .2, .25), this.phase * .3);`, `RODA.red.withAlpha(.25), this.phase * .3);`],
        [`drawRect(this.pos, vec2(.5), rgb(1, .95, .85));
        drawRect(this.pos, vec2(.22), rgb(1,1,1));`, `drawRect(this.pos, vec2(.5), RODA.paper);
        drawRect(this.pos, vec2(.22), RODA.gold);`],
        // enforcer
        [`scoreEnforcer, rgb(.4, .6, 1));`, `scoreEnforcer, RODA.blue);`],
        [`rgb(.4, .6, 1, a * .35));`, `RODA.blue.withAlpha(a * .35));`],
        [`rgb(.6, .8, 1, a));`, `RODA.blue.withAlpha(a));`],
        [`rgb(1, 1, 1, a));
            return;`, `RODA.paper.withAlpha(a));
            return;`],
        [`: rgb(.4, .6, 1);
        const dark = rgb(.1, .25, .55);
        const yellow = rgb(1, .85, .25);`, `: RODA.blue;
        const dark = RodaTheme.shade(RODA.blue, .5);
        const yellow = RODA.gold;`],
        [`burst(this.pos, 22, rgb(1, .4, .4));`, `burst(this.pos, 22, RODA.red);`],
        [`rgb(.3, .4, .65));
        drawRect(this.pos.add(vec2( .3, -.45 - trackBob)), vec2(.18, .12), rgb(.3, .4, .65));`,
            `RodaTheme.shade(RODA.blue, .75));
        drawRect(this.pos.add(vec2( .3, -.45 - trackBob)), vec2(.18, .12), RodaTheme.shade(RODA.blue, .75));`],
        [`vec2(.4, .06), rgb(1, .3, .3));`, `vec2(.4, .06), RODA.red);`],
        // tank shell
        [`burst(this.pos, 6, rgb(1, .5, .2));`, `burst(this.pos, 6, RODA.shell);`],
        [`rgb(1, .3, .1, .4));
        drawRect(this.pos, vec2(.4), rgb(1, .5, .2));
        drawRect(this.pos, vec2(.22), rgb(1, 1, .6));`, `RODA.shell.withAlpha(.4));
        drawRect(this.pos, vec2(.4), RODA.shell);
        drawRect(this.pos, vec2(.22), RODA.paper);`],
        // tank
        [`scoreTank, rgb(1, .25, .3));`, `scoreTank, RODA.red);`],
        [`rgb(.95, .22, .28, a * .35));
            drawRect(this.pos, vec2(1.1 * s, .9 * s),  rgb(1, .4, .4, a));
            drawRect(this.pos, vec2(.5 * s),           rgb(1, 1, .6, a));`, `RODA.red.withAlpha(a * .35));
            drawRect(this.pos, vec2(1.1 * s, .9 * s),  RODA.red.withAlpha(a));
            drawRect(this.pos, vec2(.5 * s),           RODA.gold.withAlpha(a));`],
        [`: rgb(.95, .22, .28);    // red body
        const dark = rgb(.35, .05, .08);
        const blue = rgb(.3, .55, 1);
        const blueDark = rgb(.1, .25, .65);`, `: RODA.red;              // red body
        const dark = RodaTheme.shade(RODA.red, .4);
        const blue = RODA.blue;
        const blueDark = RodaTheme.shade(RODA.blue, .55);`],
        [`drawRect(this.pos, vec2(.3, .3), rgb(1, .9, .3));`, `drawRect(this.pos, vec2(.3, .3), RODA.gold);`],
        // quark
        [`scoreQuark, rgb(.4, .6, 1));`, `scoreQuark, RODA.blue);`],
        [`burst(this.pos, 22, rgb(.4, .6, 1));`, `burst(this.pos, 22, RODA.blue);`],
        [`        const xCol = rgb(.3, .5, 1);
        const xDark = rgb(.1, .25, .65);`, `        const xCol = RODA.blue;
        const xDark = RodaTheme.shade(RODA.blue, .55);`],
        [`rgb(.6, .7, 1, .25));`, `RODA.blue.withAlpha(.25));`],
        [`rgb(.2, .35, .8));`, `RodaTheme.shade(RODA.blue, .8));`],
        // humans
        [`burst(this.pos, 30, rgb(1, 1, .3));`, `burst(this.pos, 30, RODA.gold);`],
        [`\`\${humanRescueBonus}\`, rgb(1,1,.4)));`, `\`\${humanRescueBonus}\`, RODA.gold));`],
        [`burst(this.pos, 22, rgb(1, .5, .5));`, `burst(this.pos, 22, RODA.pink);`],
        [`            { body: rgb(1, .45, .75), head: rgb(1, .85, .7), hair: rgb(.85, .55, .25) },
            { body: rgb(.3, .55, 1),  head: rgb(1, .85, .7), hair: rgb(.25, .15, .1)  },
            { body: rgb(1, .9, .25),  head: rgb(1, .85, .7), hair: rgb(.95, .65, .15) },`,
            `            { body: RODA.pink, head: RODA.skin, hair: RODA.gold },
            { body: RODA.blue, head: RODA.skin, hair: RodaTheme.shade(RODA.blue, .4) },
            { body: RODA.gold, head: RODA.skin, hair: RodaTheme.shade(RODA.gold, .6) },`],
        [`? rgb(1,1,1) : c.body;`, `? RODA.text : c.body;`],
        // player
        [`const body     = isInvuln ? hsl(hue, 1, .7)              : rgb(.95, .95, .95);
        const head     = isInvuln ? hsl((hue + .33) % 1, 1, .6) : rgb(1, .2, .2);
        const headDark = isInvuln ? hsl((hue + .33) % 1, 1, .3) : rgb(.55, .05, .05);
        const dark     = isInvuln ? hsl((hue + .66) % 1, .8, .4): rgb(.25, .25, .3);
        const eyes = rgb(1, 1, 1);`, `const body     = isInvuln ? rodaHue(hue, 1, .7)              : RODA.text;
        const head     = isInvuln ? rodaHue((hue + .33) % 1, 1, .6) : RODA.red;
        const headDark = isInvuln ? rodaHue((hue + .33) % 1, 1, .3) : RodaTheme.shade(RODA.red, .55);
        const dark     = isInvuln ? rodaHue((hue + .66) % 1, .8, .4): RODA.muted;
        const eyes = RODA.paper;`],
        // bursts
        [`burst(player.pos, 90, rgb(.3,.9,1));
        ringBurst(player.pos, rgb(.4,1,1), 18);`, `burst(player.pos, 90, RODA.blue);
        ringBurst(player.pos, RODA.blue, 18);`],
        [`e.hitColor || rgb(.9,.9,1), 10);`, `e.hitColor || RODA.text, 10);`],
        [`burst(this.pos, 90, rgb(.4,.9,1));
        ringBurst(this.pos, rgb(.6, 1, 1), 24);`, `burst(this.pos, 90, RODA.blue);
        ringBurst(this.pos, RODA.blue, 24);`],
        [`burst(b.pos, 4, rgb(.6,1,.6));`, `burst(b.pos, 4, RODA.green);`],
        [`burst(eb.pos, 10, rgb(1,1,.5));`, `burst(eb.pos, 10, RODA.gold);`],
        [`\`\${scoreEnemyBullet}\`, rgb(1,1,.5)));`, `\`\${scoreEnemyBullet}\`, RODA.gold));`],
        [`burst(el.pos, 18, rgb(.6, 1, 1));`, `burst(el.pos, 18, RODA.blue);`],
        [`'EXTRA LIFE', rgb(.4, 1, 1)));`, `'EXTRA LIFE', RODA.accent));`],
        // overlays and HUD
        [`drawRect(cameraPos, vec2(200), rgb(1, 1, 1, a));`, `drawRect(cameraPos, vec2(200), RodaTheme.color('text', a));`],
        [`const size = 60 + t * 60;                       // zoom 60→120`,
            `const size = RodaTheme.reducedMotion() ? 90 : 60 + t * 60;   // zoom 60→120`],
        [`        const hue = (time * .3) % 1;
        const c = hsl(hue, .8, .7);
`, ``],
        [`rgb(c.r, c.g, c.b, a), 7, rgb(0, 0, 0, a));`, `RodaTheme.color('accent', a), 7, RodaTheme.color('bg', a));`],
        [`30, hsl(0, 0, 1, a), 4, hsl(0, 0, 0, a));`, `30, RodaTheme.color('text', a), 4, RodaTheme.color('bg', a));`],
        [`48, rgb(.4,1,1), 7, hsl(0,0,0), 'left');`, `48, RODA.accent, 7, RODA.bg, 'left');`],
        [`36, rgb(.85,.85,.85), 5, hsl(0,0,0), 'left');`, `36, RODA.muted, 5, RODA.bg, 'left');`],
        [`26, rgb(.6, .85, .85), 4, hsl(0,0,0), 'left');`, `26, RODA.muted, 4, RODA.bg, 'left');`],
        [`48, rgb(1,.8,.3), 7, hsl(0,0,0), 'right');`, `48, RODA.accent, 7, RODA.bg, 'right');`],
        [`90, rgb(1,.8,.3), 6, rgb(0,0,0));`, `90, RODA.accent, 6, RODA.bg);`],
        [`30, rgb(.9,.9,1), 4, rgb(0,0,0));`, `30, RODA.text, 4, RODA.bg);`],
    ])
        out = swap(out, from, to);

    // the menus take the look's own title style
    out = swap(out, `    setMenuTheme({accent:'#ff3333'});
`, '');
    out = swap(out, `        titleFx: {fill:'neon', motion:'float', sparkle:true, color:'#ff3333'},
`, '');
    out = all(out, `36, rgb(.7,1,1), 5, hsl(0,0,0), 'left');`, `36, RODA.text, 5, RODA.bg, 'left');`);
    return all(out, `burst(el.pos, 14, rgb(.5, 1, 1));`, `burst(el.pos, 14, RODA.blue);`);
}
