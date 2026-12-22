// Sokoban: real East-Delta maple wood crates with corner brass nails & diagonal braces,
// dark walnut & brushed-slate warehouse walls, stone floor tiles, glossy 3D player token, Jost HUD.
export default function (html, { swap, between }) {
    let out = swap(html, `        titleFx: {fill:'hardshadow', color:'#fb3', motion:'jelly'},
`, '');

    out = between(out, `// Colors
const COLOR_WALL`, `// Game state`, `// Colors
const COLOR_TARGET = RodaTheme.live('danger');
const COLOR_BOX_ON_TARGET = RodaTheme.live('good');

let skCrateTile = null, skCrateOkTile = null, skWallTile = null, skDotTile = null;
function paintCrate(tile, tint) {
    return drawToTexture(tile, ctx => {
        const S = DRAW_SIZE;
        const pad = 22;
        const wood = RodaMaterials.WOOD_PRESETS.deco;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.lightSq, {
            cropScale: 0.45, seed: tint ? 71 : 43, tint, bevel: false, sheen: 0.18,
        }));
        // Outer crate framing battens
        ctx.strokeStyle = 'rgba(42,22,8,0.58)';
        ctx.lineWidth = 36;
        ctx.strokeRect(18, 18, S - 36, S - 36);
        // Diagonal brace
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(pad + 18, S - pad - 18);
        ctx.lineTo(S - pad - 18, pad + 18);
        ctx.stroke();
        // Crisp inner bevel
        ctx.strokeStyle = 'rgba(255,235,195,0.42)';
        ctx.lineWidth = 6;
        ctx.strokeRect(42, 42, S - 84, S - 84);
        // Corner brass nails
        ctx.fillStyle = tint ? '#E6FFF0' : '#E8B85D';
        for (const [nx, ny] of [[24,24],[S-24,24],[24,S-24],[S-24,S-24]]) {
            ctx.beginPath(); ctx.arc(nx, ny, 9, 0, PI * 2); ctx.fill();
        }
        if (tint) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.beginPath();
            ctx.moveTo(S/2, S/2 - 64); ctx.lineTo(S/2 + 64, S/2);
            ctx.lineTo(S/2, S/2 + 64); ctx.lineTo(S/2 - 64, S/2);
            ctx.closePath(); ctx.fill();
        }
    }, 'sokoban wood crate');
}

function bakeSokobanSprites() {
    initDrawToTexture(4);
    const th = RodaTheme.get();
    const wood = RodaMaterials.WOOD_PRESETS[th] || RodaMaterials.WOOD_PRESETS.tactile;
    skCrateTile = paintCrate(0, null);
    skCrateOkTile = paintCrate(1, 'rgba(38,160,96,0.46)');
    skWallTile = drawToTexture(2, ctx => {
        const S = DRAW_SIZE;
        RodaMaterials.paintWoodVeneer(ctx, 0, 0, S, S, Object.assign({}, wood.frame, {
            cropScale: 0.40, seed: 199, bevel: true, sheen: 0.20,
        }));
        ctx.strokeStyle = wood.trim;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 8;
        ctx.strokeRect(20, 20, S - 40, S - 40);
        ctx.globalAlpha = 1;
    }, 'sokoban wall block');
    skDotTile = drawToTexture(3, ctx => {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(DRAW_SIZE / 2, DRAW_SIZE / 2, DRAW_SIZE * 0.46, 0, PI * 2);
        ctx.fill();
    }, 'solid dot');
}

function ensureSokobanSprites() {
    if (!skCrateTile) {
        bakeSokobanSprites();
        RodaTheme.onChange(bakeSokobanSprites);
        RodaMaterials.loadWoodPhotos(bakeSokobanSprites);
    }
}

`);

    out = between(out, `function drawBox(pos, onTarget)`, `///////////////////////////////////////////////////////////////////////////////
async function gameInit()`, `function drawBox(pos, onTarget)
{
    ensureSokobanSprites();
    drawRect(pos.add(vec2(0.06, -0.09)), vec2(.88), rgb(0, 0, 0, 0.34));
    drawTile(pos, vec2(.88), onTarget ? skCrateOkTile : skCrateTile);
}

function drawPlayer(pos)
{
    const size = .75;
    const bobOffset = RodaTheme.reducedMotion() ? 0 : sin(time * 4) * .03;
    const drawPos = pos.add(vec2(0, bobOffset));
    const color = RodaTheme.color(RodaTheme.palette().isLight ? 'accent' : 'info');

    RodaTheme.disc(drawPos, size, color);

    const eyeOffset = .15;
    const eyeSize = .14;
    const dark = RodaTheme.hex('#12171F');
    drawTile(drawPos.add(vec2(-eyeOffset, .1)), vec2(eyeSize), skDotTile, WHITE);
    drawTile(drawPos.add(vec2(eyeOffset, .1)), vec2(eyeSize), skDotTile, WHITE);
    drawTile(drawPos.add(vec2(-eyeOffset, .08)), vec2(eyeSize * .5), skDotTile, dark);
    drawTile(drawPos.add(vec2(eyeOffset, .08)), vec2(eyeSize * .5), skDotTile, dark);
    drawRect(drawPos.add(vec2(0, -.12)), vec2(.22, .06), dark);
}

function drawTarget(pos)
{
    const pulse = RodaTheme.reducedMotion() ? .5 : .5 + sin(time * 3) * .15;
    drawRect(pos, vec2(.36), COLOR_TARGET.scale(1, pulse), PI/4);
    drawRect(pos, vec2(.18), COLOR_TARGET, PI/4);
}

`);

    return between(out, `function gameRender()`, `function gameRenderPost()`, `function gameRender()
{
    ensureSokobanSprites();
    const light = RodaTheme.palette().isLight;
    canvasClearColor = RodaTheme.color('bg');
    drawRect(cameraPos, vec2(50), canvasClearColor);

    const floorCol = RodaTheme.color(light ? 'panel' : 'raisedBot');
    RodaTheme.frame(vec2(gridWidth / 2 - 0.5, gridHeight / 2 - 0.5), vec2(gridWidth, gridHeight).add(vec2(.35)));

    for (let y = 0; y < gridHeight; y++)
    {
        for (let x = 0; x < gridWidth; x++)
        {
            const pos = vec2(x, y);
            const tile = grid[y][x];

            if (tile !== EMPTY && tile !== WALL)
                drawRect(pos, vec2(.96), floorCol);

            if (tile === WALL)
                drawTile(pos, vec2(.98), skWallTile);

            if (tile === TARGET)
                drawTarget(pos);

            if (tile === BOX)
                drawBox(pos, false);
            else if (tile === BOX_ON_TARGET)
            {
                drawTarget(pos);
                drawBox(pos, true);
            }
        }
    }

    drawPlayer(playerPos);
}

`);
}
