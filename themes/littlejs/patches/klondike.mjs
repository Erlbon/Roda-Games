// Klondike: woven baize felt table, clean toolbar clearance margin so right-side buttons never overlap cards,
// and Roda palette highlights. The 1920s Art Deco deck comes from cards.mjs.
// A refused move says why, in the words cards.mjs gives every card game.
export default function (html, { swap, between }) {
    let out = between(html, `function isMoveLegal(target)`, `// Is the tail of \`stack\``, `// Why the hand cannot go on \`target\`, or null when it can.
function moveProblem(target)
{
    const bottom = handStack.bottomCard();
    const top = target.topCard();

    if (target.type === StackType.Foundation)
        return foundationProblem(top, bottom, handStack.cards.length);

    if (target.type === StackType.Cascade)
    {
        if (top) return columnProblem(top, bottom);
        return bottom.value === RANK_KING ? null : 'Only a King can start an empty column.';
    }

    return 'Cards cannot go back on the stock or the waste.';
}

function isMoveLegal(target)
{
    return !!target && !handStack.isEmpty() && !moveProblem(target);
}

`);
    out = swap(out, `            sndInvalid.play(stockStack.pos);
`, `            sndInvalid.play(stockStack.pos);
            sayWhy('No more passes through the stock in this game.');
`);
    out = swap(out, `if (!placedTarget) handStack.moveManyToStack(hit.stack);   // put it back`, `if (!placedTarget)
                    {
                        handStack.moveManyToStack(hit.stack);   // put it back
                        sayWhy('The ' + cardName(hit.card) + ' cannot go to a foundation yet.');
                    }`);
    out = swap(out, `                hit.stack.moveManyToStack(handStack, hit.card);
            }
`, `                hit.stack.moveManyToStack(handStack, hit.card);
            }
            else
            {
                sndInvalid.play(hit.card.pos);
                sayWhy(!hit.card.faceUp ? 'A face-down card turns over once the cards on it are moved.'
                    : hit.stack.type === StackType.Cascade ? NOT_A_RUN
                    : 'Only the top card can be taken from there.');
            }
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
    out = swap(out, `// longer be recycled. Draw a red ✕ over the empty stock slot.`, `// longer be recycled. Draw a danger ✕ over the empty stock slot.`);
    out = swap(out, `const x = new Color(1, 0.3, 0.3, 0.7);`, `const x = RodaTheme.color('danger', .85);`);
    out = swap(out, `const HOVER_TINT = new Color(0.55, 0.8, 1.0, 0.4);
    const DROP_TINT  = new Color(0.3, 1.0, 0.4, 0.4);`, `const HOVER_TINT = RodaTheme.color('accent', .32);
    const DROP_TINT  = RodaTheme.color('good', .42);`);
    out = swap(out, `//   blue  = "this would lift if you click" (hover, hand empty)`, `//   accent = "this would lift if you click" (hover, hand empty)`);
    out = swap(out, `    setMenuTheme({accent:'#22aa88', font:'Georgia, serif'});
`, '');
    out = swap(out, `        titleFx: {fill:'hardshadow', color:'#2a8', shadow:'#fff'},
`, '');
    return swap(out, `icon:     '🎉',`, `icon:     '◆',`);
}
