// Tank Combat: the arena follows the look (brushed silver, slate or night blue) inside a double-ruled rim, five tank
// colours, Jost HUD. Bloom and additive light stay off in the light look, where they wash out.
export default function (html, { swap, between }) {
    let out = swap(html, `const BARREL_BLAST  = 4.5;
`, `const BARREL_BLAST  = 4.5;

const RODA = {
    floor:     RodaTheme.tones('#2E384E', '#ADB1B9', '#16264A'),
    stone:     [RodaTheme.tones('#79849E', '#5D6677', '#3F6C9A'), RodaTheme.tones('#6B7590', '#545D6E', '#376089')],
    crate:     [RodaTheme.tones('#B98A3E', '#F4F5F7', '#C3CFE0'), RodaTheme.tones('#A97C35', '#E6E8EC', '#B3C0D4')],
    rim:       RodaTheme.tones('#8C7246', '#868E9A', '#2A6A86'),
    rule:      RodaTheme.tones('#C99A4E', '#6E7888', '#2CE6FF'),
    mine:      RodaTheme.tones('#AEB8CC', '#333A48', '#8FB6D4'),
    blue:      RodaTheme.tones('#4F95F5', '#2F6BB0', '#2CE6FF'),
    gold:      RodaTheme.tones('#F2CE66', '#B58A12', '#FFD147'),
    green:     RodaTheme.tones('#4BC08A', '#3F7D2E', '#9BFF47'),
    red:       RodaTheme.tones('#E66767', '#A8302F', '#FF3B30'),
    purple:    RodaTheme.tones('#B084EB', '#6A4C86', '#9B5CFF'),
    shot:      RodaTheme.tones('#9BE4FF', '#1F7FC0', '#8AF3FF'),
    enemyShot: RodaTheme.tones('#FF9A5C', '#C2382B', '#FF7A45'),
    sun:       RodaTheme.tones('#F2E9DA', '#E8E8EA', '#D6E6FF'),
    fill:      RodaTheme.tones('#223250', '#2E2E30', '#223250'),   // grey on silver, or it turns blue
    plain:     RodaTheme.tones('#12171F', '#BCBEC3', '#07090F'),   // lit, the silver one comes out as the look's bg
};
let rodaGlow;
`);

    for (const [from, to] of [
        [`player: {color:hsl(.58,.75,.55),`, `player: {color:RODA.blue,`],
        [`ally:   {color:hsl(.58,.75,.55),`, `ally:   {color:RODA.blue,`],
        [`sentry: {color:hsl(.11,.45,.55),`, `sentry: {color:RODA.gold,`],
        [`scout:  {color:hsl(.27,.45,.42),`, `scout:  {color:RODA.green,`],
        [`hunter: {color:hsl(0,.75,.5),`, `hunter: {color:RODA.red,`],
        [`heavy:  {color:hsl(.78,.4,.38),`, `heavy:  {color:RODA.purple,`],
        [`        this.color = hsl(0,0,.3);`, `        this.color = RODA.mine;`],
        [`        this.turret = this.addChild(new EngineObject3D(vec3(0,BARREL_HEIGHT,0), meshTurret, undefined,
            type.color.lerp(WHITE, .2)));`, `        this.turret = this.addChild(new EngineObject3D(vec3(0,BARREL_HEIGHT,0), meshTurret));
        this.turret.color = type.color;`],
        [`const color = owner.team ? hsl(.06,1,.6) : hsl(.5,1,.7);`, `const color = owner.team ? RODA.enemyShot : RODA.shot;`],
        [`color, color.scale(1, 0), true));`, `color, color.scale(1, 0), !RodaTheme.palette().isLight));`],
        [`    const color = stone ? hsl(.08, .08, rand(.5, .58)) : hsl(.09, .55, rand(.42, .5));
    const object = new EngineObject3D(toWorld(xy, height/2), mesh, undefined, color);`,
            `    const object = new EngineObject3D(toWorld(xy, height/2), mesh);
    object.color = (stone ? RODA.stone : RODA.crate)[randInt(2)];`],
        // the hull is a shade darker than the turret
        [`        .combine(buildBox(vec3(1.5, .5, 2.5), .1),   vec3(0, .6, 0))
        .combine(buildBox(vec3(1.2, .16, .8), .05),  vec3(0, .9, .7));`,
            `        .combine(buildBox(vec3(1.5, .5, 2.5), .1),   vec3(0, .6, 0), rgb(.78,.78,.78))
        .combine(buildBox(vec3(1.2, .16, .8), .05),  vec3(0, .9, .7), rgb(.62,.62,.62));`],
        [`hsl(0,.8,.45))`, `RodaTheme.hex('#B8383F'))`],
        [`hsl(.14,.9,.55));`, `RodaTheme.hex('#E8C25A'));`],
    ])
        out = swap(out, from, to);

    out = between(out, `function buildScenery()`, `// which 2 unit floor tile a coordinate is in`, `function buildScenery()
{
    // checkered floor, a plain around it, a low rim and a double rule outside that
    const tile = rgb(.91,.91,.93);
    const ground = new EngineObject3D(vec3(), buildGrid(ARENA, ARENA.scale(.5),
        (x, z)=> (floor2(x) + floor2(z)) & 1 ? WHITE : tile));
    ground.color = RODA.floor;
    ground.castShadow = false;
    const plain = new EngineObject3D(vec3(0,-.05,0), render3D.planeMesh);
    plain.color = RODA.plain;
    plain.scale3D = vec3(400, 1, 400);
    plain.castShadow = false;

    const rim = 2;
    // [distance outside the arena, width, height, colour, extra length so that corners close]
    for (const [out, width, height, color] of [[rim/2, rim, 1.2, RODA.rim], [rim + .55, .22, .1, RODA.rule], [rim + 1, .1, .1, RODA.rule]])
    {
        const x = ARENA.x/2 + out, y = ARENA.y/2 + out;
        for (const side of [1, -1])
        {
            for (const [xy, size] of [[vec2(0, side*y), vec3(x*2 + width, height, width)],
                [vec2(side*x, 0), vec3(width, height, y*2 - width)]])
            {
                const bar = new EngineObject3D(toWorld(xy, height/2), buildBox(size, min(.15, width/4)));
                bar.color = color;
                bar.castShadow = height > 1;
            }
        }
    }
}

`);

    out = swap(out, `new DirectionalLight3D(vec3(.6,.5,-1), hsl(.6,.4,.22)); // cool fill opposite the sun`,
        `new DirectionalLight3D(vec3(.6,.5,-1)).color = RODA.fill; // fill opposite the sun`);

    // options and look switch: bloom only in the dark looks, sky light neutral on silver
    out = swap(out, `onChange: v=> postProcess.setShaderCode(v ? postProcessBloomShader(.8, 1.2, 6) : undefined)},`,
        `onChange: v=> { rodaGlow = v; applyLook(); }},`);
    out = swap(out, `    render3D.setSky(hsl(.58,.5,.6), hsl(.55,.3,.8), hsl(.1,.3,.35), .55);
`, `    applyLook();
    RodaTheme.onChange(applyLook);
`);
    out = swap(out, `    render3D.sunColor = hsl(.1,.5,.95);`, `    render3D.sunColor = RODA.sun;`);
    out = swap(out, `///////////////////////////////////////////////////////////////////////////////
// LittleJS callbacks`, `function applyLook()
{
    const [sky, horizon, ground] = {
        deco:     ['#6A7FAE', '#8C9AB8', '#4A4E60'],
        tactile:  ['#AEB0B6', '#D9DCE1', '#76797F'],
        phosphor: ['#4C7AB0', '#5C90B8', '#203050'],
    }[RodaTheme.get()].map(hex => RodaTheme.hex(hex));
    render3D.setSky(sky, horizon, ground, .55);
    postProcess.setShaderCode(rodaGlow && !RodaTheme.palette().isLight ? postProcessBloomShader(.8, 1.2, 6) : undefined);
}

///////////////////////////////////////////////////////////////////////////////
// LittleJS callbacks`);

    out = swap(out, `    const laserColor = rgb(1, .15, .1, .35);
    render3D.additive = true;`, `    const light = RodaTheme.palette().isLight;
    const laserColor = RodaTheme.color('danger', light ? .6 : .4);
    render3D.additive = !light;`);

    out = swap(out, `        drawTextScreen(label, vec2(x, y), size*scale, WHITE, size*scale/6, BLACK, align);`,
        `        RodaTheme.hud(label, vec2(x, y), size*scale, RodaTheme.color('text'), align);`);
    // the menus take the look's own title style
    out = swap(out, `    setMenuTheme({accent:'#e8a33d', font:'"Arial Black", Impact, sans-serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'3d'},
`, '');
    return swap(out, `            hsl(.1, 1, .7, fade), size/3, rgb(0, 0, 0, fade));`,
        `            RodaTheme.color('accent', fade), size/3, RodaTheme.color('bg', fade));`);
}
