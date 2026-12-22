// Slot Demon: double-line cabinets and shop in the look's colours, drawn Deco reel emblems instead of emoji, Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `function buildSprites()`, `// weighted symbol roll`, `function buildSprites()
{
    initDrawToTexture();
    paintSprites();
    RodaTheme.onChange(paintSprites);
    RodaMaterials.loadWoodPhotos(paintSprites);
}

function paintSprites()
{
    const pal = RodaTheme.palette();
    const brass = pal.isLight ? pal.bricks[1] : pal.warn;
    const white = '#FFFFFF', ink = '#12171F';
    const demonColors = { imp:pal.danger, greed:pal.good, wrath:brass, sloth:pal.isLight ? pal.accent : pal.info };
    for (const key in DEMON_TYPES)
    {
        const col = demonColors[key];
        drawToTexture(DEMON_TYPES[key].tile, (ctx) => {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(250, 270, 170, 0, 7); ctx.fill();   // body
            ctx.fillStyle = white;
            ctx.beginPath(); ctx.arc(195,240,35,0,7); ctx.arc(305,240,35,0,7); ctx.fill();  // eyes
            ctx.fillStyle = ink;
            ctx.beginPath(); ctx.arc(195,245,15,0,7); ctx.arc(305,245,15,0,7); ctx.fill();  // pupils
            ctx.fillStyle = col;  // horns
            ctx.beginPath(); ctx.moveTo(140,140); ctx.lineTo(110,40); ctx.lineTo(180,120); ctx.fill();
            ctx.beginPath(); ctx.moveTo(360,140); ctx.lineTo(390,40); ctx.lineTo(320,120); ctx.fill();
        }, \`\${key} demon\`);
    }

    // reel emblems, keyed by the symbol they stand for
    const shape = (ctx, points, fill) =>
    {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.closePath(); ctx.fill();
    };
    const dot = (ctx, x, y, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    const art = {
        '🍒': ctx => {
            ctx.strokeStyle = pal.good; ctx.lineWidth = 26; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(165,330); ctx.quadraticCurveTo(190,160,315,60);
            ctx.moveTo(345,320); ctx.quadraticCurveTo(350,170,315,60);
            ctx.stroke();
            dot(ctx, 155, 345, 96, pal.danger); dot(ctx, 350, 340, 96, pal.danger);
            dot(ctx, 125, 315, 24, white); dot(ctx, 320, 310, 24, white);
        },
        '🔔': ctx => {
            ctx.fillStyle = brass;
            ctx.beginPath();
            ctx.moveTo(70,370); ctx.quadraticCurveTo(130,320,130,210);
            ctx.arc(250,210,120,PI,0);
            ctx.quadraticCurveTo(370,320,430,370);
            ctx.closePath(); ctx.fill();
            dot(ctx, 250, 415, 45, brass); dot(ctx, 250, 80, 30, brass);
            ctx.fillStyle = white; ctx.fillRect(132, 300, 236, 16); ctx.fillRect(122, 328, 256, 10);
        },
        '💎': ctx => {
            shape(ctx, [[150,80],[350,80],[455,195],[250,450],[45,195]], pal.info);
            ctx.strokeStyle = white; ctx.lineWidth = 16; ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(45,195); ctx.lineTo(455,195);
            ctx.moveTo(150,80); ctx.lineTo(180,195); ctx.lineTo(250,450); ctx.lineTo(320,195); ctx.lineTo(350,80);
            ctx.stroke();
        },
        '😈': ctx => {
            shape(ctx, [[80,40],[200,120],[300,120],[420,40],[440,240],[250,460],[60,240]], pal.purple);
            shape(ctx, [[125,210],[225,265],[140,280]], white);
            shape(ctx, [[375,210],[275,265],[360,280]], white);
            shape(ctx, [[175,330],[325,330],[250,395]], white);
        },
        '⭐': ctx => {
            const points = [];
            for (let i = 0; i < 10; ++i)
            {
                const a = i * PI / 5, r = i % 2 ? 100 : 230;
                points.push([250 + r * Math.sin(a), 265 - r * Math.cos(a)]);
            }
            shape(ctx, points, brass);
            dot(ctx, 250, 265, 45, white);
        },
    };
    [...BALANCE.symbols.map(s => s.emoji), BALANCE.wildEmoji].forEach((emoji, i) =>
        drawToTexture(4 + i, art[emoji], \`symbol \${emoji}\`));
    const th = RodaTheme.get();
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    slotCabinetTile = drawToTexture(12, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 269, bevel: false, sheen: 0.26,
        }));
        RodaMaterials.strokeDecoRule(ctx, 10, 10, S - 20, S - 20, wood.trim, 2.6, 6, 1.2);
    }, 'slot demon walnut cabinet');
}
let slotCabinetTile = null;

`);

    // win burst and floating payout
    out = swap(out, `        hsl(.13, 1, .7),              // colorStartA (gold)
        hsl(.06, 1, .6),             // colorStartB (orange)
        hsl(.13, 1, .7, 0),           // colorEndA (gold, alpha 0)
        hsl(.06, 1, .6, 0),           // colorEndB (orange, alpha 0)`, `        WHITE,                        // colorStartA (the star's own colour)
        WHITE,                        // colorStartB
        rgb(1, 1, 1, 0),              // colorEndA (fade out)
        rgb(1, 1, 1, 0),              // colorEndB`);
    out = swap(out, `spawnFloatText('+' + payout, this.pos, hsl(.13,1,.6));`,
        `spawnFloatText('+' + payout, this.pos, RodaTheme.color('accent'));`);

    // cabinet
    out = swap(out, `        drawRect(this.pos, this.size, this.flash > 0 ? hsl(0,0,1,this.flash) : hsl(.85,.4,.25));
        drawRect(this.pos, this.size.scale(0.96), hsl(.85,.3,.15));
`, `        const cabinet = RodaTheme.color('panel');
        const trim = RodaTheme.color(RodaTheme.palette().isLight ? 'lineBright' : 'accent');
        if (this.flash > 0)
            drawRect(this.pos, this.size.add(vec2(.35)), RodaTheme.color('accentHi', this.flash));
        drawRect(this.pos.add(vec2(.12, -.20)), this.size.add(vec2(.28)), rgb(0, 0, 0, .42));
        if (slotCabinetTile)
            drawTile(this.pos, this.size, slotCabinetTile);
        else
            drawRect(this.pos, this.size, cabinet);
        // Brushed-brass / steel Deco stepped crown arch at the top of the machine
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .33), vec2(this.size.x * .86, this.size.y * .15), RodaTheme.color('raisedBot'));
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .33), vec2(this.size.x * .80, this.size.y * .10), RodaTheme.color('accent', .24));
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .405), vec2(this.size.x * .88, .08), trim);
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .255), vec2(this.size.x * .88, .08), trim);
        // Sunburst diamond emblem on the marquee
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .33), vec2(.55), trim, PI / 4);
        drawRect(vec2(this.pos.x, this.pos.y + this.size.y * .33), vec2(.30), RodaTheme.color('accentHi'), PI / 4);
        // Recessed inner machine face framing the reels
        drawRect(this.pos.add(vec2(0, -.08)), vec2(this.size.x * .88, this.size.y * .52), RodaTheme.color('sunken'));
        drawRect(this.pos.add(vec2(0, -.08)), vec2(this.size.x * .84, this.size.y * .48), cabinet);
`);
    out = swap(out, `drawRect(vec2(x, rowY), vec2(slotW*0.9, windowH), hsl(0,0,.95));   // window bg`,
        `const reelBg = RodaTheme.palette().isLight ? RodaTheme.hex('#FFFFFF') : RodaTheme.hex('#F4EFE2');
        const rw = slotW * 0.9;
        drawRect(vec2(x, rowY), vec2(rw, windowH), reelBg);   // ivory paper reel drum
        // Top & bottom curved cylinder shading
        drawRect(vec2(x, rowY + windowH * .38), vec2(rw, windowH * .24), rgb(0, 0, 0, .24));
        drawRect(vec2(x, rowY - windowH * .38), vec2(rw, windowH * .24), rgb(0, 0, 0, .26));
        drawRect(vec2(x, rowY + windowH * .14), vec2(rw, windowH * .22), rgb(1, 1, 1, .28));
        // Brushed-brass reel divider bar
        drawRect(vec2(x - rw/2, rowY), vec2(.07, windowH), RodaTheme.color('lineBright'));
        drawRect(vec2(x + rw/2, rowY), vec2(.07, windowH), RodaTheme.color('lineBright'));`);
    out = swap(out, `        drawRect(vec2(this.pos.x, rowY + windowH/2 + maskH/2), vec2(maskW, maskH), hsl(.85,.3,.15));
        drawRect(vec2(this.pos.x, rowY - windowH/2 - maskH/2), vec2(maskW, maskH), hsl(.85,.3,.15));
`, `        drawRect(vec2(this.pos.x, rowY + windowH/2 + maskH/2), vec2(maskW, maskH), cabinet);
        drawRect(vec2(this.pos.x, rowY - windowH/2 - maskH/2), vec2(maskW, maskH), cabinet);
        for (const side of [1, -1])
        {
            drawRect(vec2(this.pos.x, rowY + side*(windowH/2 + .06)), vec2(maskW*.92, .08), RodaTheme.color(RodaTheme.palette().isLight ? 'lineBright' : 'accent'));
            drawRect(vec2(this.pos.x, rowY + side*(windowH/2 + .20)), vec2(maskW*.92, .04), RodaTheme.color('lineBright'));
            // Payline brass diamond pointer at left & right of reel window
            drawRect(vec2(this.pos.x + side*(maskW*.46), rowY), vec2(.24), RodaTheme.color('accent'), PI / 4);
        }
`);
    out = swap(out, `drawText('Lv ' + this.level, this.pos.add(vec2(0, -this.size.y/2+0.6)), 0.8, hsl(0,0,1));`,
        `drawText('Lv ' + this.level, this.pos.add(vec2(0, -this.size.y/2+0.6)), 0.8, RodaTheme.color('text'), .15, RodaTheme.color('panel'));`);

    // demon energy bar and sleep mark
    out = swap(out, `drawRect(this.pos.add(vec2(0, by)), vec2(barW, 0.3), hsl(0,0,.2));`,
        `drawRect(this.pos.add(vec2(0, by)), vec2(barW, 0.3), RodaTheme.color('text', .2));
        const warn = RodaTheme.color('warn');
        const energyCol = this.energy < .5 ? RodaTheme.color('danger').lerp(warn, this.energy*2)
            : warn.lerp(RodaTheme.color('good'), this.energy*2 - 1);`);
    out = swap(out, `vec2(barW*this.energy, 0.3), hsl(this.energy*0.33, 1, .5));`, `vec2(barW*this.energy, 0.3), energyCol);`);
    out = swap(out, `drawText('z', this.pos.add(vec2(1.2, 1.2)), 1.2, hsl(.6,.5,.9));`,
        `drawText('z', this.pos.add(vec2(1.2, 1.2)), 1.2, RodaTheme.color('muted'));`);

    // shop panel: the look's CSS variables, so it follows a switch by itself
    out = between(out, `    style.textContent =`, `    document.head.appendChild(style);`, `    style.textContent =
        '#slot-shop{position:fixed;top:58px;right:8px;width:212px;max-height:calc(100vh - 70px);' +
        'overflow-y:auto;box-sizing:border-box;padding:10px;background:var(--rg-panel);' +
        'border:3px double var(--rg-line-hi);font-family:var(--rg-font);color:var(--rg-text);z-index:5;' +
        'user-select:none;display:none;flex-direction:column;gap:6px;box-shadow:0 6px 18px var(--rg-bot-sh);}' +
        '#slot-shop .shop-title{font-weight:700;text-align:center;letter-spacing:2px;color:var(--rg-accent);' +
        'font-size:18px;margin-bottom:2px;border-bottom:3px double var(--rg-line-hi);}' +
        '#slot-shop .shop-div{height:1px;background:var(--rg-line);margin:3px 0;}' +
        '#slot-shop button{display:block;width:100%;box-sizing:border-box;padding:8px 6px;' +
        'background:linear-gradient(180deg,var(--rg-raised-top),var(--rg-raised-bot));color:var(--rg-text);' +
        'border:1px solid var(--rg-line);border-top-color:var(--rg-line-hi);box-shadow:inset 0 1px 0 var(--rg-top-hl);' +
        'font:inherit;font-size:13px;cursor:pointer;text-align:left;}' +
        '#slot-shop button:hover:not(:disabled){border-color:var(--rg-accent);}' +
        '#slot-shop button:disabled{opacity:.45;cursor:default;}' +
        '#littlejs-menus input[type="range"]{accent-color:var(--rg-accent);}';
`);

    out = swap(out, `canvasClearColor = hsl(0, .3, .06);`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    // Dark red-black hellish backdrop for the pit.
`, '');

    // pit slots, payouts and HUD
    out = swap(out, `drawRect(p, vec2(CELL.x*0.96, CELL.y*0.96), hsl(.85,.35,.18));   // slot frame
        drawRect(p, vec2(CELL.x*0.86, CELL.y*0.86), hsl(.85,.25,.09));   // recess`,
        `drawRect(p, vec2(CELL.x*0.96, CELL.y*0.96), RodaTheme.color('lineBright', .65));   // brass/steel outer rule
        drawRect(p, vec2(CELL.x*0.90, CELL.y*0.90), RodaTheme.color('bg'));
        drawRect(p, vec2(CELL.x*0.84, CELL.y*0.84), RodaTheme.color('line', .6));   // inner rule
        drawRect(p, vec2(CELL.x*0.79, CELL.y*0.79), RodaTheme.color('sunken'));   // recess`);
    out = swap(out, `drawText('+', p, 2.5, hsl(.85,.3,.4));`, `drawText('+', p, 2.5, RodaTheme.color('muted'));`);
    out = swap(out, `drawText(f.text, f.pos, 1.2, new Color(f.color.r, f.color.g, f.color.b, f.life));`,
        `drawText(f.text, f.pos, 1.2, new Color(f.color.r, f.color.g, f.color.b, f.life), .2,
            RodaTheme.color('panel', f.life), 'center', RodaTheme.font, '700');`);
    out = between(out, `        drawTextScreen('$' + floor(cash)`, `    }

    // Transient jackpot banner.`, `        RodaTheme.hud('$' + floor(cash), vec2(20, 36), 40, RodaTheme.color('accent'), 'left');
        RodaTheme.hud(demons.length + (demons.length === 1 ? ' demon' : ' demons'),
            vec2(22, 74), 26, RodaTheme.color('text'), 'left');
`);
    return swap(out, `drawTextScreen(bannerText, vec2(mainCanvasSize.x/2, mainCanvasSize.y*0.25), 80, hsl(.13,1,.6), 6, BLACK);`,
        `RodaTheme.hud(bannerText, vec2(mainCanvasSize.x/2, mainCanvasSize.y*0.25), 80);`);
}
