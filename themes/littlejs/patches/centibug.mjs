// Centibug: deco sprites in the look's colours (repainted on a look switch), a double-line housing round the field,
// Jost HUD. Mushroom strength shows as colour and as the number of ribs in the cap.
export default function (html, { swap, between }) {
    let out = between(html, `// Sprite painters — each fills`, `///////////////////////////////////////////////////////////////////////////////
// Objects`, `// Sprite painters — each fills a 500x500 tile in the atlas.
// Canvas Y is down; LittleJS samples with V inverted, so canvas-top → world-top.
// Head + spider sprites face RIGHT; mirror when motion is leftward.

// fills the path, then draws the deco double line: a dark rim in the light look and a fine inner rule
function paintShape(ctx, path, fill, inner=true)
{
        const p = RodaTheme.palette();
        ctx.beginPath();
        path();
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineJoin = 'miter';
        ctx.lineWidth = 18;
        ctx.strokeStyle = p.isLight ? p.text : p.bg;
        ctx.stroke();
        if (!inner) return;
        ctx.save();
        ctx.translate(250, 250);
        ctx.scale(.72, .72);
        ctx.translate(-250, -250);
        ctx.beginPath();
        path();
        ctx.closePath();
        ctx.lineWidth = 14;
        ctx.strokeStyle = p.isLight ? p.panel : p.bg;
        ctx.stroke();
        ctx.restore();
}

function paintLines(ctx, color, width, lines)
{
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        for (const points of lines)
        {
                ctx.beginPath();
                points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
                ctx.stroke();
        }
}

function paintPoly(ctx, points, fill, inner)
{
        paintShape(ctx, () => points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)), fill, inner);
}

function paintDisc(ctx, x, y, r, fill)
{
        paintShape(ctx, () => ctx.arc(x, y, r, 0, PI*2), fill, false);
}

function paintPlayer(ctx)
{
        const p = RodaTheme.palette();
        paintPoly(ctx, [[220, 40], [280, 40], [280, 190], [220, 190]], p.accent, false);
        paintPoly(ctx, [[250, 130], [340, 220], [340, 300], [460, 340], [460, 430], [40, 430], [40, 340], [160, 300], [160, 220]], p.accent);
        paintPoly(ctx, [[250, 250], [305, 310], [250, 370], [195, 310]], p.isLight ? p.panel : p.text, false);
}

function paintBullet(ctx)
{
        const p = RodaTheme.palette();
        paintPoly(ctx, [[250, 30], [310, 120], [310, 420], [250, 470], [190, 420], [190, 120]], p.text, false);
}

// a fan cap on a stepped stem; one rib for each hit it can still take
function paintMushroom(ctx, capColor, ribs)
{
        const p = RodaTheme.palette();
        paintPoly(ctx, [[180, 250], [320, 250], [320, 380], [360, 380], [360, 440], [140, 440], [140, 380], [180, 380]],
                p.isLight ? p.panel : p.text, false);
        paintShape(ctx, () => ctx.arc(250, 270, 215, PI, 0), capColor, false);
        const rays = [];
        for (let i = 1; i <= ribs; ++i)
        {
                const a = PI + PI * i / (ribs + 1);
                rays.push([[250 + cos(a)*60, 262 + sin(a)*60], [250 + cos(a)*180, 262 + sin(a)*180]]);
        }
        paintLines(ctx, p.isLight ? p.panel : p.bg, 26, rays);
}

function paintLegs(ctx, color)
{
        paintLines(ctx, color, 30, [[[120, 340], [80, 480]], [[210, 380], [200, 490]], [[290, 380], [300, 490]], [[380, 340], [420, 480]]]);
}

function paintCentipedeBody(ctx)
{
        const p = RodaTheme.palette();
        paintLegs(ctx, p.good);
        paintDisc(ctx, 250, 250, 195, p.good);
        paintLines(ctx, p.isLight ? p.panel : p.bg, 14, [[[250, 120], [380, 250], [250, 380], [120, 250], [250, 120]]]);
}

function paintCentipedeHead(ctx)
{
        const p = RodaTheme.palette();
        paintLegs(ctx, p.good);
        paintDisc(ctx, 250, 250, 195, p.danger);
        paintLines(ctx, p.danger, 24, [[[420, 205], [495, 175]], [[420, 295], [495, 325]], [[310, 90], [420, 10]], [[370, 130], [490, 80]]]);
        for (const y of [185, 315])
        {
                paintDisc(ctx, 320, y, 58, p.isLight ? p.panel : p.text);
                paintDisc(ctx, 340, y, 20, p.isLight ? p.text : p.bg);
        }
}

function paintSpider(ctx)
{
        const p = RodaTheme.palette();
        const legs = [];
        for (let i = 0; i < 4; ++i)
        for (const side of [-1, 1])
                legs.push([[250 + side*60, 190 + i*40], [250 + side*180, 150 + i*70], [250 + side*235, 250 + i*76]]);
        paintLines(ctx, p.text, 26, legs);
        paintPoly(ctx, [[180, 110], [320, 250], [180, 410], [40, 250]], p.text);
        paintDisc(ctx, 340, 220, 110, p.text);
        for (const x of [310, 390])
                paintDisc(ctx, x, 185, 34, p.danger);
}

function buildSpriteAtlas()
{
        initDrawToTexture();
        paintSprites();
        RodaTheme.onChange(paintSprites);
}

function paintSprites()
{
        const p = RodaTheme.palette();
        sprites.player = drawToTexture(0, paintPlayer, 'art deco gun ship pointing up, top-down sprite');
        sprites.bullet = drawToTexture(1, paintBullet, 'vertical bolt with pointed ends');

        // strength 1 (nearly destroyed) to 4 (fresh), tiles 2 to 5
        const caps = [p.muted, p.info, p.purple, p.danger];
        for (let hp = 1; hp <= 4; ++hp)
                sprites.mushroomByHp[hp-1] = drawToTexture(
                        1 + hp,
                        ctx => paintMushroom(ctx, caps[hp-1], hp),
                        'art deco fan mushroom with ' + hp + ' ribs, top-down sprite');

        sprites.head = drawToTexture(6, paintCentipedeHead, 'centipede head facing right, round, two eyes, antennae, four legs');
        sprites.body = drawToTexture(7, paintCentipedeBody, 'round centipede body segment, four legs');
        sprites.spider = drawToTexture(8, paintSpider, 'spider facing right, diamond abdomen, eight angled legs');
}

`);

    out = swap(out, `        false, true, true, 15   // collideLevel, additive (spark glow), randomColorLinear, renderOrder`,
        `        false, !RodaTheme.palette().isLight, true, 15   // collideLevel, additive (glow is lost on silver), randomColorLinear, renderOrder`);

    for (const [from, to] of [
        [`spawnBurst(this.pos, rgb(1, 1, 1), 3, 2.5);`, `spawnBurst(this.pos, RodaTheme.color('text'), 3, 2.5);`],
        [`spawnBurst(this.pos, rgb(.95, .5, .25), 6, 3);`, `spawnBurst(this.pos, RodaTheme.color('warn'), 6, 3);`],
        [`spawnBurst(this.pos, rgb(.95, .35, .35), 5, 3);`, `spawnBurst(this.pos, RodaTheme.color('danger'), 5, 3);`],
        [`spawnBurst(this.pos, rgb(.9, .25, .9), 12, 5.5);`, `spawnBurst(this.pos, RodaTheme.color('text'), 12, 5.5);`],
        [`spawnBurst(this.pos, rgb(1, 1, .3), 6, 4);`, `spawnBurst(this.pos, RodaTheme.color('warn'), 6, 4);`],
        [`isHeadHit ? rgb(1, .35, .4) : rgb(.35, .95, .45)`, `RodaTheme.color(isHeadHit ? 'danger' : 'good')`],
        [`spawnBurst(player.pos, rgb(.2, .9, 1), 22, 7);`, `spawnBurst(player.pos, RodaTheme.color('accent'), 22, 7);`],
        [`spawnBurst(player.pos, rgb(1, 1, 1), 12, 9);`, `spawnBurst(player.pos, RodaTheme.color('text'), 12, 9);`],
        [`spawnBurst(player.pos, rgb(1, .7, .2), 14, 5);`, `spawnBurst(player.pos, RodaTheme.color('warn'), 14, 5);`],
        [`drawText(this.points + '', this.pos, 1, rgb(1,1,.3,a), .12, rgb(0,0,0,a));`,
            `drawText(this.points + '', this.pos, 1, RodaTheme.color('warn', a), .12, RodaTheme.color('bg', a));`],
    ])
        out = swap(out, from, to);

    out = between(out, `function gameRender()`, `// Startup
engineInit`, `function gameRender()
{
        drawRect(cameraPos, vec2(200), RodaTheme.color('bg'));
        RodaTheme.frame(levelSize.scale(.5), vec2(42.2, 23.5), RodaTheme.color('sunken'), [.4, .26, .12]);

        // subtle grid
        const grid = RodaTheme.color('line', .5);
        for (let x=1; x<gridSize.x; ++x)
                drawLine(vec2(x,1.25), vec2(x,24.75), .03, grid);
        for (let y=2; y<25; ++y)
                drawLine(vec2(0,y), vec2(gridSize.x,y), .03, grid);

        // player zone: a double rule
        for (const y of [playerMaxY+1, playerMaxY+1.16])
                drawLine(vec2(0, y), vec2(gridSize.x, y), .05, RodaTheme.color('lineBright'));
}

function gameRenderPost()
{
        if (!isPlaying() || inCabinet) return; // title screen / cabinet demo — no HUD

        // HUD: the outline in the look's ground keeps it readable over the mushrooms
        const bg = RodaTheme.color('bg');
        const left = 24;
        const top = 30;
        const color = RodaTheme.color('text');
        drawTextScreen(\`Score \${score}\`, vec2(left, top), 22, color, 4, bg, 'left');
        drawTextScreen(\`Lives \${lives}\`, vec2(left, top+26), 22, color, 4, bg, 'left');
        drawTextScreen(\`Level \${level}\`, vec2(left, top+52), 22, color, 4, bg, 'left');

        const center = mainCanvasSize.scale(.5);
        // Death feedback while the ship is exploded and waiting to respawn.
        if (respawnTimer > 0 && !gameOver)
                drawTextScreen('YOU DIED', center, 52, RodaTheme.color('danger'), 8, bg);

        // Brief on-canvas banner before the gameOver menu surfaces.
        if (gameOver && gameOverHoldTimer > 0)
                drawTextScreen('GAME OVER', center, 52, RodaTheme.color('danger'), 8, bg);
        else if (gameWon)
                drawTextScreen('CLEARED!  Next wave…', center, 52, RodaTheme.color('good'), 8, bg);
}

`);
    // the menus take the look's own title style
    out = swap(out, `        setMenuTheme({accent:'#77ff44'});
`, '');
    out = swap(out, `                titleFx: {fill:'neon', color:'#7f4'},
`, '');
    return out;
}
