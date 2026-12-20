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

  const drawPolyOld = `    js_canvas_draw_poly: function(dr, pointptr, npoints, fill, outline) {
        ctx.beginPath();`;
  const drawPolyNew = `    js_canvas_draw_poly: function(dr, pointptr, npoints, fill, outline) {
        if (window.RodaPuzzleTheme && window.RodaPuzzleTheme.drawPoly) {
            var pts = new Array(npoints * 2);
            for (var pi = 0; pi < npoints; pi++) {
                pts[pi * 2] = getValue(pointptr + 8 * pi, 'i32');
                pts[pi * 2 + 1] = getValue(pointptr + 8 * pi + 4, 'i32');
            }
            if (window.RodaPuzzleTheme.drawPoly(ctx, pts, npoints, fill, outline, colours))
                return;
        }
        ctx.beginPath();`;
  if (!lib.includes(drawPolyOld)) throw new Error('emcclib.js js_canvas_draw_poly marker not found');
  lib = lib.replace(drawPolyOld, drawPolyNew);

  const drawCircleOld = `    js_canvas_draw_circle: function(dr, x, y, r, fill, outline) {
        ctx.beginPath();`;
  const drawCircleNew = `    js_canvas_draw_circle: function(dr, x, y, r, fill, outline) {
        if (window.RodaPuzzleTheme && window.RodaPuzzleTheme.drawCircle &&
            window.RodaPuzzleTheme.drawCircle(ctx, x, y, r, fill, outline, colours))
            return;
        ctx.beginPath();`;
  if (!lib.includes(drawCircleOld)) throw new Error('emcclib.js js_canvas_draw_circle marker not found');
  lib = lib.replace(drawCircleOld, drawCircleNew);

  writeFileSync(libPath, lib);

  // 2. Patch emccpre.js to expose live redraw + modern viewport auto-scaling on init.
  const prePath = resolve(sourceDir, 'emccpre.js');
  let pre = readFileSync(prePath, 'utf8').replace(/\r\n/g, '\n');
  const restoreAnchor = `var restore_puzzle_size = Module.cwrap('restore_puzzle_size',`;
  if (!pre.includes(restoreAnchor)) throw new Error('emccpre.js restore_puzzle_size marker not found');
  pre = pre.replace(
    restoreAnchor,
    `window._rodaRedrawPuzzle = function() {
            if (!onscreen_canvas) return;
            var dpr = window.devicePixelRatio || 1;
            resize_puzzle(Math.round(onscreen_canvas.width / dpr), Math.round(onscreen_canvas.height / dpr));
        };
        window._rodaResizePuzzle = function(w, h) {
            if (!onscreen_canvas) return;
            resize_puzzle(Math.round(w), Math.round(h));
        };
        ${restoreAnchor}`
  );
  const postInitAnchor = `function post_init() {`;
  if (!pre.includes(postInitAnchor)) throw new Error('emccpre.js post_init marker not found');
  pre = pre.replace(
    postInitAnchor,
    `${postInitAnchor}
    if (window.RodaPuzzleTheme && window.RodaPuzzleTheme.onPostInit) {
        window.RodaPuzzleTheme.onPostInit(onscreen_canvas);
    }`
  );
  writeFileSync(prePath, pre);

  // 3. Patch html/jspage.pl to load roda-theme.css + roda-theme.js and use Roda's CreditLine.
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

  const subHeadingOld = `<h2 align=center>from Simon Tatham's Portable Puzzle Collection</h2>`;
  const subHeadingNew = `<p class="roda-credit">Based on <a href="https://www.chiark.greenend.org.uk/~sgtatham/puzzles/" target="_blank" rel="noopener">Portable Puzzle Collection</a> by Simon Tatham</p>`;
  if (!pl.includes(subHeadingOld)) throw new Error('jspage.pl subheading marker not found');
  pl = pl.replace(subHeadingOld, subHeadingNew);

  writeFileSync(plPath, pl);
}
