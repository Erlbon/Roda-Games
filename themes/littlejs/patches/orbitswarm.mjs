// OrbitSwarm: deep space stays, tuned per look, with a double rule round the battlefield; planets are discs in thin
// double rims, grey, blue and red for neutral, yours and the enemy's.
export default function (html, { swap, between }) {
    let out = swap(html, `const OWNER_AI      = 2;
`, `const OWNER_AI      = 2;

const RODA = {
    space: RodaTheme.tones('#10151E', '#1C2331', '#05070E'),
    rule:  RodaTheme.tones('#C99A4E', '#AEB7C8', '#2CE6FF'),
    paper: RodaTheme.tones('#E6E9EF', '#F0F1F3', '#E8F4FF'),
    good:  RodaTheme.tones('#4BC08A', '#7FC98F', '#9BFF47'),
};
const RODA_OWNER = [
    RodaTheme.tones('#9AA4B5', '#B4BAC6', '#9298AC'),   // neutral
    RodaTheme.tones('#5B9DF2', '#6FB4E8', '#2CE6FF'),   // player
    RodaTheme.tones('#E66767', '#E2787C', '#FF3E9D'),   // AI
];
`);

    out = swap(out, `        const defenderHue = ownerHue(planet.owner);
        spawnExplosion(arrivalPos, defenderHue);`, `        spawnExplosion(arrivalPos, ownerColor(planet.owner));`);

    out = swap(out, `        const baseHue = rng.float(0, 1);`, `        const baseHue = rng.float(.55, .75);    // cool clouds only`);
    out = between(out, `    // set additive blending
    setAdditiveBlendMode();`, `    // Nebulas (sorted by size, larger first)`, `    // Deep space background
    drawRect(vec2(0, 0), vec2(500, 300), RODA.space);

    // double rule round the battlefield
    for (const [pad, alpha] of [[1.6, .55], [.8, .3]])
    {
        const h = WORLD_SIZE.add(vec2(pad)).scale(.5);
        drawLineList([vec2(-h.x, -h.y), vec2(h.x, -h.y), h, vec2(-h.x, h.y)], .08, RODA.rule.withAlpha(alpha), true);
    }

    // set additive blending
    setAdditiveBlendMode();

`);

    out = swap(out, `function spawnExplosion(pos, hue)`, `function spawnExplosion(pos, color)`);
    out = swap(out, `    const c0 = hsl(hue, .9, .6), c1 = hsl(hue, .9, .6, 0);`, `    const c0 = color, c1 = color.withAlpha(0);`);

    out = between(out, `function ownerHue(owner)`, `function planetAt(pos)`, `// k dims the owner's tone
function ownerColor(owner, alpha=1, k=1)
{
    const c = RodaTheme.shade(RODA_OWNER[owner], k);
    c.a = alpha;
    return c;
}

// a disc in a thin double rim, lit from the upper left
function drawPlanetBody(pos, radius, owner, k)
{
    drawCircleSprite(pos, radius*2, ownerColor(owner, .95, k), .14, ownerColor(owner));
    drawCircle(pos, radius*1.72, CLEAR_BLACK, .05, ownerColor(owner, .55));
    drawDotSprite(pos.add(lightDir.scale(radius*.28)), radius*1.5, ownerColor(owner, .3));
}

`);

    out = between(out, `    drawCircleSprite(p1, r1*2,`, `    // Orbiting blue ships around blue planet`,
        `    drawPlanetBody(p1, r1, OWNER_PLAYER, .4);

`);
    out = swap(out, `hsl(.58, .85, .65));`, `ownerColor(OWNER_PLAYER));`);
    out = between(out, `    drawCircleSprite(p2, r2*2,`, `    // Orbiting red ships around red planet`,
        `    drawPlanetBody(p2, r2, OWNER_AI, .4);

`);
    out = swap(out, `hsl(.02, .85, .6));`, `ownerColor(OWNER_AI));`);
    out = between(out, `    drawCircleSprite(p3, r3*2,`, `    const neutralShipCount = 4;`,
        `    drawPlanetBody(p3, r3, OWNER_NEUTRAL, .35);

`);
    out = swap(out, `hsl(0, .1, .55));`, `ownerColor(OWNER_NEUTRAL, 1, .8));`);

    out = between(out, `function drawPlanet(p)`, `    // orbiting ship visuals (neutral + player only)`, `function drawPlanet(p)
{
    const sel = p == selectedPlanet;
    const isTarget = p == dragTarget;  // Check if this is the send target

    if (sel)
    {
        drawCircleSprite(p.pos, p.radius*2 + .65, RODA.paper.withAlpha(.15));
        drawCircleSprite(p.pos, p.radius*2 + .95, RODA.paper.withAlpha(.08));
    }

    // Highlight send target planet with pulsing glow
    if (isTarget && dragSource)
    {
        const targetPulse = RodaTheme.reducedMotion() ? .5 : .5 + .5 * sin(time * 9);
        const glow = RODA_OWNER[OWNER_PLAYER];
        drawCircleSprite(p.pos, p.radius*2 + 1.8 + targetPulse * .4, glow.withAlpha(.35 + targetPulse * .15));
        drawCircleSprite(p.pos, p.radius*2 + 1.2 + targetPulse * .3, glow.withAlpha(.45 + targetPulse * .2));
        drawCircleSprite(p.pos, p.radius*2 + .6 + targetPulse * .2, glow.withAlpha(.55 + targetPulse * .25));
    }

    // Hazy atmosphere layer BEHIND planet using dot tiles (drawn before planet)
    const haze = p.owner ? 1 : .5;
    setAdditiveBlendMode();
    drawDotSprite(p.pos, p.radius*2 + 2.5, ownerColor(p.owner, .15*haze));
    drawDotSprite(p.pos, p.radius*2 + 1.5, ownerColor(p.owner, .25*haze));
    setAdditiveBlendMode(false);

    drawPlanetBody(p.pos, p.radius, p.owner, sel ? .7 : p.owner ? .45 : .35);

    // selection ring - inside the capacity ring for visibility
    if (sel)
    {
        drawCircle(p.pos, p.radius*2 + .45, CLEAR_BLACK, .18, RODA.paper);
        drawCircle(p.pos, p.radius*2 + .85, CLEAR_BLACK, .06, RODA.paper.withAlpha(.5));
    }

    // subtle production ring
    drawCircle(p.pos, p.radius*2 + .7, CLEAR_BLACK, .05, ownerColor(p.owner, .25));

    // capacity ring (player only)
    if (p.owner == OWNER_PLAYER)
    {
        const frac = clamp((p.ships|0) / max(1, p.capacity));
        const capR = p.radius + .62;
        const thick = .24;

        drawCircle(p.pos, capR*2, CLEAR_BLACK, thick, RODA.paper.withAlpha(.14));

        const segs = 56;
        const start = -PI/2;
        const endSeg = (frac * segs) | 0;
        const col = ownerColor(p.owner, .85);

        for (let s = 0; s < endSeg; ++s)
        {
            const a0 = start + (s / segs) * 6.28;
            const a1 = start + ((s + 1) / segs) * 6.28;
            const p0 = p.pos.add(vec2(cos(a0), sin(a0)).scale(capR));
            const p1 = p.pos.add(vec2(cos(a1), sin(a1)).scale(capR));
            drawLine(p0, p1, thick, col);
        }
    }

`);
    out = swap(out, `drawWedge(pos, tdir, .26, hsl(hue, p.owner ? .8 : .2, .65, .75));`,
        `drawWedge(pos, tdir, .26, ownerColor(p.owner, .8));`);
    out = swap(out, `const textCol = p.owner == OWNER_PLAYER ? hsl(0,0,1) : hsl(.02, .9, .85);`,
        `const textCol = p.owner == OWNER_PLAYER ? RODA.paper : ownerColor(OWNER_AI);`);
    out = swap(out, `drawText(p.ships|0, p.pos, 1.6, hsl(0, 0, .85), .18, hsl(0,0,0));`,
        `drawText(p.ships|0, p.pos, 1.6, RODA_OWNER[OWNER_NEUTRAL], .18, hsl(0,0,0));`);

    out = between(out, `        const beamHue = ownerHue(OWNER_PLAYER);`, `        // Scale line thickness`,
        `        const beam = RODA_OWNER[OWNER_PLAYER];

        // Pulsing effect for drag line
        const pulse = RodaTheme.reducedMotion() ? .5 : .5 + .5 * sin(time * 8);
`);
    out = swap(out, `hsl(beamHue, .85, .55, outerAlpha));`, `beam.withAlpha(outerAlpha));`);
    out = swap(out, `hsl(beamHue, .95, .78, innerAlpha));`, `beam.lerp(RODA.paper, .6).withAlpha(innerAlpha));`);
    out = swap(out, `1.2, hsl(0,0,1), .18, hsl(0,0,0));`, `1.2, RODA.paper, .18, hsl(0,0,0));`);

    out = swap(out, `vec2(cx, helpY), 18, hsl(0,0,.7), 3, hsl(0,0,0));`,
        `vec2(cx, helpY), 18, RODA_OWNER[OWNER_NEUTRAL], 3, hsl(0,0,0));`);
    out = swap(out, `18, hsl(.14, .8, .6), 3, hsl(0,0,0));`, `18, RODA.paper, 3, hsl(0,0,0));`);
    out = swap(out, `100, hsl(gameOver==1?.33:.02, .9, .6), 12, hsl(0,0,0));`,
        `100, gameOver == 1 ? RODA.good : RODA_OWNER[OWNER_AI], 12, hsl(0,0,0));`);
    out = swap(out, `40, hsl(0,0,1), 6, hsl(0,0,0));`, `40, RODA.paper, 6, hsl(0,0,0));`);
    // the menus take the look's own title style
    out = swap(out, `    setMenuTheme({accent:'#33ccff', font:'"Lucida Console", Monaco, monospace'});
`, '');
    out = swap(out, `        titleFx: 'neon',
`, '');
    return swap(out, `28, hsl(0,0,.8), 5, hsl(0,0,0));`, `28, RODA_OWNER[OWNER_NEUTRAL], 5, hsl(0,0,0));`);
}
