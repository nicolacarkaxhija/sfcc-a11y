# Technical Specifications — sfcc-a11y

## Architecture Overview

```
sfcc-a11y
├── bin/
│   └── sfcc-a11y.js      CLI entry point — argument parsing, format dispatch, exit code
├── index.js              Public API re-export (lint function)
├── lib/
│   ├── linter.js         ESLint wrapper — config, processor wiring, file discovery
│   ├── wcag-map.js       Rule ID → WCAG SC mapping for enriched output
│   └── format/
│       ├── text.js       Human-readable formatter
│       ├── json.js       Machine-readable JSON formatter
│       └── github.js     GitHub Actions workflow command formatter
└── tests/
    ├── linter.test.js
    ├── format/
    └── fixtures/         Real ISML and XML files used in integration tests
```

## CLI Entry Point (`bin/sfcc-a11y.js`)

Parses arguments with `parseArgs` from Node.js `util` module (no third-party CLI framework). Supported flags:

```
--format text|json|github   (default: text)
--exit-zero                  (boolean flag)
```

Remaining positional arguments are passed to `lint()` as `rawPatterns`.

Flow:
1. Parse args
2. Call `lint(rawPatterns)` → `LintResult[]`
3. Count total warnings + errors across results
4. Call the selected formatter → string
5. Write to `process.stdout`
6. Exit with code `0` if `--exit-zero` or no findings; `1` if findings; `2` on error

Excluded from coverage with `/* c8 ignore file */` — tested via subprocess in integration tests.

## Linter Wrapper (`lib/linter.js`)

### `expandPaths(paths)`

Converts directory paths to glob pairs. Passes through everything else.

```js
function expandPaths(paths) {
  return paths.flatMap((p) => {
    try {
      if (fs.statSync(p).isDirectory()) {
        const base = p.replace(/\\/g, '/').replace(/\/$/, '');
        return [`${base}/**/*.isml`, `${base}/**/libraries/**/*.xml`];
      }
    } catch {
      // Not a real path — treat as glob
    }
    return [p];
  });
}
```

### `lint(rawPatterns)`

Creates a single `ESLint` instance with `overrideConfigFile: true` (ignores any project `eslint.config.js`) and an `overrideConfig` array:

| Config entry | Purpose |
|---|---|
| `...plugin.configs['flat/recommended']` | All 15 sfcc-a11y rules + ISML parser + XML processor |
| `{ files: ['**/*.isml'], processor: ismlProcessor }` | Wire the ISML sanitizer processor |
| `{ files: ['**/*.html'], parser: htmlParser, rules }` | Lint virtual HTML blocks from both processors |

The virtual `*.html` entry is needed because ESLint v9 resolves virtual block configs independently — without it, blocks would be parsed with the default `espree` JS parser and rules would never fire.

### ISML Processor (`ismlProcessor`)

Inline processor object (not imported — defined in `linter.js`):

```js
const ismlProcessor = {
  meta: { name: 'sfcc-a11y/isml-sanitizer', version: '0.1.0' },
  preprocess(text, filename) {
    return [{ text: sanitize(text), filename: filename + '/__sanitized.html' }];
  },
  postprocess(messages) {
    return messages[0];   // preprocess returns exactly 1 block
  },
  supportsAutofix: false,
};
```

`sanitize` is imported from `eslint-plugin-sfcc-a11y/lib/preprocessors/isml-sanitizer`.

### ESLint Configuration Notes

- `warnIgnored: false` — suppresses "file ignored" noise during directory traversal
- `errorOnUnmatchedPattern: false` — no error when a glob matches no files (e.g. a cartridge with no XML assets)
- Rules from `flat/recommended` are read via `plugin.configs['flat/recommended'][0].rules` to avoid duplicating the rule list

## Formatters (`lib/format/`)

All formatters receive `LintResult[]` and return a `string`.

### `text.js`

Groups findings by file. For each file with messages:
```
<filePath>
  line <L>, col <C>   <severity>  <message>  <ruleId>
```

Summary line at the end: `✖ N problems (E errors, W warnings)`.

Returns empty string (no output) when there are zero findings across all files.

### `json.js`

`JSON.stringify(results, null, 2)` — the full `LintResult[]` array. No transformation.

### `github.js`

Maps each message to a GitHub Actions workflow command:
```
::<severity> file=<filePath>,line=<line>,col=<column>,title=<ruleId>::<message>
```

Where `severity` is `error` for severity 2, `warning` for severity 1.

## WCAG Map (`lib/wcag-map.js`)

Maps each rule ID to its WCAG Success Criterion and level. Used by formatters that need to enrich output with WCAG metadata (e.g. a future `sarif` formatter).

```js
export default {
  'sfcc-a11y/img-alt':                    { sc: '1.1.1', level: 'A' },
  'sfcc-a11y/label':                      { sc: '1.3.1', level: 'A' },
  'sfcc-a11y/html-has-lang':              { sc: '3.1.1', level: 'A' },
  // ...
};
```

## Test Infrastructure

### Unit tests

Each formatter and `linter.js` is tested with Vitest. Linter tests use fixture files under `tests/fixtures/`:
- `valid.isml` — no a11y issues
- `invalid.isml` — known violations for each rule
- `library.xml` — content asset XML with both CDATA and entity-encoded body attributes

### Integration tests (CLI subprocess)

`bin/sfcc-a11y.js` is tested by spawning child processes:

```js
import { execFileSync } from 'child_process';

const result = execFileSync('node', ['bin/sfcc-a11y.js', '--format', 'json', fixture], {
  encoding: 'utf-8',
});
```

Exit code is captured via `try/catch` on `execFileSync` (throws on non-zero exit).

### Coverage exclusions

- `bin/sfcc-a11y.js` — `/* c8 ignore file */` (subprocess only)
- `linter.js` `ismlProcessor` object — `/* c8 ignore start/stop */` (v8 phantom entries for object literal methods)
- `linter.js` `expandPaths` phantom branch — `/* c8 ignore next */` on JSDoc line

## Dependency on `eslint-plugin-sfcc-a11y`

The CLI depends on the plugin as a regular (non-dev) dependency. It imports:
- The plugin object (rules + flat config) from the package root
- The `sanitize` function from `eslint-plugin-sfcc-a11y/lib/preprocessors/isml-sanitizer`

This deep import is intentional and stable — the `lib/` directory is included in the plugin's `files` array.
