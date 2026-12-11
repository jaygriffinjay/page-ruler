# page-ruler

A Chrome and Brave extension for checking alignment on any page: a red line across the page and one down it, following the cursor, with the cursor's position read out beside it. Pin lines where you want them and compare: each pinned line keeps its position, and the cursor's readout shows how far it is from the last one.

![Page Ruler on a landing page: a dashed line pinned along the tops of three cards, and the cursor on the middle card's top edge reading Δy +2, so that card sits 2px low](docs/screenshot.png)

## Use

| Key                         | What it does                                                           |
| --------------------------- | ---------------------------------------------------------------------- |
| <kbd>Alt</kbd>+<kbd>R</kbd> | Turn the ruler on or off (change it at `brave://extensions/shortcuts`) |
| <kbd>D</kbd>                | Cycle the lines: both, across only, down only                          |
| <kbd>H</kbd>                | Pin a line across the page at the cursor                               |
| <kbd>V</kbd>                | Pin a line down the page at the cursor                                 |
| <kbd>Z</kbd>                | Remove the last pinned line                                            |
| <kbd>C</kbd>                | Remove every pinned line                                               |
| <kbd>Esc</kbd>              | Turn the ruler off                                                     |

Forgot them? Hover the keyboard icon in the bottom-left corner while the ruler is on. It stays in the corner of what you can see, at the same size, even pinch-zoomed in.

The letter keys only work while the ruler is on, and never while you're typing in a field. Positions are in CSS pixels from the top left of the page, so a pinned line stays with the content as you scroll.

## Install

```sh
bun install
bun run build:extension
```

Then in `brave://extensions` (or `chrome://extensions`), turn on Developer mode, choose **Load unpacked** and pick the `dist-extension` folder. After changing the code, build again and press the extension's reload button there. `bun run watch:extension` rebuilds on every save.

It works on ordinary pages; browsers don't let extensions run on their own pages (`brave://…`), the Web Store or the PDF viewer. Inside an iframe the lines stop at the frame's edges.

## Develop

`bun dev` runs a playground page with the ruler on it, reloading as you edit (<kbd>Alt</kbd>+<kbd>R</kbd> works there too). The ruler is `src/ruler/`; the extension's own files are `src/extension/` (the script it injects) and `extension/` (manifest and background worker, copied as they are).

The icon's source is `extension/icons/icon.svg`; the PNGs beside it (16, 32, 48 and 128px, as the manifest lists them) are rendered from it, so after changing it render them again.

Conventions are in [CLAUDE.md](CLAUDE.md).
