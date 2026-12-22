// Dr. Pill: frosted apothecary bottle framed in East-Delta walnut & double-rule brass/steel,
// glossy 3D gelatin capsules, shiny expressive viruses, crisp Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `const COLOR_LIST = [`, `// timing (all dt-based)`, `const RODA_PILLS = {
    deco:     ['#DC5650', '#4F8FE8', '#EBC547'],
    tactile:  ['#B03030', '#2F5F9E', '#D3A016'],
    phosphor: ['#FF3E6C', '#2C9CFF', '#FFD147'],
};
const COLOR_LIST = RodaTheme.table(RODA_PILLS);

let dpBottleTile = null, dpDotTile = null, dpVirusTiles = [];
function paintVirusSprite(tile, hex) {
    return drawToTexture(tile, ctx => {
        const S = DRAW_SIZE, cx = S / 2, cy = S / 2, R = S * 0.34;
        const h = hex.replace('#', '');
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
        const hi = 'rgb(' + Math.min(255, r + 90) + ',' + Math.min(255, g + 90) + ',' + Math.min(255, b + 90) + ')';
        const lo = 'rgb(' + Math.floor(r * 0.48) + ',' + Math.floor(g * 0.48) + ',' + Math.floor(b * 0.48) + ')';

        // Soft cast shadow
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.arc(cx + 12, cy + 18, R * 1.05, 0, PI * 2);
        ctx.fill();

        // 8 organic virus antennae / nubs with bulbous tips
        for (let i = 0; i < 8; i++) {
            const a = i * PI / 4 + 0.39;
            const nx = cx + cos(a) * R * 1.24, ny = cy + sin(a) * R * 1.24;
            ctx.strokeStyle = lo;
            ctx.lineWidth = 24;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
            ctx.fillStyle = hex;
            ctx.beginPath(); ctx.arc(nx, ny, 24, 0, PI * 2); ctx.fill();
            ctx.strokeStyle = lo; ctx.lineWidth = 8; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath(); ctx.arc(nx - 6, ny - 6, 8, 0, PI * 2); ctx.fill();
        }

        // Glossy 3D spherical body
        const bg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.08, cx, cy, R);
        bg.addColorStop(0.0, hi);
        bg.addColorStop(0.45, hex);
        bg.addColorStop(1.0, lo);
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, PI * 2); ctx.fill();
        ctx.strokeStyle = lo; ctx.lineWidth = 14; ctx.stroke();

        // Top-left specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.32, cy - R * 0.36, R * 0.28, R * 0.14, -0.65, 0, PI * 2);
        ctx.fill();

        // Expressive slightly mischievous brow + eyes
        for (const sx of [-1, 1]) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.ellipse(cx + sx * R * 0.34, cy - R * 0.04, R * 0.22, R * 0.26, 0, 0, PI * 2); ctx.fill();
            ctx.strokeStyle = '#141922'; ctx.lineWidth = 7; ctx.stroke();
            ctx.fillStyle = '#141922';
            ctx.beginPath(); ctx.arc(cx + sx * R * 0.30, cy, R * 0.10, 0, PI * 2); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(cx + sx * R * 0.26, cy - R * 0.04, R * 0.04, 0, PI * 2); ctx.fill();
            // Angled mischievous eyebrow
            ctx.strokeStyle = '#141922'; ctx.lineWidth = 12; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx + sx * R * 0.14, cy - R * 0.26);
            ctx.lineTo(cx + sx * R * 0.56, cy - R * 0.38);
            ctx.stroke();
        }
        // Toothsome grin
        ctx.fillStyle = '#141922';
        ctx.beginPath();
        ctx.ellipse(cx, cy + R * 0.38, R * 0.34, R * 0.14, 0, 0, PI);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - R * 0.18, cy + R * 0.38, R * 0.12, R * 0.07);
        ctx.fillRect(cx + R * 0.06, cy + R * 0.38, R * 0.12, R * 0.07);
    }, 'dr pill virus');
}

function bakePillSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    dpBottleTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const padX = Math.round(S * 0.05);
        const padY = Math.round(S * 0.035);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 317, horizontal: false, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, padX * 0.35, padY * 0.4, S - padX * 0.7, S - padY * 0.8, wood.trim, 2.2, 5, 1.0);
        const g = ctx.createLinearGradient(padX, padY, S - padX, S - padY);
        if (light) {
            g.addColorStop(0.0, '#F5F8FB');
            g.addColorStop(0.35, '#E4EAF0');
            g.addColorStop(1.0, '#CFD7E2');
        } else {
            g.addColorStop(0.0, '#1B2538');
            g.addColorStop(0.4, '#111826');
            g.addColorStop(1.0, '#090D16');
        }
        ctx.fillStyle = g;
        ctx.fillRect(padX, padY, S - padX * 2, S - padY * 2);
        // Subtle apothecary glass reflection streaks
        ctx.fillStyle = light ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.07)';
        ctx.fillRect(padX + 18, padY, 24, S - padY * 2);
        ctx.fillRect(padX + 54, padY, 8, S - padY * 2);
    }, 'dr pill walnut and glass bottle');
    dpDotTile = drawToTexture(1, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
    dpVirusTiles = (RODA_PILLS[th] || RODA_PILLS.tactile).map((hex, i) => paintVirusSprite(4 + i, hex));
}
function ensurePillSprites() {
    if (!dpBottleTile) {
        bakePillSprites();
        RodaTheme.onChange(bakePillSprites);
        RodaMaterials.loadWoodPhotos(bakePillSprites);
    }
}

`);
    out = swap(out, `        false, true              // collideLevel, additive (glow)`,
        `        false, !RodaTheme.palette().isLight   // collideLevel, additive (glow)`);

    out = between(out, `    // background
    drawRect(vec2(0,0), vec2(40, 26)`, `    // grid lines`, `    ensurePillSprites();
    drawRect(vec2(0,0), vec2(40, 26), RodaTheme.color('bg'));

    // Frosted apothecary bottle inside walnut frame + stepped brass/steel cap
    const bw = (GRID_W + 0.7) / (1 - 0.10);
    const bh = (GRID_H + 0.7) / (1 - 0.07);
    drawRect(vec2(0.10, -0.16), vec2(bw + 0.2, bh + 0.2), rgb(0, 0, 0, 0.34));
    drawTile(vec2(0, 0), vec2(bw, bh), dpBottleTile);
    drawRect(vec2(0, GRID_H/2 + 1.05), vec2(3.2, .36), RodaTheme.color('lineBright'));
    drawRect(vec2(0, GRID_H/2 + 1.32), vec2(2.1, .22), RodaTheme.color('accent'));

`);
    out = swap(out, `        drawLine(pA, pB, 0.03, rgb(1,1,1,0.05));
    }
    for`, `        drawLine(pA, pB, 0.025, RodaTheme.color('line', .34));
    }
    for`);
    out = swap(out, `        drawLine(pA, pB, 0.03, rgb(1,1,1,0.05));
    }

    // ghost`, `        drawLine(pA, pB, 0.025, RodaTheme.color('line', .34));
    }

    // ghost`);
    out = swap(out, `const flashOn = clearAnim && (floor((CLEAR_FLASH_TIME - clearAnim.flashTimer)*22)%2 === 0);`,
        `const flashOn = clearAnim && (RodaTheme.reducedMotion() || floor((CLEAR_FLASH_TIME - clearAnim.flashTimer)*22)%2 === 0);`);

    out = between(out, `    drawText('NEXT', vec2(uiX, uiY+1.6)`, `    if (nextPill)`, `    drawText('NEXT', vec2(uiX, uiY+1.6), 1.0, RodaTheme.color('muted'));
`);
    out = between(out, `    drawText('VIRUSES'`, `function drawGhost()`, `    drawText('VIRUSES', vec2(uiX, vY+1.2), 0.9, RodaTheme.color('muted'));
    drawText(String(max(0, virusCount)), vec2(uiX, vY-.1), 1.8, RodaTheme.color('danger'));

    const sY = vY - 3.0;
    drawText('SCORE', vec2(uiX, sY+1.0), 0.9, RodaTheme.color('muted'));
    drawText(String(score), vec2(uiX, sY-.2), 1.2, RodaTheme.color('accent'));

    const lY = sY - 2.4;
    drawText(\`LEVEL \${level}\`, vec2(uiX, lY), 0.8, RodaTheme.color('text'));
}

`);
    out = swap(out, `const ghostOpts = {brightness: 0.35};`, `const ghostOpts = {ghost: true};`);

    out = between(out, `    drawTextScreen('DR. PILL'`, `    const info =`, `    RodaTheme.hud('DR. PILL', vec2(centerX, top), 42);

`);
    out = between(out, `    drawTextScreen(info,`, `///////////////////////////////////////////////////////////////////////////////////
// Pill / virus rendering`, `    RodaTheme.hud(info, vec2(centerX, mainCanvasSize.y - 30), 16, RodaTheme.color('muted'));

    if (state === 'win')
    {
        RodaTheme.hud('STAGE CLEAR!', vec2(centerX, mainCanvasSize.y/2 - 30), 64, RodaTheme.color('good'));
        RodaTheme.hud('Press R for next level', vec2(centerX, mainCanvasSize.y/2 + 30), 22, RodaTheme.color('text'));
    }
}

`);

    out = between(out, `function drawCellShape(cell, worldPos, opts={})`, `    // convert grid linkDir to world axis (flip y)`, `function drawCellShape(cell, worldPos, opts={})
{
    const base = COLOR_LIST[cell.c|0];
    const tone = c => opts.ghost ? c.lerp(RodaTheme.color('sunken'), .65) : c;
    const fillColor = tone(opts.flash ? RodaTheme.color('text') : base);
    const rimColor = tone(RodaTheme.shade(base, RodaTheme.palette().isLight ? .65 : .55));

    if (cell.kind === 'virus')
    {
        const bob = RodaTheme.reducedMotion() ? 0 : sin(time*3 + worldPos.x*0.7 + worldPos.y*0.5) * 0.04;
        const wp = worldPos.add(vec2(0, bob));
        const vt = dpVirusTiles[cell.c|0];
        if (vt && !opts.flash) {
            drawTile(wp, vec2(1.18), vt);
            return;
        }
        drawTile(wp, vec2(1.02), dpDotTile, rimColor);
        drawTile(wp, vec2(0.84), dpDotTile, fillColor);
        return;
    }

    const thickness = 0.78;
    const r = thickness * 0.5;
    const edge = 0.50;
    const edge2 = 0.54;
    const r2 = r + 0.06;
    const t2 = thickness + 0.12;
    const shine = opts.ghost ? 0 : 1;
    const hi = rgb(1, 1, 1, .35 * shine);
    const sh = rimColor.withAlpha(.38);

`);
    out = swap(out, `drawFullCapsule(worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawFullCapsule(worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `drawHalf(true, sign(wdir.x), worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawHalf(true, sign(wdir.x), worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `drawHalf(false, sign(wdir.y), worldPos, fillColor, outlineColor, edge, edge2, r, r2, thickness, t2, hi, sh, b);`,
        `drawHalf(false, sign(wdir.y), worldPos, fillColor, rimColor, edge, edge2, r, r2, thickness, t2, hi, sh, shine);`);
    out = swap(out, `vec2(r*0.55), icons.circle, rgb(b, b, b, 0.4));`, `vec2(r*0.55), dpDotTile, rgb(1, 1, 1, .48 * b));`);
    out = swap(out, `drawTile(p.add(vec2(cc - 0.06, t*0.22)), vec2(r*0.50), icons.circle, rgb(b, b, b, 0.35));`,
        `drawTile(p.add(vec2(cc - 0.06, t*0.22)), vec2(r*0.50), dpDotTile, rgb(1, 1, 1, .42 * b));`);
    out = swap(out, `drawTile(p.add(vec2(-t*0.22, cc + 0.06)), vec2(r*0.50), icons.circle, rgb(b, b, b, 0.35));`,
        `drawTile(p.add(vec2(-t*0.22, cc + 0.06)), vec2(r*0.50), dpDotTile, rgb(1, 1, 1, .42 * b));`);
    return out.replaceAll('icons.circle', 'dpDotTile');
}
