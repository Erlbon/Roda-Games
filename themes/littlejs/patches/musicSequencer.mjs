// Music sequencer: track colours from the look's palette on silver/slate cells, inside a double rule.
export default function (html, { swap, between }) {
    let out = swap(html, `    color: #f55;
    min-height: 1.2em;
}`, `    color: #E66767;
    min-height: 1.2em;
}
:root[data-roda-theme="tactile"] #littlejs-menus .ljs-menu-panel[data-menu-id="paste"] [data-item-id="error"] {
    color: #9B2D2D;
}
#littlejs-menus input[type="range"] {
    accent-color: var(--rg-accent);
}`);

    out = between(out, `function getTrackConfig(track)`, `function parseZzfxText(text)`, `function getTrackConfig(track)
{
    if (track < customSlotCount)
    {
        const slot = track;
        return { kind:'custom', slot, label:\`S\${slot+1}\` };
    }
    if (track < customSlotCount + drumCount)
    {
        const drum = track - customSlotCount;
        const drumSounds = [sound_drumKick, sound_drumSnare, sound_drumClap, sound_drumHat];
        const drumLabels = ['KICK', 'SNRE', 'CLAP', 'HAT'];
        return { kind:'drum', sound:drumSounds[drum], label:drumLabels[drum] };
    }
    const noteIndex = track - customSlotCount - drumCount; // 0..7
    const octave = floor(noteIndex / scale.length);
    const scaleNote = noteIndex % scale.length;
    const semitone = scale[scaleNote] + 12*octave;
    const noteNames = ['C','D','E','F','G','A','B'];
    const label = noteNames[scaleNote] + (octave > 0 ? '+' : '');
    return { kind:'piano', sound:sound_piano, semitone, label };
}

function trackTint(track)
{
    const c = key => RodaTheme.color(key);
    if (track < customSlotCount) return c(['danger', 'warn', 'good', 'purple'][track]);
    const drum = track - customSlotCount;
    if (drum < drumCount) return c(['danger', 'warn', 'info', 'good'][drum]);
    const note = drum - drumCount;
    if (note >= scale.length) return c('purple');
    const light = RodaTheme.palette().isLight;
    return c(light ? 'accent' : 'info').lerp(c(light ? 'info' : 'good'), note / (scale.length - 1));
}

// thin rule round the grid; two of them make the Deco double line
class UIRule extends UIObject
{
    constructor(size)
    {
        super(vec2(), size);
        this.cornerRadius = 0;
        this.shadowColor = CLEAR_BLACK;
        this.lineWidth = 1.5;
    }
    render()
    {
        this.color = RodaTheme.color('bg');
        this.lineColor = RodaTheme.color('lineBright');
        super.render();
    }
}

`);

    out = swap(out, `        this.cornerRadius = 4;
        this.shadowColor = CLEAR_BLACK;`, `        this.cornerRadius = 0;
        this.shadowColor = CLEAR_BLACK;`);
    out = swap(out, `        this.kind = cfg.kind;
        this.hue = cfg.hue;
        this.semitone = cfg.semitone;
        this.builtInSound = cfg.sound;
        this.text = cfg.label;`, `        this.kind = cfg.kind;
        this.semitone = cfg.semitone;
        this.builtInSound = cfg.sound;
        this.text = cfg.label;
        this.fontStyle = '600';`);
    out = swap(out, `        const sat = empty ? .15 : .6;
        const lit = empty ? .2 : .3;
        this.color = this.isActiveObject() ? hsl(this.hue, .8, .5) : hsl(this.hue, sat, lit);
        super.render();`, `        const light = RodaTheme.palette().isLight;
        const base = RodaTheme.color(light ? 'panel' : 'sunken');
        const tint = trackTint(this.track);
        this.color = empty ? RodaTheme.color(light ? 'raisedBot' : 'panel') : base.lerp(tint, light ? .42 : .5);
        this.hoverColor = base.lerp(tint, light ? .62 : .7);
        this.activeColor = tint;
        this.lineColor = RodaTheme.color(light ? 'line' : 'bg');
        this.textColor = RodaTheme.color(this.isActiveObject() ? 'bg' : empty ? 'muted' : 'text');
        super.render();`);

    out = swap(out, `        this.kind = cfg.kind;
        this.hue = cfg.hue;
        this.semitone = cfg.semitone;
        this.builtInSound = cfg.sound; // undefined for custom slots`, `        this.kind = cfg.kind;
        this.semitone = cfg.semitone;
        this.builtInSound = cfg.sound; // undefined for custom slots`);
    out = between(out, `        this.activeColor = eraseMode ? RED : WHITE;`, `    getSound()`,
        `        const light = RodaTheme.palette().isLight;
        const tint = trackTint(this.track);
        let fill = empty
            ? RodaTheme.color(light ? 'sunken' : 'panel').lerp(tint, this.isOn ? .45 : .06)
            : RodaTheme.color(light ? 'panel' : 'sunken').lerp(tint, this.isOn ? 1 : .22);
        if (isPlaying() && this.step == currentStep)
            fill = fill.lerp(RodaTheme.color('text'), .3);
        this.color = fill;
        this.hoverColor = fill.lerp(RodaTheme.color('text'), .2);
        this.activeColor = RodaTheme.color(eraseMode ? 'danger' : 'text');
        this.lineColor = RodaTheme.color(light ? 'line' : 'bg');
        super.render();
    }
`);

    out = swap(out, `    canvasClearColor = GRAY;`, `    canvasClearColor = RodaTheme.live('bg');
    new UIRule(vec2(630, 464));
    new UIRule(vec2(622, 456));`);
    out = swap(out, `    uiSystem.nativeHeight = max(490, 660 * mainCanvasSize.y / mainCanvasSize.x);`,
        `    uiSystem.nativeHeight = max(540, 760 * mainCanvasSize.y / mainCanvasSize.x);`);
    return swap(out, `{type:'button', id:'clear', label:'🗑',`, `{type:'button', id:'clear', label:'✕',`);
}
