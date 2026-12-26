# Google Street View Toolkit

Tampermonkey userscript for Google Street View: capture time, panorama download, coverage tools, Map Making App import, and related map helpers.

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

## Docs

- [Architecture](docs/architecture.md)
- [Google Street View internals](docs/google-street-view-internals.md)
- [Kakao Street View compare](docs/kakao-street-view-compare.md)
