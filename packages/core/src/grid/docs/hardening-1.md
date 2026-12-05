# WarGrid hardening, part 1 (A29 F09, F11, F12, F15, F18, F21)

Every module is standalone and uses only browser and platform APIs. None of them uses `eval`, `Function` or telemetry.

## Image columns (F09)
`renderGridImage(cell, src, { imagePolicy, alt, decorative, hasConsent })`. A blocked source never creates an `img`, so no request is made. SVG data URIs are always rejected; `allowDataUris` admits `png`, `jpeg`, `gif`, `webp` and `avif` only. `referrerpolicy` defaults to `no-referrer` and images are lazy. Redirects from an allowed host to another host happen on the server and cannot be seen by the browser policy: restrict them there. Provide `alt`, or set `decorative`.

## Clipboard (F11)
Copy applies the export formula guard (`clipboard.formulaGuard`, default `'prefix'`) to the plain and HTML flavors. Typed numbers, booleans and dates are not guarded. `createClipboardPaste` reads plain text by default and ignores the HTML flavor; `pasteFormat: 'html-sanitized'` reads table cells through the grid sanitizer. Limits (`maxPasteCells`, `maxPasteBytes`), bounds, read-only cells and type errors reject the whole paste with no partial write, reported through `onPasteRejected` with per-cell reasons. When the browser denies clipboard reads the result code is `permission-denied`; use the paste shortcut instead. Announce `result.message` in an `aria-live` region.

## Regex filtering (F12)
`createGridPatternFilter({ mode })`: `contains` (default) matches literal text. `regex` first runs `inspectRegexPattern`, which rejects long patterns, nested quantifiers, quantified alternation, backreferences, more than four open-ended repeats and large repeat counts. The check is conservative and cannot prove an accepted pattern is fast, so rows are tested in chunks that yield to the main thread and the run stops when a chunk exceeds `timeBudgetMs`. A single regex execution cannot be interrupted: the budget bounds the time between yields. In server-side filtering the pattern is forwarded unchanged, so validate it again on the server.

## Import guards (F15)
`sanitizeGridImport(input, { maxRows, maxBytes, maxDepth, dangerousKeys })` and `sanitizeGridTransaction`. `__proto__`, `constructor` and `prototype` (including NFKC look-alikes and keys hidden by invisible characters) reject the whole import or are renamed with a prefix. Copies use own data properties, the walk is iterative so deep input cannot overflow the stack, and reasons are stable codes. Grid internals index rows with `Map`.

## Errors (F18)
`createErrorOverlay({ errorOptions: { maxMessageLength, debugMode }, errorOverlayFormatter, onDataError })`. Messages are plain text rendered with `textContent`, stripped of control characters and truncated with an ellipsis. Stacks appear only in `debugMode`, in a collapsed region with `aria-expanded`. Validator messages go through `formatValidatorMessage`.

## Supply chain (F21)
`node scripts/supply-chain.mjs --out <dir> [--require-audit] [--exceptions file]` writes `sbom.cdx.json` (CycloneDX 1.5), `sbom.spdx.json` (SPDX 2.3), `licenses.json`, `audit-report.json` and `SHA256SUMS` from the installed dependency tree and `pnpm audit`. It exits 1 on a runtime license outside the allowlist (SPDX expressions are evaluated) or an unexcepted high or critical advisory; exceptions need `id`, `reason` and an unexpired `expires`. If the audit cannot run the report says so, and `--require-audit` (used for releases) turns that into a failure. The release workflow runs it, uploads the files and publishes npm packages with `--provenance`. Verify checksums with `shasum -a 256 -c SHA256SUMS`.
