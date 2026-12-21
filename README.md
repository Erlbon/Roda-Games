# Roda-Games

Web games for the Games room of [Roda](https://github.com/Erlbon/Roda), packaged so the Spokes page can add and remove them. The games are other people's work, given new graphics here: this repository holds the Roda looks and per-game graphics patches (`themes/`) and the scripts that fetch, build, test and zip the games.

| Package | Games | Licence |
| --- | --- | --- |
| `Roda-Games-LittleJS.zip` | [LittleJS Arcade](https://github.com/KilledByAPixel/LittleJSArcade) by Frank Force | MIT; its emoji font is Twemoji, CC BY 4.0 |
| `Roda-Games-Puzzles.zip` | [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/) | MIT |

| Net | Untangle | Map |
| :---: | :---: | :---: |
| <img src="docs/screenshots/net.jpg" width="250" alt="Net: pipes to turn until every end is connected"> | <img src="docs/screenshots/untangle.jpg" width="250" alt="Untangle: points to move until no lines cross"> | <img src="docs/screenshots/map.jpg" width="250" alt="Map: regions to colour"> |
| **Brickout** | **Chess** | **Klondike Solitaire** |
| <img src="docs/screenshots/brickout.jpg" width="250" alt="Brickout: a paddle and ball against a wall of bricks"> | <img src="docs/screenshots/chess.jpg" width="250" alt="Chess: the opening position"> | <img src="docs/screenshots/klondike.jpg" width="250" alt="Klondike Solitaire: a fresh deal"> |

Each zip has a `games.json` (name, page and kind of every game), an `index.html`, its licence and a `CREDITS.txt`.

The pages need to be served over `http(s)`, for example through a WebView2 virtual host name. Opened as `file://` pages they do not work.

## Build

`sources.json` pins the upstream commit of each package; `leaveOut` lists LittleJS pages to drop. CI builds both zips and `SHA256SUMS.txt` as the `release` artifact, after opening every page in Chromium with the outside network blocked.

```
node scripts/build-littlejs.mjs
node scripts/build-puzzles.mjs      # needs Emscripten, CMake, Perl and Halibut
python tests/test_pages.py out/littlejs out/puzzles      # needs playwright and pillow
```

## Licence

The scripts here are Apache 2.0 (see `LICENSE`). Each game keeps its own licence, inside its zip.
