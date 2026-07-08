# CSV to JSON (Chrome Extension)

Paste CSV into the popup, get formatted JSON out. No servers, no libraries, no clipboard-to-VSCode dance.

## Project structure

```
src/            the actual extension (this is what you "Load unpacked")
  manifest.json
  popup.html
  popup.js      DOM wiring — button clicks, clipboard, downloads
  csv.js        pure logic — parseCSV, autoTypeValue, rowsToJSON (no DOM, testable)
tests/
  csv.test.js   unit tests for csv.js
package.json
```

## Install the extension in Chrome

1. Go to `chrome://extensions`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `src/` folder

After editing any file in `src/`, hit the refresh icon on the extension's card in `chrome://extensions` to pick up changes.

## Run tests

```
npm install
npm test
```

Uses [Vitest](https://vitest.dev/). Tests only cover `csv.js` — the pure functions — since `popup.js` is just DOM glue and not worth mocking.


## Package for distribution

```
npm run zip
```

Produces `csv-to-json-extension.zip` at the project root, zipped from inside `src/` so the manifest sits at the zip root (required for loading/publishing).

## Known limitations / future work

- `autoTypeValue` converts strings like `"007"` to `7` — fine for most data, bad for zip codes or IDs with leading zeros. Turn off "Auto-detect numbers/booleans" in the popup to avoid this, or patch `autoTypeValue` to skip numeric coercion when the string has a leading zero.
- No handling for CSVs with inconsistent column counts per row — mismatched rows will just have `undefined` for missing fields.
- No large-file handling — this is built for copy-paste amounts of data, not megabyte CSVs.
