// Froggit: road, river and banks in each look's colours, palette-coloured traffic, a double rule round the screen and a Jost HUD.
export default function (html, { swap, between }) {
    // the canvas has a fixed shape, so the rule shows wherever the window leaves room beside it
    let out = swap(html, `canvas { image-rendering: pixelated; }`,
        `canvas { image-rendering: pixelated; outline: 3px double var(--rg-line-hi); }`);
    out = swap(out, `// Game state
let frog`, `// Scene colours per look; the HUD lies on dark ground in all of them.
const RODA_SCENE = {
    tactile: {
        grass:'#3D6039', tuft:'#5A8250', road:'#3D4452', curb:'#F0F1F3', lane:'#C8CCD3', water:'#3C5F86',
        bank:'#8E949C', hud:'#F0F1F3', score:'#BFD6F2', full:'#8FD16F', empty:'#FF8A80',
    },
    deco: {
        grass:'#1F3B2C', tuft:'#2F5A42', road:'#171C27', curb:'#4E5E7C', lane:'#E8A33D', water:'#213F66',
        bank:'#A96E1B', hud:'#E6E9EF', score:'#F6C775', full:'#4BC08A', empty:'#E66767',
    },
    phosphor: {
        grass:'#0B2618', tuft:'#1F6342', road:'#05070D', curb:'#2CE6FF', lane:'#FFD147', water:'#0D2F5C',
        bank:'#0B7B94', hud:'#E8F4FF', score:'#8AF3FF', full:'#9BFF47', empty:'#FF3E9D',
    },
};
const scene = (key, alpha = 1) => RodaTheme.hex(RODA_SCENE[RodaTheme.get()][key], alpha);

// Game state
let frog`);
    out = swap(out, `color: hsl(rand(), .8, .55),`, `tone: randInt(6),`);
    out = swap(out, `let bgLayer = null, bgKey = '';   // bgKey = lane-count signature the cache was painted for`,
        `let bgLayer = null, bgKey = '';   // bgKey = look and lane counts the cache was painted for`);
    out = swap(out, `const key = ROAD_LANES + 'x' + RIVER_LANES;`, `const key = RodaTheme.get() + ROAD_LANES + 'x' + RIVER_LANES;`);

    out = swap(out, `LEVEL_H+2), hsl(120/360,.45,.22));`, `LEVEL_H+2), scene('grass'));`);
    out = swap(out, `vec2(W, roadH), hsl(0,0,.15));`, `vec2(W, roadH), scene('road'));`);
    out = swap(out, `    rect(vec2(cx, ROAD_MIN_Y), vec2(W, .12), hsl(0,0,.85));
    rect(vec2(cx, ROAD_MAX_Y+1), vec2(W, .12), hsl(0,0,.85));`, `    rect(vec2(cx, ROAD_MIN_Y), vec2(W, .12), scene('curb'));
    rect(vec2(cx, ROAD_MAX_Y+1), vec2(W, .12), scene('curb'));`);
    out = swap(out, `vec2(.7, .07), hsl(50/360,.85,.55,.85));`, `vec2(.7, .07), scene('lane', .85));`);
    out = swap(out, `vec2(W, riverH), hsl(205/360,.65,.30));`, `vec2(W, riverH), scene('water'));`);
    out = swap(out, `vec2(W, .18), hsl(35/360,.5,.35));`, `vec2(W, .18), scene('bank'));`);
    out = swap(out, `circ(vec2(x, y), .18, hsl(120/360,.6,.32));`, `circ(vec2(x, y), .18, scene('tuft'));`);
    out = swap(out, `circ(vec2(x, y), .15, hsl(120/360,.6,.32));`, `circ(vec2(x, y), .15, scene('tuft'));`);
    out = swap(out, `rect(vec2(cx, HOME_Y+.5), vec2(W, 1), hsl(205/360,.65,.30));`, `rect(vec2(cx, HOME_Y+.5), vec2(W, 1), scene('water'));`);

    out = swap(out, `    // shadow sits at the bottom`, `    const paint = RodaTheme.hex(RodaTheme.palette().bricks[c.tone]).lerp(WHITE, .25);

    // shadow sits at the bottom`);
    out = swap(out, `sprites.cabBase,       c.color, 0, mir);`, `sprites.cabBase,       paint,   0, mir);`);
    out = swap(out, `sprites[c.kind + 'Base'],   c.color, 0, mir);`, `sprites[c.kind + 'Base'],   paint,   0, mir);`);

    return between(out, `    // HUD lives along the bottom corners`, `// Startup
engineInit`, `    // HUD lives along the bottom corners, leaving the top open for added lanes.
    // Score (prominent) bottom-right; lives/level bottom-left. The crossing-timer
    // bar sits centered between them.
    const hudY = mainCanvasSize.y - 54;
    const sh = rgb(0, 0, 0, .75);
    drawTextScreen(\`\${score}\`,
        vec2(mainCanvasSize.x - 20, hudY-20), 190, scene('score'), 5, sh, 'right');
    drawTextScreen(\`LIVES  \${max(0,lives)}      LEVEL  \${level}\`,
        vec2(20, hudY), 70, scene('hud'), 4, sh, 'left');

    // Crossing-timer bar at the bottom — drains as you cross; full → empty colour,
    // and blinks while under 3s. Hidden on game over.
    if (!gameOver) {
        const frac = clamp(crossTimer / crossTimerMax, 0, 1);
        const low = crossTimer < 3;
        const blink = low && !RodaTheme.reducedMotion() ? .8 + .2*sin(time*16) : 1;
        const barW = 320, barH = 16, cx = mainCanvasSize.x/2, by = mainCanvasSize.y - 28;
        drawRect(vec2(cx, by), vec2(barW+14, barH+14), scene('hud', .8), 0, glEnable, true);
        drawRect(vec2(cx, by), vec2(barW+10, barH+10), rgb(.05, .06, .09), 0, glEnable, true);
        drawRect(vec2(cx, by), vec2(barW+6, barH+6), scene('hud', .35), 0, glEnable, true);
        drawRect(vec2(cx, by), vec2(barW+2, barH+2), rgb(.05, .06, .09), 0, glEnable, true);
        const fillW = barW * frac;
        const fill = low ? scene('empty') : scene('empty').lerp(scene('full'), frac);
        drawRect(vec2(cx - barW/2 + fillW/2, by), vec2(fillW, barH),
            fill.scale(blink, 1), 0, glEnable, true);
    }

    // Brief on-canvas banner; the gameOver menu owns the rest.
    if (gameOver && gameOverHoldTimer > 0) {
        drawTextScreen('GAME OVER',
            vec2(mainCanvasSize.x/2, mainCanvasSize.y/2), 130,
            scene('empty'), 8, sh);
    }
}

`);
}
