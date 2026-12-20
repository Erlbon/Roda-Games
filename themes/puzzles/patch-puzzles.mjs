// Patches the freshly fetched upstream Simon Tatham's Puzzles tree in work/puzzles
// before Emscripten / Perl build runs. Never modifies puzzle rules, controls, or logic.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function patchPuzzlesSource(sourceDir) {
  // 1. Patch emcclib.js to route colour registration & bounded draw calls through RodaPuzzleTheme.
  const libPath = resolve(sourceDir, 'emcclib.js');
  let lib = readFileSync(libPath, 'utf8').replace(/\r\n/g, '\n');

  const setColOld = `    js_set_colour: function(colour_number, colour_string) {
        colours[colour_number] = UTF8ToString(colour_string);
        if (colour_number == 0)
            document.documentElement.style.setProperty("--puzzle-background",
                                                       colours[colour_number]);
    },`;
  const setColNew = `    js_set_colour: function(colour_number, colour_string) {
        var raw = UTF8ToString(colour_string);
        colours[colour_number] = (window.RodaPuzzleTheme && window.RodaPuzzleTheme.onSetColour)
            ? window.RodaPuzzleTheme.onSetColour(colours, colour_number, raw)
            : raw;
        if (colour_number == 0)
            document.documentElement.style.setProperty("--puzzle-background",
                                                       colours[colour_number]);
    },`;
  if (!lib.includes(setColOld)) throw new Error('emcclib.js js_set_colour marker not found');
  lib = lib.replace(setColOld, setColNew);

  const drawRectOld = `    js_canvas_draw_rect: function(dr, x, y, w, h, colour) {
        ctx.fillStyle = colours[colour];
        ctx.fillRect(x, y, w, h);
    },`;
  const drawRectNew = `    js_canvas_draw_rect: function(dr, x, y, w, h, colour) {
        if (window.RodaPuzzleTheme && window.RodaPuzzleTheme.drawRect &&
            window.RodaPuzzleTheme.drawRect(ctx, x, y, w, h, colour, colours))
            return;
        ctx.fillStyle = colours[colour];
        ctx.fillRect(x, y, w, h);
    },`;
  if (!lib.includes(drawRectOld)) throw new Error('emcclib.js js_canvas_draw_rect marker not found');
  lib = lib.replace(drawRectOld, drawRectNew);

  const drawLineOld = `    js_canvas_draw_line: function(x1, y1, x2, y2, width, colour) {
        colour = colours[colour];`;
  const drawLineNew = `    js_canvas_draw_line: function(x1, y1, x2, y2, width, colour) {
        if (window.RodaPuzzleTheme && window.RodaPuzzleTheme.drawLine &&
            window.RodaPuzzleTheme.drawLine(ctx, x1, y1, x2, y2, width, colour, colours))
            return;
        colour = colours[colour];`;
  if (!lib.includes(drawLineOld)) throw new Error('emcclib.js js_canvas_draw_line marker not found');
  lib = lib.replace(drawLineOld, drawLineNew);

  writeFileSync(libPath, lib);

  // 2. Patch emccpre.js to expose a clean live-redraw hook for switching themes without losing state.
  const prePath = resolve(sourceDir, 'emccpre.js');
  let pre = readFileSync(prePath, 'utf8').replace(/\r\n/g, '\n');
  const resizeAnchor = `var resize_puzzle = Module.cwrap('resize_puzzle',`;
  if (!pre.includes(resizeAnchor)) throw new Error('emccpre.js resize_puzzle marker not found');
  pre = pre.replace(
    `var restore_puzzle_size = Module.cwrap('restore_puzzle_size',`,
    `window._rodaRedrawPuzzle = function() {
            if (!onscreen_canvas) return;
            var dpr = window.devicePixelRatio || 1;
            resize_puzzle(Math.round(onscreen_canvas.width / dpr), Math.round(onscreen_canvas.height / dpr));
        };
        var restore_puzzle_size = Module.cwrap('restore_puzzle_size',`
  );
  writeFileSync(prePath, pre);

  // 3. Patch html/jspage.pl to load roda-theme.css + roda-theme.js on every generated puzzle page.
  const plPath = resolve(sourceDir, 'html', 'jspage.pl');
  let pl = readFileSync(plPath, 'utf8').replace(/\r\n/g, '\n');
  const headAnchor = `<script defer type="text/javascript" src="\${jspath}\${filename}.js"></script>`;
  if (!pl.includes(headAnchor)) throw new Error('jspage.pl script marker not found');
  pl = pl.replace(
    headAnchor,
    `<link rel="stylesheet" href="\${jspath}roda-theme.css" />
<script type="text/javascript" src="\${jspath}roda-theme.js"></script>
${headAnchor}`
  );
  writeFileSync(plPath, pl);
}
