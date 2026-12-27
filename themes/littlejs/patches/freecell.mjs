// FreeCell: woven baize felt table, clean toolbar clearance margin so right-side buttons never overlap cards,
// and Roda palette highlights. The 1920s Art Deco deck comes from cards.mjs.
// A refused move says why, and lifting a whole column no longer counts that column as spare room.
export default function (html, { swap, between }) {
    let out = between(html, `function isMoveLegal(target)`, `// Is the tail of \`stack\``, `// Why the hand cannot go on \`target\`, or null when it can.
function moveProblem(target)
{
    const bottom = handStack.bottomCard();

    // Foundation→anywhere: only legal target is another empty foundation.
    if (handStack.type === StackType.Foundation)
        return target.type === StackType.Foundation && target.isEmpty() ? null
            : 'A card on a foundation stays there.';

    if (target.type === StackType.FreeCell)
    {
        if (handStack.cards.length > 1) return 'A free cell holds one card.';
        return target.isEmpty() ? null : 'That free cell is taken.';
    }

    const top = target.topCard();
    if (target.type === StackType.Foundation)
        return foundationProblem(top, bottom, handStack.cards.length);

    // target is Cascade
    const misfit = top && columnProblem(top, bottom);
    if (misfit) return misfit;
    const room = getMaxMoveCount(target);
    return handStack.cards.length <= room ? null
        : 'Only ' + room + (room === 1 ? ' card' : ' cards') + ' can move there now, not ' +
          handStack.cards.length + '. Empty free cells and columns make room for more.';
}

function isMoveLegal(target)
{
    return !!target && !handStack.isEmpty() && !moveProblem(target);
}

`);
    // The column being lifted is not empty until the move is done.
    out = swap(out, `if (s === target || !s.isEmpty()) continue;`, `if (s === target || s === pickupOrigin || !s.isEmpty()) continue;`);
    out = swap(out, `if (!placedTarget) handStack.moveManyToStack(hit.stack);   // put it back`, `if (!placedTarget)
                    {
                        handStack.moveManyToStack(hit.stack);   // put it back
                        sayWhy('The ' + cardName(hit.card) + ' cannot go to a foundation yet.');
                    }`);
    out = swap(out, `                sndInvalid.play(hit.card.pos);
`, `                sndInvalid.play(hit.card.pos);
                sayWhy(NOT_A_RUN);
`);
    out = between(out, `        let target = null, bestArea = 0;`, `        const placed = target !== null;`, `        const { target, aimed } = cardDropAt(cardStacks, head, pickupOrigin, isMoveLegal);
        if (!target && aimed) sayWhy(moveProblem(aimed));
`);
    out = swap(out, `canvasClearColor = new Color().setHex('#264d40');   // felt green`, `canvasClearColor = RODA_FELT;`);
    out = swap(out, `cameraFit(vec2(0, (topY + bottomY)/2), vec2(cardsW, topY - bottomY),
        { top: TOP_MARGIN, right: 1, bottom: 1, left: 1 });`, `cameraFit(vec2(0, (topY + bottomY)/2), vec2(cardsW, topY - bottomY),
        { top: TOP_MARGIN, right: 6.2, bottom: 1, left: 1.5 });`);
    out = swap(out, `function gameRender()
{`, `function gameRender()
{
    drawRodaFeltTable();`);
    out = swap(out, `const HOVER_TINT = new Color(0.55, 0.8, 1.0, 0.4);
    const DROP_TINT  = new Color(0.3, 1.0, 0.4, 0.4);`, `const HOVER_TINT = RodaTheme.color('accent', .32);
    const DROP_TINT  = RodaTheme.color('good', .42);`);
    out = swap(out, `//   blue  = "this would lift if you click" (hover, hand empty)`, `//   accent = "this would lift if you click" (hover, hand empty)`);
    out = swap(out, `icon:     '🎉',`, `icon:     '◆',`);
    out = swap(out, `    setMenuTheme({accent:'#33cc66', font:'Tahoma, Geneva, sans-serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'shine', color:'#3c6'},
`, '');
    return swap(out, `icon:     '😶',`, `icon:     '◇',`);
}
