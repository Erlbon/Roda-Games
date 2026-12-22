// Pong: Deco court, bevelled paddles in the two team colours, Jost score. The CRT glass stays off in the light look.
export default function (html, { swap, between }) {
    let out = swap(html, `const COLOR_L = hsl(.50, .9, .65);   // cyan (left team)
const COLOR_R = hsl(.95, .9, .65);   // magenta (right team)`, `const COLOR_L = RodaTheme.live('info');     // left team
const COLOR_R = RodaTheme.live('danger');   // right team`);
    out = swap(out, `const dangerColor = hsl(.02, .95, .55);`, `const dangerColor = RodaTheme.live('warn');`);
    out = swap(out, `return hsl(0, 0, 1);`, `return RodaTheme.color('text');`);

    out = swap(out, `'uEnable');
        if (loc) glContext.uniform1f(loc, crtEnabled ? 1 : 0);`, `'uEnable');
        if (loc) glContext.uniform1f(loc, crtEnabled && !RodaTheme.palette().isLight ? 1 : 0);`);
    out = swap(out, `function gameInit()
{`, `function gameInit()
{
        RodaTheme.onChange(applyCrt);`);

    out = between(out, `        // background
        drawRect(vec2(0, 0), vec2(200), rgb(.08,.08,.08));`, `        // ball trail`, `        const theme = RodaTheme.palette();
        canvasClearColor = RodaTheme.color('bg');
        drawRect(vec2(0, 0), vec2(200), canvasClearColor);

        // court, tinted briefly toward the scoring team, with subtle overhead sheen
        let fieldCol = RodaTheme.color('sunken');
        if (bgFlash > 0)
                fieldCol = fieldCol.lerp(bgFlashColor, bgFlash * .3);
        if (dangerLevel > 0)
                fieldCol = fieldCol.lerp(dangerColor, dangerLevel * .12);
        RodaTheme.frame(vec2(0, 0), fieldSize.add(vec2(0, .6)), fieldCol, [1.2, .72, .32]);
        drawCircle(vec2(0, 0), fieldSize.y * .92,
                theme.isLight ? rgb(1, 1, 1, .16) : rgb(1, 1, 1, .04));

        // centre line: inlaid double rule with Art Deco diamond medallion
        const dashCount = 18;
        for (let i=0; i<dashCount; i++)
        {
                const t = (i/(dashCount-1))*2 - 1;
                if (abs(t) < .16) continue;
                drawRect(vec2(0, t * (halfField.y - 1)), vec2(.42), RodaTheme.color('lineBright', .75), PI/4);
        }
        drawRect(vec2(0, 0), vec2(2.6), RodaTheme.color('lineBright', .55), PI/4);
        drawRect(vec2(0, 0), vec2(2.0), fieldCol, PI/4);
        drawRect(vec2(0, 0), vec2(.9), RodaTheme.color('accent', .7), PI/4);

`);
    out = between(out, `        // paddles — flash`, `        // ball — glow halo`, `        // paddles — team colour, brighter on a hit, squashed by the impact
        const flashCol = theme.isLight ? RodaTheme.color('accentHi') : RodaTheme.color('text');
        const leftCol  = COLOR_L.lerp(flashCol, leftFlash);
        const rightCol = COLOR_R.lerp(flashCol, rightFlash);
        const lPadSize = vec2(paddleSize.x * (1 - leftSquash  * .4), paddleSize.y * (1 + leftSquash  * .18));
        const rPadSize = vec2(paddleSize.x * (1 - rightSquash * .4), paddleSize.y * (1 + rightSquash * .18));
        RodaTheme.bevel(left.pos,  lPadSize, leftCol, .22);
        RodaTheme.bevel(right.pos, rPadSize, rightCol, .22);

`);
    out = swap(out, `const coreCol      = colorLerp(rgb(1,1,1), dangerColor, dangerLevel * .6);`,
        `const coreCol      = RodaTheme.color('text').lerp(dangerColor, dangerLevel * .6);`);
    out = swap(out, `new Color(1, 1, 1, .12 + .12 * pulse));`, `RodaTheme.color('accent', .12 + .12 * pulse));`);
    out = swap(out, `new Color(1, 1, 1, max(0, (.35 - i * .08) * charge)));`,
        `RodaTheme.color('accent', max(0, (.7 - i * .15) * charge)));`);
    out = between(out, `        // top/bottom border lines`, `function gameRenderPost()`, `        // rails turn to the danger colour at top speed
        if (dangerPulse > 0)
        {
                const rail = vec2(fieldSize.x, .15 + dangerPulse * .35);
                drawRect(vec2(0, halfField.y + .15), rail, dangerColor.scale(1, dangerPulse));
                drawRect(vec2(0,-halfField.y - .15), rail, dangerColor.scale(1, dangerPulse));
        }
}

`);
    out = between(out, `        const lTxtC  =`, `        // hints`, `        RodaTheme.hud(scoreL, vec2(cx - 90, 70), lSize, RodaTheme.color('text').lerp(COLOR_L, max(.6, leftScoreFlash)));
        RodaTheme.hud(scoreR, vec2(cx + 90, 70), rSize, RodaTheme.color('text').lerp(COLOR_R, max(.6, rightScoreFlash)));

`);
    return swap(out, `engineImageFont.drawTextScreen(s, vec2(x, y), 26, true, hsl(0,0,1));`,
        `RodaTheme.hud(s, vec2(x, y), 26, RodaTheme.color('text'));`);
}
