# Functional Specifications — sfcc-a11y

## Purpose

`sfcc-a11y` is a zero-configuration CLI for running WCAG accessibility checks on Salesforce Commerce Cloud (SFCC) projects. It wraps `eslint-plugin-sfcc-a11y` with a ready-to-use command so teams without an existing ESLint setup can run a11y linting without any configuration.

## Target Audience

- SFCC developers on legacy or SiteGenesis projects with no ESLint setup
- CI/CD pipelines that need a single command to enforce accessibility standards
- Teams who want `npx sfcc-a11y ./cartridges` and nothing more

## Installation

```sh
npm install --save-dev sfcc-a11y
# or run without installing:
npx sfcc-a11y ./cartridges
```

## Usage

```
sfcc-a11y [options] <paths...>
```

`<paths...>` can be any combination of:
- Directory paths — recursively scanned for `**/*.isml` and `**/libraries/**/*.xml`
- Glob patterns — passed directly to ESLint
- Individual file paths

### Options

| Option | Default | Description |
|--------|---------|-------------|
| `--format <name>` | `text` | Output format: `text`, `json`, or `github` |
| `--exit-zero` | off | Always exit with code 0 (useful for informational CI runs) |

## Output Formats

### `text` (default)

Human-readable output, grouped by file.

```
cartridges/app_storefront/templates/default/product/productTile.isml
  line 4, col 5   warning  img missing alt  sfcc-a11y/img-alt
  line 12, col 3  warning  anchor has no discernible text  sfcc-a11y/link-name

✖ 2 problems (0 errors, 2 warnings)
```

### `json`

Machine-readable array of ESLint `LintResult` objects, one per file. Suitable for downstream tooling or dashboard ingestion.

```json
[
  {
    "filePath": "/path/to/productTile.isml",
    "messages": [
      {
        "ruleId": "sfcc-a11y/img-alt",
        "severity": 1,
        "message": "img missing alt",
        "line": 4,
        "column": 5
      }
    ],
    "errorCount": 0,
    "warningCount": 1
  }
]
```

### `github`

GitHub Actions workflow command format. Each finding is emitted as a `::warning` annotation that appears inline in pull request diffs.

```
::warning file=cartridges/app_storefront/templates/default/product/productTile.isml,line=4,col=5,title=sfcc-a11y/img-alt::img missing alt
```

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | No findings, or `--exit-zero` flag set |
| `1` | One or more accessibility warnings found |
| `2` | Fatal error (e.g. invalid arguments, ESLint crash) |

## File Discovery

When a directory path is given, the CLI expands it to two globs:
- `<dir>/**/*.isml` — all ISML templates
- `<dir>/**/libraries/**/*.xml` — all XML content asset files

Globs that match no files are silently skipped (no error).

## Supported Formats

| Format | How it is linted |
|--------|-----------------|
| `**/*.isml` | ISML sanitizer strips template syntax, then `@html-eslint/parser` runs all 15 a11y rules |
| `**/libraries/**/*.xml` | XML processor extracts HTML from `<custom-attribute attribute-id="body">` elements (CDATA and entity-encoded), then runs all 15 a11y rules on each extracted block |

## Known Limitations

Inherits all limitations from `eslint-plugin-sfcc-a11y`:

1. **Cross-file label/input association** — `label` rule only works within a single file.
2. **Dynamic expressions** — `${expr}` in attributes is treated as non-empty; runtime values are not checked.
3. **Template composition** — accessibility relationships spanning multiple included files are not verified.
