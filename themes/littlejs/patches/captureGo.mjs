// Capture Go: the same board and stones as Go, Jost HUD.
import { goLook } from './go.mjs';

export default function (html, { swap, between }) {
    let out = goLook(html, { swap, between });

    out = swap(out, 'drawTextScreen(`Black captures: ${blackCaptures}`, vec2(20, 30), 28, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`Black captures: ${blackCaptures}`, vec2(20, 30), 28, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, 'drawTextScreen(`White captures: ${whiteCaptures}`, vec2(20, 66), 28, WHITE, 4, BLACK, \'left\');',
        'RodaTheme.hud(`White captures: ${whiteCaptures}`, vec2(20, 66), 28, RodaTheme.color(\'text\'), \'left\');');
    out = swap(out, `drawTextScreen('CAPTURE GO', vec2(cx, cy - 60), 64, hsl(0.1, 0.9, 0.55), 6, BLACK);`,
        `RodaTheme.banner('CAPTURE GO', vec2(cx, cy - 60), 64, RodaTheme.color('accent'));`);
    out = swap(out, `resultColor = winner === PLAYER_HUMAN ? rgb(0, 1, 0.3) : rgb(1, 0.3, 0.3);`,
        `resultColor = RodaTheme.color(winner === PLAYER_HUMAN ? 'good' : 'danger');`);
    out = between(out, `            resultColor = winner === STONE_BLACK ? rgb(0.8, 0.8, 0.8) : rgb(1, 1, 1);
        }
        else`, `        drawTextScreen(resultText,`, `            resultColor = RodaTheme.color('text');
        }
        else
        {
            resultText  = winner === STONE_BLACK ? 'Black Wins!' : 'White Wins!';
            resultColor = RodaTheme.color('text');
        }
`);
    out = swap(out, `drawTextScreen(resultText, vec2(cx, cy), 52, resultColor, 5, BLACK);`,
        `RodaTheme.banner(resultText, vec2(cx, cy), 52, resultColor);`);
    out = swap(out, `drawTextScreen('Press R to restart or ESC to pause',
            vec2(cx, cy + 60), 24, WHITE, 3, BLACK);`,
        `RodaTheme.banner('Press R to restart or ESC to pause',
            vec2(cx, cy + 60), 24);`);
    out = swap(out, `drawTextScreen('R: Restart | ESC: Pause',
            vec2(sw / 2, sh - 28), 20, rgb(0.6, 0.6, 0.6), 2, BLACK);`,
        `RodaTheme.hud('R: Restart | ESC: Pause',
            vec2(sw / 2, sh - 16), 20, RodaTheme.color('muted'));`);
    return out;
}
