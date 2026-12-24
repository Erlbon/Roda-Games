// Go & Capture Go: real East-Delta maple (kaya-style) wood veneer goban inside a mitered dark walnut
// Art Deco frame, glossy slate & shell stones with grounded shadows, Jost HUD.
export function goLook(html, { swap, between }) {
    let out = between(html, `// Draw a single stone (circle + specular highlight).`, `// Draw the board: background`, `const RODA_GO = {
    deco: {
        line:'#24160A',
        black:{main:'#1A1C21', hi:'#5C6372', lo:'#080A0D', rim:'#6E768A'},
        white:{main:'#F4F1EA', hi:'#FFFFFF', lo:'#C8C2B4', rim:'#8D8576'},
        last:'warn',
    },
    tactile: {
        line:'#262E3A',
        black:{main:'#1E2432', hi:'#5F6D85', lo:'#0A0E16', rim:'#8A95A6'},
        white:{main:'#FFFFFF', hi:'#FFFFFF', lo:'#CBD0D8', rim:'#6E7682'},
        last:'accent',
    },
    phosphor: {
        line:'#5AC0E8',
        black:{main:'#0C1320', hi:'#355582', lo:'#04070D', rim:'#FF3E9D'},
        white:{main:'#E4F3FF', hi:'#FFFFFF', lo:'#88B7D8', rim:'#2CE6FF'},
        last:'warn',
    },
};

let goBoardSprite = null;
let goStoneSprites = {};
let goDotSprite = null;

function paintGoStone(tile, side) {
    return drawToTexture(tile, ctx => {
        const cx = DRAW_SIZE / 2, cy = DRAW_SIZE / 2;
        const R = DRAW_SIZE * 0.44;

        const sh = ctx.createRadialGradient(cx + R * 0.12, cy + R * 0.14, R * 0.2, cx + R * 0.12, cy + R * 0.14, R * 1.05);
        sh.addColorStop(0.0, 'rgba(0,0,0,0.42)');
        sh.addColorStop(0.75, 'rgba(0,0,0,0.20)');
        sh.addColorStop(1.0, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.arc(cx + R * 0.12, cy + R * 0.14, R * 1.02, 0, PI * 2);
        ctx.fill();

        const g = ctx.createRadialGradient(cx - R * 0.30, cy - R * 0.30, R * 0.05, cx, cy, R * 1.05);
        g.addColorStop(0.0, side.hi);
        g.addColorStop(0.36, side.main);
        g.addColorStop(1.0, side.lo);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, PI * 2);
        ctx.fill();

        ctx.strokeStyle = side.rim;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = R * 0.03;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Convex polished stone highlight
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.24, cy - R * 0.26, R * 0.32, R * 0.19, -0.55, 0, PI * 2);
        ctx.fill();
        ctx.restore();
    }, 'go stone');
}

function bakeGoSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const look = RODA_GO[th];
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;

    goBoardSprite = drawToTexture(0, ctx => {
        const S = DRAW_SIZE;
        const pad = Math.round(S * 0.05);
        const inner = S - pad * 2;

        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            seed: 149, bevel: false, sheen: 0.24,
        }));
        RodaMaterials.strokeDecoRule(ctx, pad * 0.32, pad * 0.32, S - pad * 0.64, S - pad * 0.64, wood.trim, 2.2, 5, 1.0);
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(pad - 3, pad - 3, inner + 6, inner + 6);

        // Kaya-style continuous maple wood slab from the East-Delta wood picture
        RodaMaterials.paintWoodVeneer(ctx, pad, pad, inner, inner, Object.assign({}, wood.lightSq, {
            cropScale: 0.85, seed: 53, horizontal: false, bevel: false, sheen: 0.16,
        }));
        ctx.strokeStyle = wood.trimHi;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(pad, pad, inner, inner);
        ctx.globalAlpha = 1;
    }, 'go wood veneer board');

    goStoneSprites = {
        b: paintGoStone(1, look.black),
        w: paintGoStone(2, look.white),
    };
    goDotSprite = drawToTexture(3, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
}

function ensureGoSprites() {
    if (!goBoardSprite) {
        bakeGoSprites();
        RodaTheme.onChange(bakeGoSprites);
        RodaMaterials.loadWoodPhotos(bakeGoSprites);
    }
}

const rodaStoneCol = stoneColor => RodaTheme.hex(RODA_GO[RodaTheme.get()][stoneColor === STONE_BLACK ? 'black' : 'white'].main);

// Draw a single stone (circle + specular highlight).
function drawStone(pos, stoneColor, scale)
{
    ensureGoSprites();
    scale = scale === undefined ? 1 : scale;
    const sprite = goStoneSprites[stoneColor === STONE_BLACK ? 'b' : 'w'];
    if (sprite)
        drawTile(pos, vec2(STONE_RADIUS * 1.14 * scale), sprite);
}

`);

    out = between(out, `    // Wooden board background.`, `    // Grid lines`, `    ensureGoSprites();
    const look = RODA_GO[RodaTheme.get()];
    const fullSpan = (boardHalf * 2) / (1 - 0.10);
    drawRect(vec2(0.08, -0.14), vec2(fullSpan + 0.16), rgb(0, 0, 0, 0.36));
    drawTile(vec2(0, 0), vec2(fullSpan), goBoardSprite);

`);
    out = swap(out, `const lineColor = rgb(0.18, 0.12, 0.06);`, `const lineColor = RodaTheme.hex(look.line);`);
    out = swap(out, `const pulse  = 1 + sin(time * 6) * 0.1;`, `const pulse  = RodaTheme.reducedMotion() ? 1 : 1 + sin(time * 6) * 0.1;`);
    out = swap(out, `hsl(0.12, 0.9, 0.55, 0.55)`, `RodaTheme.color(look.last, .85)`);
    out = out.replace(/drawTile\(pos, vec2\(STONE_RADIUS \* 0\.45 \* pulse\), icons\.circle,/g,
        `drawTile(pos, vec2(STONE_RADIUS * 0.45 * pulse), goDotSprite,`);
    out = between(out, `            const ghostColor = currentPlayer === STONE_BLACK`, `            drawTile(pos, vec2(STONE_RADIUS), icons.circle, ghostColor);`,
        `            const ghostColor = rodaStoneCol(currentPlayer);
            ghostColor.a = alpha;
`);
    out = swap(out, `drawTile(pos, vec2(STONE_RADIUS), icons.circle, ghostColor);`, `drawTile(pos, vec2(STONE_RADIUS), goDotSprite, ghostColor);`);
    out = swap(out, `const turnColor = currentPlayer === STONE_BLACK ? rgb(0.85, 0.85, 0.85) : rgb(1, 1, 1);
        drawTextScreen(turnText, vec2(20, 102), 26, turnColor, 4, BLACK, 'left');`,
        `RodaTheme.hud(turnText, vec2(20, 102), 26, RodaTheme.color('text'), 'left');`);
    out = swap(out, `canvasClearColor = new Color().setHex('#0d0d14');`, `canvasClearColor = RodaTheme.live('bg');`);
    out = swap(out, `    setMenuTheme({accent:'#c79a4b'});
`, '');
    return swap(out, `        titleFx: {fill:'outline'},
`, '');
}

export default function (html, { swap, between }) {
    let out = goLook(html, { swap, between });
    out = between(out, `                // Shade owned empty points (territory).`, `        // Dead stones:`, `                // Mark owned empty points (territory).
                if (ownerMap[i] !== STONE_EMPTY)
                {
                    const col = rodaStoneCol(ownerMap[i]);
                    drawRect(pos, vec2(.28), col, PI / 4);
                }
            }
        }
`);
    out = swap(out, `rgb(1, 0.2, 0.2, 0.4)`, `RodaTheme.color('danger', .55)`);

    out = swap(out, 'drawTextScreen(`Captures  B ${blackCaptures} · W ${whiteCaptures}`, vec2(20, 30), 24, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`Captures  B ${blackCaptures} · W ${whiteCaptures}`, vec2(20, 30), 24, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, 'drawTextScreen(`Pass (${consecutivePasses}/2)`, vec2(20, 60), 24, hsl(0.1, 0.9, 0.6), 4, BLACK, \'left\');',
        'RodaTheme.hud(`Pass (${consecutivePasses}/2)`, vec2(20, 60), 24, RodaTheme.color(\'accent\'), \'left\');');
    out = swap(out, `drawTextScreen('GO', vec2(cx, cy - 90), 64, hsl(0.1, 0.9, 0.55), 6, BLACK);`,
        `RodaTheme.banner('GO', vec2(cx, cy - 90), 64, RodaTheme.color('accent'));`);
    out = swap(out, `resultColor = winner === null ? WHITE : humanWon ? rgb(0,1,0.3) : rgb(1,0.3,0.3);`,
        `resultColor = RodaTheme.color(winner === null ? 'text' : humanWon ? 'good' : 'danger');`);
    out = swap(out, `resultColor = WHITE;
        }`, `resultColor = RodaTheme.color('text');
        }`);
    out = swap(out, `drawTextScreen(resultText, vec2(cx, cy - 30), 52, resultColor, 5, BLACK);`,
        `RodaTheme.banner(resultText, vec2(cx, cy - 30), 52, resultColor);`);
    out = swap(out, 'drawTextScreen(`Black ${finalScore.black}  ·  White ${finalScore.white}  (komi ${GO_KOMI})`,\n                vec2(cx, cy + 24), 30, WHITE, 4, BLACK);',
        'RodaTheme.banner(`Black ${finalScore.black}  ·  White ${finalScore.white}  (komi ${GO_KOMI})`,\n                vec2(cx, cy + 24), 30);');
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause', vec2(cx, cy + 72), 22, WHITE, 3, BLACK);`,
        `RodaTheme.banner('Press R to restart or ESC to pause', vec2(cx, cy + 72), 22);`);
    out = swap(out, `drawTextScreen('Click to place · P: Pass · R: Restart · ESC: Pause',
            vec2(sw / 2, sh - 28), 18, rgb(0.6, 0.6, 0.6), 2, BLACK);`,
        `RodaTheme.hud('Click to place · P: Pass · R: Restart · ESC: Pause',
            vec2(sw / 2, sh - 16), 18, RodaTheme.color('muted'));`);

    out = swap(out, `label:'PASS',`,
        `label: Object.assign(document.createElement('span'), {textContent: 'PASS', style: 'font: 600 .5em Jost, sans-serif'}),`);
    return out;
}
