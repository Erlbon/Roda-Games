// Boomer: the rooftop at night in each look's colours, a double cornice on the building, bevelled buckets and a Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `// Bomb types — each has its own color`, `// Roster grows by one type each wave`, `// Bomb types — each has its own color + movement, introduced one per wave then
// mixed randomly:
//   normal — falls straight down (classic)
//   fast   — red, drops much faster
//   drift  — blue, slides sideways and bounces off the inner screen edges
//   wavy   — purple, weaves in a sine wave around a fixed (clamped) column
// Night colours per look; each bomb is [body, rim, highlight].
const RODA_NIGHT = {
    tactile: {
        sky:'#1E2537', wall:'#3B4456', shade:'#323A4B', light:'#475165', ledge:'#8E949C', cap:'#D9DCE1',
        frame:'#262E3E', lit:'#7F9CC4', dark:'#2B3447', ground:'#2A3040', kerb:'#8E949C',
        leaf:'#2F4A45', leaf2:'#3B5B52', trunk:'#2A3040', bucket:'#C8CCD3', bucketHi:'#F0F1F3',
        hud:'#F0F1F3', accent:'#9CC3EE',
        normal:['#0E131B', '#C8CCD3', '#6B7385'], fast:['#9B2D2D', '#FF8A80', '#FFC4BD'],
        drift:['#1F7A8C', '#6FE0F0', '#C2F4FA'], wavy:['#6A4C86', '#C9A4F0', '#E6D3FA'],
    },
    deco: {
        sky:'#0E131B', wall:'#1B2232', shade:'#171C27', light:'#232C41', ledge:'#A96E1B', cap:'#E8A33D',
        frame:'#0E131B', lit:'#8A6322', dark:'#121926', ground:'#171C27', kerb:'#4E5E7C',
        leaf:'#1F3A30', leaf2:'#28493B', trunk:'#2A2118', bucket:'#E8A33D', bucketHi:'#F6C775',
        hud:'#E6E9EF', accent:'#F6C775',
        normal:['#0E131B', '#9AA4B5', '#4E5E7C'], fast:['#8C2F2F', '#E66767', '#F6A5A5'],
        drift:['#2C5A99', '#5B9DF2', '#A9CBFA'], wavy:['#5B3F8A', '#B084EB', '#D6BEF6'],
    },
    phosphor: {
        sky:'#050810', wall:'#0C1221', shade:'#090E1A', light:'#121C33', ledge:'#1E3A5F', cap:'#2CE6FF',
        frame:'#050810', lit:'#0B6F86', dark:'#080D18', ground:'#0C1221', kerb:'#2CE6FF',
        leaf:'#123A2A', leaf2:'#1A5238', trunk:'#1E3A5F', bucket:'#9BFF47', bucketHi:'#D6FFB0',
        hud:'#E8F4FF', accent:'#2CE6FF',
        normal:['#050810', '#7BA8C7', '#1E3A5F'], fast:['#8A1F55', '#FF3E9D', '#FF9CCB'],
        drift:['#0B7B94', '#2CE6FF', '#8AF3FF'], wavy:['#5E2D87', '#C06CFF', '#E0B8FF'],
    },
};
const night = (key, alpha = 1) => RodaTheme.hex(RODA_NIGHT[RodaTheme.get()][key], alpha);
`);

    out = swap(out, `icon: '🪣', title: 'BUCKET BONUS!',`, `icon: '◆', title: 'BUCKET BONUS!',`);

    // no orange fire lettering on the silver panel
    out = swap(out, `titleFx: {fill:'fire', motion:'heartbeat'},`, `titleFx: {motion:'heartbeat'},`);

    // sky and building
    out = swap(out, `    drawRect(vec2(0, 0), vec2(120, 60), hsl(.66, .35, .08));`, `    canvasClearColor = night('sky');
    drawRect(vec2(0, 0), vec2(120, 60), canvasClearColor);`);
    out = between(out, `    // Body
    drawRect(vec2(bx, buildingMid)`, `    // Windows
    const cols = 9`, `    // Body
    drawRect(vec2(bx, buildingMid), vec2(bw, buildingH), night('wall'));
    // Vertical edge shading
    drawRect(vec2(bx - bw/2 + 0.3, buildingMid), vec2(0.6, buildingH), night('shade'));
    drawRect(vec2(bx + bw/2 - 0.3, buildingMid), vec2(0.6, buildingH), night('light'));
    // Roof ledge / parapet, with a double cornice under it
    drawRect(vec2(bx, buildingTop + 0.15), vec2(bw + 0.6, 0.5), night('light'));
    drawRect(vec2(bx, buildingTop + 0.4), vec2(bw + 1.0, 0.2), night('cap'));
    drawRect(vec2(bx, buildingTop - 0.28), vec2(bw, 0.07), night('ledge'));
    drawRect(vec2(bx, buildingTop - 0.48), vec2(bw, 0.07), night('ledge'));

`);
    out = between(out, `        // Frame
        drawRect(vec2(x, y)`, `function drawPineTree(x, y, size) {`, `        // Frame
        drawRect(vec2(x, y), vec2(winW + 0.18, winH + 0.18), night('frame'));
        // Glass
        drawRect(vec2(x, y), vec2(winW, winH), night(lit ? 'lit' : 'dark'));
        // Crossbars
        drawRect(vec2(x, y), vec2(0.08, winH), night('frame'));
        drawRect(vec2(x, y), vec2(winW, 0.08), night('frame'));
    }

    // Ground — extends well below the visible area so any aspect ratio
    // shows pavement instead of sky under the building.
    drawRect(vec2(0, FLOOR_Y - 6), vec2(80, 12), night('ground'));
    drawRect(vec2(0, FLOOR_Y - 0.05), vec2(80, 0.12), night('kerb'));
}

`);
    out = swap(out, `hsl(.08, .55, .12));`, `night('trunk'));`);
    out = swap(out, `const foliageColor = hsl(.32, .5, .14);`, `const foliageColor = night('leaf');`);
    out = swap(out, `    const c1 = hsl(.32, .45, .15);
    const c2 = hsl(.32, .55, .18);`, `    const c1 = night('leaf');
    const c2 = night('leaf2');`);

    // held bombs, falling bombs, buckets
    out = swap(out, `    for (const p of positions) {
        const px`, `    const [body, rim, hi] = RODA_NIGHT[RodaTheme.get()].normal.map(c => RodaTheme.hex(c));
    for (const p of positions) {
        const px`);
    out = swap(out, `ICON.circle, hsl(0, 0, .3));    // rim
        drawTile(vec2(px, py), vec2(r * 2), ICON.circle, hsl(0, 0, .08));     // body
        drawTile(vec2(px - r * 0.25, py + r * 0.25), vec2(r * 0.8), ICON.circle, hsl(0, 0, .45));`, `ICON.circle, rim);
        drawTile(vec2(px, py), vec2(r * 2), ICON.circle, body);
        drawTile(vec2(px - r * 0.25, py + r * 0.25), vec2(r * 0.8), ICON.circle, hi);`);
    out = between(out, `    const t = BOMB_TYPES[b.type] || BOMB_TYPES.normal;`, `    // Fuse stick`, `    const [body, rim, hi] = RODA_NIGHT[RodaTheme.get()][b.type].map(c => RodaTheme.hex(c));
    // Colored bombs get a soft glow halo so the type reads at a glance.
    if (b.type !== 'normal')
        drawTile(b.pos, vec2(BOMB_R * 5), ICON.glow, rim.scale(1, .4), 0, false, rim.scale(1, 0));
    // Rim ring — a slightly larger circle behind the body reads as an outline.
    drawTile(b.pos, vec2(BOMB_R * 2.3), ICON.circle, rim);
    // Body
    drawTile(b.pos, vec2(BOMB_R * 2), ICON.circle, body);
    // Highlight
    drawTile(b.pos.add(vec2(-BOMB_R * 0.3, BOMB_R * 0.3)), vec2(BOMB_R * 0.8),
             ICON.circle, hi);
`);
    out = between(out, `        if (isTop) {
            const pulse`, `///////////////////////////////////////////////////////////////////////////////
// LITTLEJS CALLBACKS`, `        if (isTop) {
            const pulse = RodaTheme.reducedMotion() ? 0.26 : 0.22 + 0.1 * sin(time * 4);
            drawTile(vec2(bucketX, cy + h/2 + 0.1), vec2(halfW * 2 + 1.8, 1.8),
                     ICON.glow, night('bucketHi', pulse), 0, false, night('bucketHi', 0));
        }
        RodaTheme.bevel(vec2(bucketX, cy), vec2(halfW * 2 * 0.85, h), night('bucket'), 0.14);
        // Rim
        drawRect(vec2(bucketX, cy + h/2), vec2(halfW * 2 + 0.2, 0.2), night('bucket'));
        drawRect(vec2(bucketX, cy + h/2 + 0.05), vec2(halfW * 2 + 0.3, 0.08), night('bucketHi'));
    }
}

`);
    out = swap(out, `    canvasClearColor = new Color().setHex('#06061a');
`, ``);

    // HUD: a dark outline in every look, as the sky is dark in all of them
    out = between(out, `    const cx = mainCanvasSize.x / 2;
    drawTextScreen(\`SCORE`, `    // Cinematic wave banner`, `    const cx = mainCanvasSize.x / 2;
    const hud = night('hud'), sh = rgb(0, 0, 0, .75);
    drawTextScreen(\`SCORE  \${score}\`, vec2(24, 36), 32, hud, 4, sh, 'left');
    drawTextScreen(\`BEST  \${getBestScore()}\`, vec2(24, 72), 20, hud, 3, sh, 'left');

    drawTextScreen(\`WAVE \${wave}\`, vec2(cx, 36), 28, night('accent'), 4, sh, 'center');
    if (bombsInWave > 0) {
        drawTextScreen(\`\${bombsCaught} / \${bombsInWave}\`, vec2(cx, 68), 20, hud, 3, sh, 'center');
    }

`);
    out = swap(out, `const grow = 1 + 0.15 * (1 - fadeIn);    // small pop-in`,
        `const grow = RodaTheme.reducedMotion() ? 1 : 1 + 0.15 * (1 - fadeIn);    // small pop-in`);
    return swap(out, `size, hsl(.04, .9, .6, a), 8, hsl(0, 0, 0, a * 0.9), 'center');`,
        `size, night('accent', a), 6, hsl(0, 0, 0, a * 0.9), 'center');`);
}
