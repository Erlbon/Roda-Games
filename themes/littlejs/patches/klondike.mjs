// Klondike: woven baize felt table, clean toolbar clearance margin so right-side buttons never overlap cards,
// and Roda palette highlights. The 1920s Art Deco deck comes from cards.mjs.
// A refused move says why, in the words cards.mjs gives every card game, and a lost game is announced.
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
    out = swap(out, `function snapshot()`, `let lostWatch = null;

function positionKey()
{
    return cardStacks.map(s => s.cards.map(c => (c.faceUp ? '' : '-') + (c.suit * 13 + c.value))).join('|') +
        '|' + recyclesUsed + '|' + stockDrawCount + '|' + limitPasses;
}

// Lost when no run of moves, draws and recycles can send another card home, turn one over or use one
// from the stock or waste. Nothing past a face-down card is looked at.
function startLostSearch()
{
    // Cards the player has not seen yet would be given away by a verdict.
    if (!stockStack.isEmpty() && !recyclesUsed) return null;

    const codes = s => s.cards.map(c => c.suit * 13 + c.value);
    const of = type => cardStacks.filter(s => s.type === type);
    const columns = of(StackType.Cascade);
    const first = {
        stock: codes(stockStack), waste: codes(wasteStack), passes: recyclesUsed,
        home: of(StackType.Foundation).map(codes), tab: columns.map(codes),
        down: columns.map(s => s.cards.filter(c => !c.faceUp).length),
    };
    const sum = a => a.reduce((n, x) => n + x, 0);
    const measure = st => [sum(st.home.map(p => p.length)), -sum(st.down), -st.stock.length - st.waste.length];
    const start = measure(first);
    const keyOf = st => [st.stock, st.waste, limitPasses ? st.passes : 0, ...st.home, ...st.tab].join('|');
    const copy = st => ({
        stock: st.stock.slice(), waste: st.waste.slice(), passes: st.passes, down: st.down.slice(),
        home: st.home.map(p => p.slice()), tab: st.tab.map(p => p.slice()),
    });
    const seen = new Set([keyOf(first)]);
    const open = [first];
    let progress = false;

    function add(st)
    {
        st.tab.forEach((col, i) => { if (st.down[i] && col.length === st.down[i]) --st.down[i]; });
        if (measure(st).some((v, i) => v > start[i])) progress = true;
        const key = keyOf(st);
        if (seen.has(key)) return;
        seen.add(key);
        open.push(st);
    }
    const fitsColumn = (col, card) => col.length
        ? !columnProblem(cardOf(col[col.length - 1]), cardOf(card))
        : card % 13 === RANK_KING;
    const fitsHome = (pile, card) => !foundationProblem(pile.length ? cardOf(pile[pile.length - 1]) : null, cardOf(card), 1);
    const cardOf = code => ({ value: code % 13, suit: (code / 13) | 0 });

    function expand(st)
    {
        // Moves the last count cards of from(state) onto to(state).
        const move = (from, to, count) =>
        {
            const next = copy(st);
            to(next).push(...from(next).splice(-count));
            add(next);
        };
        const place = (from, pile, home) =>
        {
            const card = pile[pile.length - 1];
            if (home) st.home.forEach((p, f) => { if (fitsHome(p, card)) move(from, n => n.home[f], 1); });
            st.tab.forEach((col, t) => { if (fitsColumn(col, card)) move(from, n => n.tab[t], 1); });
        };

        if (st.stock.length)
        {
            const next = copy(st);
            next.waste.push(...next.stock.splice(-stockDrawCount).reverse());
            add(next);
        }
        else if (st.waste.length && st.passes < maxRecycles())
        {
            const next = copy(st);
            next.stock = next.waste.reverse();
            next.waste = [];
            ++next.passes;
            add(next);
        }
        if (st.waste.length) place(n => n.waste, st.waste, true);
        st.home.forEach((pile, f) => { if (pile.length) place(n => n.home[f], pile, false); });
        st.tab.forEach((col, i) =>
        {
            for (let at = col.length - 1; at >= st.down[i]; --at)
            {
                const card = col[at], count = col.length - at;
                if (at < col.length - 1 && columnProblem(cardOf(card), cardOf(col[at + 1]))) break;
                if (count === 1)
                    st.home.forEach((p, f) => { if (fitsHome(p, card)) move(n => n.tab[i], n => n.home[f], 1); });
                st.tab.forEach((other, t) =>
                {
                    if (t !== i && fitsColumn(other, card)) move(n => n.tab[i], n => n.tab[t], count);
                });
            }
        });
    }

    let next = 0;
    return () =>
    {
        for (let n = 0; n < 300 && next < open.length && !progress; ++n) expand(open[next++]);
        if (progress) return false;
        if (seen.size > 200000) return null;
        return next < open.length ? undefined : true;
    };
}

function snapshot()`);
    out = swap(out, `    history = new CardHistory({ serialize: snapshot, deserialize: loadState });
`, `    history = new CardHistory({ serialize: snapshot, deserialize: loadState });
    lostWatch = new LostWatch({ position: positionKey, start: startLostSearch, history, newGame: () => newGame() });
`);
    out = swap(out, `    history.reset();`, `    if (lostWatch) lostWatch.reset();
    history.reset();`);
    out = swap(out, `    updateCardTweens(cardStacks);
`, `    updateCardTweens(cardStacks);
    if (!isDemoMode() && isPlaying() && !won && handStack.isEmpty() && !isMenuVisible()) lostWatch.update();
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
