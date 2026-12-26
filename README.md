# Google Street View Toolkit

Tampermonkey userscript for Google Street View: capture time, panorama download, coverage tools, Map Making App import, browse history, and related map helpers.

Install: [Greasy Fork](https://greasyfork.org/en/scripts/497741-google-streetview-toolkit-panorama-downloader) (updates from `@version` in the built userscript).

## Preview

GitHub Pages preview of the settings panel, History list, and Pegman animation:

- [https://saka1zum1.github.io/goole-streetview-toolkit/](https://saka1zum1.github.io/goole-streetview-toolkit/)

The preview page is [`index.html`](index.html). It loads [`dist/google-streetview-toolkit.user.js`](dist/google-streetview-toolkit.user.js) with Tampermonkey stubs, so the panel can be opened without Google Maps.

## Build

Source lives in `src/`. The installable userscript is generated from those modules:

```bash
npm run build
```

Output:

- `dist/google-streetview-toolkit.user.js`

`npm run watch` rebuilds when `src/` changes.

The build reads `@version` from `src/userscript-header.js`, writes the same value to `package.json`, and runs `node --check` on the output.

## Changelog

### 3.0.3.1

- History group selection UI; popup backdrops without blur; icon alignment fixes; Greasy Fork descriptions link to the GitHub Pages preview (no banner image).

### 3.0.3

**Features**

- Settings **History** page: Seen and Bookmark lists with thumbnails, search, batch bookmark/remove, and compact storage limits.
- **General** settings: choose a single panorama metadata field for the **M** shortcut (replaces multi-field checkboxes).
- GitHub Pages preview of the settings panel ([link above](#preview)).
- Pegman drop animation re-enters from the top of the viewport while keeping the settings header layout stable.

**Fixes**

- History deduplication by panorama ID and coordinates (5 decimal places); improved thumbnail loading with default heading/pitch when POV is missing.
- History toolbar/tabs layout (no sticky overlap); Chrome-style History nav icon.
- Migration from legacy `COPY_META_FIELDS` to `COPY_META_FIELD`.

### 3.0.2

Earlier History pane, General settings layout, and related improvements (see git history).

## Docs

- [Architecture](docs/architecture.md)
- [Google Street View internals](docs/google-street-view-internals.md)
- [Kakao Street View compare](docs/kakao-street-view-compare.md)
