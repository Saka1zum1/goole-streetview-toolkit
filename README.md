# Google Street View Toolkit

Tampermonkey userscript for Google Street View: capture time, panorama download, coverage tools, Map Making App import, and related map helpers.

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
