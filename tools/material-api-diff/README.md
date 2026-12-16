# material-api-diff

Compares the public API of a WarUI component with its Material Web 2.5.0 reference.

    node tools/material-api-diff/api-diff.mjs <component> [--json] [--material-dir <path>]

- Default Material folder is `node_modules/@material/web`; it must contain `custom-elements.json`. Otherwise pass `--material-dir`.
- `material-map.json` holds the component -> Material tag map (27 components) and a small alias table (`aliases`). Without a reference the tool says so and exits 0.
- Output: in both (native), only in WarUI (EXTRA, lazy-load candidates), only in Material (missing), plus a count line. Names match case-insensitively, ignoring dashes and the `war-` event prefix, plus the aliases.

Limits: WarUI API is read from `war-<component>.ts` only (class members, `static properties`, `defineFeatures` props and events, emit/CustomEvent/`@fires`/quoted `war-*` strings, JSDoc and template slots and parts); methods or props that only live in feature files are not seen. Counts are per name, not per behaviour. Material slots and parts are only those in its manifest (often none).
