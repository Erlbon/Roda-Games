# Roda-Games

These are the web games for the Games room of [Roda](https://github.com/Erlbon/Roda), a desktop for Windows. Other people made the games. This repository gives them new graphics that match Roda, and packs them so that Roda can add and remove them.

## Get the games

In Roda, open the Games room, select **Web Games**, and then **Add the games**. Roda downloads them once, and then they work without the internet.

| Package | Games | Licence |
| --- | --- | --- |
| `Roda-Games-LittleJS.zip` | 38 games from [LittleJS Arcade](https://github.com/KilledByAPixel/LittleJSArcade) by Frank Force | MIT; its emoji font is Twemoji, CC BY 4.0 |
| `Roda-Games-Puzzles.zip` | 40 puzzles: [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/) | MIT |

| Net | Untangle | Map |
| :---: | :---: | :---: |
| <img src="docs/screenshots/net.jpg" width="250" alt="Net: pipes to turn until every end is connected"> | <img src="docs/screenshots/untangle.jpg" width="250" alt="Untangle: points to move until no lines cross"> | <img src="docs/screenshots/map.jpg" width="250" alt="Map: regions to colour"> |
| **Brickout** | **Chess** | **Klondike Solitaire** |
| <img src="docs/screenshots/brickout.jpg" width="250" alt="Brickout: a paddle and ball against a wall of bricks"> | <img src="docs/screenshots/chess.jpg" width="250" alt="Chess: the opening position"> | <img src="docs/screenshots/klondike.jpg" width="250" alt="Klondike Solitaire: a fresh deal"> |

## For developers

### What is in a package

- `games.json`: the name, page and kind of every game
- `cards/`: a picture of each game
- `index.html`, the licence and `CREDITS.txt`

The pages work only through `http` or `https`, for example with a WebView2 virtual host name. They don't work as `file://` pages.

### What is in this repository

- `themes/`: the Roda looks, and the graphics changes for each game
- `scripts/`: get, build and pack the games
- `sources.json`: the exact commit of each original project

The LittleJS package leaves out some games:

- games that their author marks as under construction;
- the pages in `leaveOut` in `sources.json`. Three of them copy a famous game closely, and one is not finished.

### Build

```
node scripts/build-littlejs.mjs
node scripts/build-puzzles.mjs      # needs Emscripten, CMake, Perl and Halibut
python tests/test_pages.py out/littlejs out/puzzles      # needs playwright and pillow
node scripts/cards.mjs out/littlejs out/puzzles          # needs Chrome
```

### Release

GitHub Actions opens every page in Chromium without the internet, and then makes both zips and `SHA256SUMS.txt`. They are in the artifact named `release`.

To make a release, write the new version number in the first line of `RELEASE-NOTES.md`, and what is new below it. When this is merged to `main`, GitHub Actions publishes both zips under a `vX.Y.Z` tag. Roda reads the version from the tag.

## Questions and problems

[Open an issue](https://github.com/Erlbon/Roda-Games/issues). For a problem in the game itself, name the game.

## Licence

The scripts here are Apache 2.0 (see `LICENSE`). Each game keeps its own licence, inside its zip.
