// Emoji Survivors: the emoji art stays; the ground, HUD, boss markers and level-up cards take the look.
export default function (html, { swap, between }) {
    let out = swap(html, `</head>`, `<style>
/* level-up choices read as deco cards: a double rule and room to breathe */
#littlejs-menus .ljs-menu-panel[data-menu-id="levelup"] .ljs-menu-item[data-item-id^="choice-"] {
    border-width: 3px !important;
    border-style: double !important;
    padding: 0.9em 1.2em !important;
}
</style>
</head>`);

    out = swap(out, `const STAGES_BY_KEY = Object.fromEntries(STAGES.map(s => [s.key, s]));`, `const STAGES_BY_KEY = Object.fromEntries(STAGES.map(s => [s.key, s]));

// ground per look and stage: [floor, patches, second patches, path]
const RODA_GROUND = {
    tactile: {
        meadow:    ['#8FAE86', '#81A37B', '#A2AC9E', '#BCC1C9'],
        graveyard: ['#9AA0AC', '#90A097', '#868D9B', '#BEC2CA'],
        beach:     ['#BFBDB2', '#8FB0C4', '#D0CFC8', '#9C988F'],
        frozen:    ['#C3D3E4', '#DCE8F4', '#A9BCD0', '#8E9CAD'],
        volcano:   ['#726870', '#A23C36', '#575059', '#9A97A0'],
    },
    deco: {
        meadow:    ['#1E3229', '#264436', '#2A302E', '#36425A'],
        graveyard: ['#1D2435', '#1E2F2D', '#161C29', '#3A445A'],
        beach:     ['#4B4737', '#24465E', '#59553F', '#35291F'],
        frozen:    ['#2E4260', '#3B5578', '#24344D', '#546786'],
        volcano:   ['#2A161A', '#7A2A1E', '#120D10', '#3D363C'],
    },
    phosphor: {
        meadow:    ['#08180F', '#0C2718', '#0D1212', '#12283A'],
        graveyard: ['#0B1020', '#091C1A', '#070A14', '#1E2A44'],
        beach:     ['#19180D', '#072636', '#232112', '#2A2440'],
        frozen:    ['#0A1C33', '#112D50', '#071426', '#1E3A5F'],
        volcano:   ['#17090D', '#4A0F22', '#05040A', '#271C2C'],
    },
};

// the stages' own colour objects are repainted, so everything holding them follows the look
function rodaPaintStages()
{
    for (const s of STAGES)
    {
        const [floor, patch, patch2, path] = RODA_GROUND[RodaTheme.get()][s.key];
        const hexes = [floor, floor, patch, patch2, path];
        [s.floorColor, ...s.groundPalette, s.roadColor].forEach((c, i) => c.setHex(hexes[i]));
    }
}
rodaPaintStages();
RodaTheme.onChange(rodaPaintStages);`);
    out = swap(out, `canvasClearColor = hsl(.3, .35, .18);  // mossy grass green`, `canvasClearColor = currentStage.floorColor;`);

    out = swap(out, `color: color || new Color(1, .95, .85),`, `color: color || new Color(.95, .97, 1),`);
    out = swap(out, `                drawRect(vec2(fillX, center.y), vec2(fillW, h),
                         new Color(1, .22, .22, 1));`, `                drawRect(vec2(fillX, center.y), vec2(fillW, h),
                         RodaTheme.color('danger'));`);

    // HUD
    out = between(out, `function drawHUD()`, `// Edge-of-screen indicators`, `// screen-space double-line plate behind the readouts
function rodaPlate(center, size, fill)
{
    drawRect(center, size.add(vec2(8)), RodaTheme.color('lineBright'), 0, false, true);
    drawRect(center, size.add(vec2(6)), RodaTheme.color('panel'), 0, false, true);
    drawRect(center, size.add(vec2(2)), RodaTheme.color('line'), 0, false, true);
    drawRect(center, size, fill, 0, false, true);
}

function rodaBar(center, size, frac, key)
{
    rodaPlate(center, size, RodaTheme.color('sunken'));
    drawRect(vec2(center.x - size.x/2 + size.x*frac/2, center.y), vec2(size.x * frac, size.y),
             RodaTheme.color(key, .6), 0, false, true);
}

function drawHUD()
{
    const cs = mainCanvasSize;
    const pad = 20;

    // TOP-LEFT stack: HP bar, then timer / kills / coins underneath.
    const hpW = 260, hpH = 28;
    const hpX = pad + hpW / 2, hpY = pad + hpH / 2;
    rodaBar(vec2(hpX, hpY), vec2(hpW, hpH), max(0, player.hp / player.maxHp), 'danger');
    // Round both for display — Vamp's 1.10 maxHpMult gives a maxHp of
    // 100 × 1.1 = 110.000000000000014 in IEEE-754, which used to print
    // ceil(hp)=111 over a raw 110.0000…1 max. The underlying hp / maxHp
    // values are equal; only the displayed integers were misleading.
    RodaTheme.hud('HP  ' + max(0, round(player.hp)) + ' / ' +
                  round(player.maxHp),
                  vec2(hpX, hpY + 1), 18, RodaTheme.color('text'));

    // Stats stack under HP bar — timer (turns red near end, REAPER countdown
    // in last 10s), then kills, then coins.
    const remaining = max(0, runDuration - elapsedTime);
    const rowY = pad + hpH + 22;
    const x = pad + 10;
    rodaPlate(vec2(pad + 100, rowY + 26), vec2(200, 82), RodaTheme.color('panel', .9));
    if (remaining > 0 && remaining < 10 && finalBossesSpawned === 0)
    {
        const flash = RodaTheme.reducedMotion() || sin(time * 12) > 0;
        RodaTheme.hud('REAPER  ' + ceil(remaining), vec2(x, rowY), 22,
                      RodaTheme.color(flash ? 'danger' : 'text'), 'left');
    }
    else
    {
        RodaTheme.hud('TIME  ' + formatTime(elapsedTime) + ' / ' +
                      formatTime(runDuration), vec2(x, rowY), 20,
                      RodaTheme.color(remaining < 60 ? 'danger' : 'text'), 'left');
    }
    RodaTheme.hud('KILLS  ' + killCount, vec2(x, rowY + 26), 20, RodaTheme.color('text'), 'left');
    RodaTheme.hud('COINS  ' + coinsRun, vec2(x, rowY + 52), 20, RodaTheme.color('warn'), 'left');

    // BOTTOM-CENTER: XP bar with level label above it. Symmetrically balances
    // the top-left stack and keeps the right side free for the toolbar.
    const xpW = cs.x * .5, xpH = 18;
    const xpX = cs.x / 2, xpY = cs.y - pad - xpH / 2;
    rodaBar(vec2(xpX, xpY), vec2(xpW, xpH), player.xp / xpToNext(player.level), 'accent');
    rodaPlate(vec2(xpX, xpY - xpH - 8), vec2(76, 20), RodaTheme.color('panel', .9));
    RodaTheme.hud('Lv ' + player.level, vec2(xpX, xpY - xpH - 7), 20, RodaTheme.color('text'));
}

`);

    // off-screen boss marker: a lozenge instead of the warning sign; chests keep their gift
    out = swap(out, `        targets.push({
            pos:   e.pos,
            icon:  '⚠️',
            color: new Color(1, .35, .35, 1),
            hpFrac`, `        targets.push({
            pos:   e.pos,
            hpFrac`);
    out = swap(out, `        drawTextScreen(t.icon, vec2(ex, ey), 36, t.color, 4, BLACK);`, `        if (t.icon)
            drawTextScreen(t.icon, vec2(ex, ey), 36, t.color, 4, BLACK);
        else
        {
            drawRect(vec2(ex, ey), vec2(27), WHITE, PI / 4, false, true);
            drawRect(vec2(ex, ey), vec2(22), RodaTheme.color('danger'), PI / 4, false, true);
            drawTextScreen('!', vec2(ex, ey + 1), 24, WHITE, 2, BLACK);
        }`);
    out = swap(out, `new Color(0, 0, 0, .85), 0, false, true);
            drawRect(vec2(ex, barY), vec2(barW, barH),
                     new Color(.12, .12, .12, .9), 0, false, true);`, `RodaTheme.color('lineBright'), 0, false, true);
            drawRect(vec2(ex, barY), vec2(barW, barH),
                     RodaTheme.color('sunken'), 0, false, true);`);
    out = swap(out, `                         new Color(1, .22, .22, 1), 0, false, true);`,
        `                         RodaTheme.color('danger'), 0, false, true);`);

    return swap(out, `        drawTextScreen('🤖 AI TEST MODE',
                       vec2(mainCanvasSize.x / 2, mainCanvasSize.y - 28),
                       32, new Color(.5, 1, .5), 4, BLACK);`, `        RodaTheme.hud('AI TEST MODE', vec2(mainCanvasSize.x / 2, mainCanvasSize.y - 28),
                      32, RodaTheme.color('good'));`);
}
