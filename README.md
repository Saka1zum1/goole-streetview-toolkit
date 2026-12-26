# Google Street View Toolkit

A Tampermonkey / Violentmonkey script that adds everyday tools on **Google Street View**: sharper panorama info, downloads, map-making import, browsing history, and a rich settings panel.

**Install:** [Greasy Fork](https://greasyfork.org/en/scripts/497741-google-streetview-toolkit-panorama-downloader)

**Try the settings UI in your browser (no Maps login):** [GitHub Pages preview](https://saka1zum1.github.io/goole-streetview-toolkit/)

## What it does

- **Panorama info** — See when a scene was captured; copy a short link or one metadata field you pick (address, coordinates, pano ID, and more).
- **Download** — Save the current panorama at several quality levels.
- **Map Making App** — Send the current spot to [Map Making App](https://github.com/Saka1zum1/mma) (needs an API key in settings).
- **History** — Automatically remembers places you’ve opened; bookmark favorites, search, and batch copy, download, or upload.
- **Coverage & map extras** — Tune how Street View coverage looks, filter lines, unlock wider minimap zoom, and measure distances on the minimap.
- **Compare & reports** — Overlap or split views across dates; build update-report text for the community.
- **Comfort options** — Pegman skins, road labels and POI toggles, screenshot helpers, customizable keyboard shortcuts, and **Core** switches to turn off heavier features if you want a lighter session.

Open **Settings** (default tab: **Core**) from the in-page toolkit button. Search by section name to jump to a whole category, or search by label to find one option.

## Build from source

```bash
npm run build
```

Produces `dist/google-streetview-toolkit.user.js`. Use `npm run watch` while editing `src/`.