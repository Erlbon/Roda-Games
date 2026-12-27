// Bobble Pop: East-Delta dark walnut & Deco double-rule shaft, glossy 3D glass marble bubbles
// with internal caustic shine & cast shadows, brushed brass aim reticle, crisp Jost HUD.
export default function (html, { swap, between }) {
    let out = between(html, `// Colors (solid primitives)`, `// default texture atlas icons`, `const RODA_BUBBLES = {
    deco:     ['#D84842', '#EBC547', '#3FB877', '#4F8FE8', '#A06BE0', '#DCE2EC'],
    tactile:  ['#B23232', '#DCA518', '#3F8A2E', '#2F64B0', '#75479C', '#F8F9FA'],
    phosphor: ['#FF3355', '#FFD83D', '#6BFF47', '#2CA8FF', '#C24DFF', '#E6F2FF'],
};
const COLORS = RodaTheme.table(RODA_BUBBLES);

let bpShaftTile = null, bpDotTile = null, bpRingTile = null, bpGlowTile = null, bpBubbleTiles = [];
function paintGlassMarble(tile, hex, kind, isLight) {
    return drawToTexture(tile, ctx => {
        const S = DRAW_SIZE, cx = S / 2, cy = S / 2, R = S * 0.45;
        const h = hex.replace('#', '');
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
        const hi = 'rgb(' + Math.min(255, r + 115) + ',' + Math.min(255, g + 115) + ',' + Math.min(255, b + 115) + ')';
        const mid = isLight
            ? 'rgb(' + Math.min(255, r + 28) + ',' + Math.min(255, g + 28) + ',' + Math.min(255, b + 28) + ')'
            : hex;
        const lo = isLight
            ? 'rgb(' + Math.floor(r * 0.78) + ',' + Math.floor(g * 0.78) + ',' + Math.floor(b * 0.78) + ')'
            : 'rgb(' + Math.floor(r * 0.42) + ',' + Math.floor(g * 0.42) + ',' + Math.floor(b * 0.42) + ')';
        const rim = isLight
            ? 'rgb(' + Math.floor(r * 0.68) + ',' + Math.floor(g * 0.68) + ',' + Math.floor(b * 0.68) + ')'
            : 'rgb(' + Math.floor(r * 0.28) + ',' + Math.floor(g * 0.28) + ',' + Math.floor(b * 0.28) + ')';

        if (isLight) {
            // Physically accurate translucent glass marble on a bright light surface:
            // light bounces through the sphere, so edges glow bright/pastel — NEVER fading to black.
            const pure = 'rgb(' + r + ',' + g + ',' + b + ')';
            const pastel = 'rgb(' + Math.min(255, Math.round(r * 0.55 + 115)) + ',' + Math.min(255, Math.round(g * 0.55 + 115)) + ',' + Math.min(255, Math.round(b * 0.55 + 115)) + ')';
            const edgeGlow = 'rgb(' + Math.min(255, Math.round(r * 0.72 + 72)) + ',' + Math.min(255, Math.round(g * 0.72 + 72)) + ',' + Math.min(255, Math.round(b * 0.72 + 72)) + ')';

            // Offset soft tinted drop shadow (not a dark ring around the sphere)
            ctx.fillStyle = 'rgba(' + Math.floor(r * 0.35 + 20) + ',' + Math.floor(g * 0.35 + 24) + ',' + Math.floor(b * 0.35 + 32) + ',0.20)';
            ctx.beginPath();
            ctx.arc(cx + R * 0.12, cy + R * 0.16, R * 0.88, 0, PI * 2);
            ctx.fill();

            // Bright core -> saturated jewel body -> luminous pastel bounce edge
            const grad = ctx.createRadialGradient(cx - R * 0.24, cy - R * 0.26, R * 0.08, cx, cy, R);
            grad.addColorStop(0.0, 'rgba(255,255,255,0.96)');
            grad.addColorStop(0.28, pastel);
            grad.addColorStop(0.68, pure);
            grad.addColorStop(0.92, edgeGlow);
            grad.addColorStop(1.0, 'rgba(255,255,255,0.88)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, PI * 2);
            ctx.fill();
        } else {
            // Soft cast shadow beneath marble on dark surfaces
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.beginPath();
            ctx.arc(cx + R * 0.08, cy + R * 0.12, R * 0.96, 0, PI * 2);
            ctx.fill();

            // Deep 3D translucent glass sphere gradient
            const grad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.30, R * 0.06, cx, cy, R);
            grad.addColorStop(0.0, hi);
            grad.addColorStop(0.38, mid);
            grad.addColorStop(0.88, lo);
            grad.addColorStop(1.0, rim);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, PI * 2);
            ctx.fill();
        }

        // Subtle warm internal caustic glow near bottom-right
        const caustic = ctx.createRadialGradient(cx + R * 0.22, cy + R * 0.34, R * 0.02, cx + R * 0.20, cy + R * 0.32, R * 0.50);
        caustic.addColorStop(0.0, isLight ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.52)');
        caustic.addColorStop(0.55, 'rgba(255,255,255,0.16)');
        caustic.addColorStop(1.0, 'rgba(255,255,255,0)');
        ctx.fillStyle = caustic;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.92, 0, PI * 2);
        ctx.fill();

        // Distinct etched Art Deco glass pattern per marble hue
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        ctx.save();
        ctx.strokeStyle = lum > 175 ? 'rgba(42,52,68,0.34)' : 'rgba(255,255,255,0.52)';
        ctx.fillStyle = ctx.strokeStyle;
        ctx.lineWidth = R * 0.07;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        const er = R * 0.36;
        if (kind === 0) {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = i * PI / 4, rad = i % 2 ? er * 0.38 : er * 1.1;
                if (i === 0) ctx.moveTo(cx + cos(a) * rad, cy + sin(a) * rad);
                else ctx.lineTo(cx + cos(a) * rad, cy + sin(a) * rad);
            }
            ctx.closePath(); ctx.fill();
        } else if (kind === 1) {
            ctx.beginPath();
            ctx.moveTo(cx, cy - er); ctx.lineTo(cx + er, cy); ctx.lineTo(cx, cy + er); ctx.lineTo(cx - er, cy);
            ctx.closePath(); ctx.stroke();
        } else if (kind === 2) {
            ctx.beginPath();
            ctx.moveTo(cx - er, cy + er * 0.45); ctx.lineTo(cx, cy - er * 0.65); ctx.lineTo(cx + er, cy + er * 0.45);
            ctx.stroke();
        } else if (kind === 3) {
            ctx.beginPath();
            ctx.arc(cx, cy, er * 0.85, PI * 0.15, PI * 0.85); ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy, er * 0.85, PI * 1.15, PI * 1.85); ctx.stroke();
        } else if (kind === 4) {
            ctx.beginPath(); ctx.arc(cx, cy, er * 0.72, 0, PI * 2); ctx.stroke();
        } else {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = i * PI / 3 - PI / 6;
                if (i === 0) ctx.moveTo(cx + cos(a) * er * 0.9, cy + sin(a) * er * 0.9);
                else ctx.lineTo(cx + cos(a) * er * 0.9, cy + sin(a) * er * 0.9);
            }
            ctx.closePath(); ctx.stroke();
        }
        ctx.restore();

        // Crisp curved window reflection (top-left)
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.30, cy - R * 0.32, R * 0.26, R * 0.14, -0.72, 0, PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.56)';
        ctx.beginPath();
        ctx.arc(cx - R * 0.14, cy - R * 0.44, R * 0.06, 0, PI * 2);
        ctx.fill();
        ctx.restore();

        // In Metal Light: crisp bright Fresnel glass rim (zero black); in dark themes: crisp dark ring
        ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.72)' : 'rgba(0,0,0,0.38)';
        ctx.globalAlpha = 1;
        ctx.lineWidth = R * (isLight ? 0.04 : 0.055);
        ctx.beginPath();
        ctx.arc(cx, cy, R - R * 0.02, 0, PI * 2);
        ctx.stroke();
    }, 'glass marble bubble');
}

function bakeBobbleSprites() {
    if (!atlasCtx) initDrawToTexture(4);
    const th = RodaTheme.get();
    const light = RodaTheme.palette().isLight;
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    bpShaftTile = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const padX = Math.round(S * 0.045);
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.72, seed: 307, horizontal: false, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, padX * 0.3, 6, S - padX * 0.6, S - 12, wood.trim, 2.2, 5, 1.0);
        // Recessed brushed metal / slate backplate matching the look
        RodaMaterials.paintBrushedMetal(ctx, padX, 12, S - padX * 2, S - 24, {
            base: light ? '#E2E6EC' : '#161E2B', seed: 73, strength: 7, sheen: 0.14,
        });
    }, 'bobble pop walnut shaft');
    bpDotTile = drawToTexture(1, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
    bpRingTile = drawToTexture(2, ctx => {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = DRAW_SIZE * 0.08;
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.40, 0, PI * 2);
        ctx.stroke();
    }, 'ring');
    bpGlowTile = drawDefaultIcon('glow', 3);
    bpBubbleTiles = (RODA_BUBBLES[th] || RODA_BUBBLES.tactile).map((hex, i) => paintGlassMarble(4 + i, hex, i, light));
}
function ensureBobbleSprites() {
    if (!bpShaftTile) {
        bakeBobbleSprites();
        RodaTheme.onChange(bakeBobbleSprites);
        RodaMaterials.loadWoodPhotos(bakeBobbleSprites);
    }
}

`);
    out = swap(out, `    setCanvasClearColor(hsl(.6, .18, .14));
`, ``);

    out = between(out, `    // called before objects are rendered
`, `function drawAimLine()`, `    ensureBobbleSprites();
    canvasClearColor = RodaTheme.color('bg');

    const panelTop = TOP_Y;
    const panelBot = SHOOT_Y - 1;
    const panelPos = vec2(0, (panelTop + panelBot)/2);
    const panelW = FIELD_W / (1 - 0.09);
    drawRect(panelPos.add(vec2(0.08, -0.14)), vec2(panelW + 0.2, panelTop - panelBot + 0.4), rgb(0, 0, 0, 0.34));
    drawTile(panelPos, vec2(panelW, panelTop - panelBot + 0.3), bpShaftTile);

    const accentY = TOP_Y - .55;
    drawLine(vec2(FIELD_LEFT, accentY), vec2(FIELD_RIGHT, accentY), .05, RodaTheme.color('accent', .75));
    drawLine(vec2(FIELD_LEFT, LOSE_Y), vec2(FIELD_RIGHT, LOSE_Y), .08, RodaTheme.color('danger', .75));
}

`);
    out = swap(out, `drawTile(pos, vec2(.09), icons.circle, hsl(0,0,1,.45*fade));`,
        `drawTile(pos, vec2(.11), bpDotTile, RodaTheme.color('accent', .75*fade));`);
    out = swap(out, `    drawTile(pos, vec2(rim), icons.circle, OUTLINE);         // dark rim
    drawTile(pos, vec2(rim * .95), icons.circle, color);     // colored body`,
        `    const ci = COLORS.findIndex(c => c && abs(c.r - color.r) < .03 && abs(c.g - color.g) < .03 && abs(c.b - color.b) < .03);
    if (ci >= 0 && bpBubbleTiles[ci]) {
        drawTile(pos, vec2(rim * 1.12), bpBubbleTiles[ci]);
    } else {
        drawTile(pos.add(vec2(.06, -.09)), vec2(rim * .96), bpDotTile, rgb(0, 0, 0, .30));
        drawTile(pos, vec2(rim), bpDotTile, RodaTheme.shade(color, .55).withAlpha(1));
        drawTile(pos, vec2(rim * .90), bpDotTile, color);
    }`);

    out = swap(out, `const flashPulse = .5 + .5 * sin(time * 14);`,
        `const flashPulse = RodaTheme.reducedMotion() ? .5 : .5 + .5 * sin(time * 14);
    const flashColor = RodaTheme.color('text');`);
    out = swap(out, `            fill = fill.copy();
            fill.r = fill.r * (1-k) + k;
            fill.g = fill.g * (1-k) + k;
            fill.b = fill.b * (1-k) + k;`, `            fill = fill.lerp(flashColor, k);`);
    out = swap(out, `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), icons.ring, hsl(0,0,1,alpha));`,
        `drawTile(fx.pos, vec2(BUBBLE_DIAM * scale), bpRingTile, RodaTheme.color('text', alpha));`);
    out = swap(out, `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), hsl(.6, .18, .14));`,
        `drawRect(vec2(0, TOP_Y + 5 - .5), vec2(60, 10), RodaTheme.color('bg'));`);
    out = swap(out, `const aimColor = hsl(0, 0, 1);`, `const aimColor = RodaTheme.color('text');`);

    out = swap(out, `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, hsl(0,0,1), .08, hsl(0,0,0));`,
        `drawText('NEXT', nextPos.add(vec2(-1.1, 0)), .5, RodaTheme.color('muted'));`);
    out = swap(out, `        .5,
        hsl(0,0,1),
        .08,
        hsl(0,0,0),
        'right'`, `        .5,
        RodaTheme.color('text'),
        0,
        undefined,
        'right'`);
    return out.replaceAll('icons.circle', 'bpDotTile').replaceAll('icons.ring', 'bpRingTile').replaceAll('icons.glow', 'bpGlowTile');
}
