# Bundle size and tree-shaking report (GRID-A28-F13)

`bundleReport(input)` turns real build results into a report. Build each import
recipe in CI with a pinned bundler, then pass the sizes, the bundler name and
version, and the build output text. The report records the bundler version, the
included and excluded modules of each recipe, and states runtime dependencies
(`dependencyStatement` prints "zero runtime dependencies" or lists them).

- `importRecipes`: standard recipes from `core only` to `all features`.
- Sizes are minified, gzip and brotli bytes. CSS is a separate `SizeSet`.
- `moduleSizes(report, recipeId, compression)` gives the sorted breakdown.
- `nearestRecipe(report, moduleIds)` handles a combination that was not built
  and reports what is missing or extra.
- `compareReports(current, previous, recipeId, compression)` gives deltas in
  bytes and percent per recipe and module.
- `sideEffectsFlag(pkg)` reads a `sideEffects` field of `package.json`.
- `validateBundleReport(json)` checks a stored report against the schema.

## Tree-shake verification

Every module embeds a unique marker string (for example
`__WARGRID_MODULE_SORTING__`). `treeShakeVerification(modules, includedIds,
output)` searches the output for markers of excluded modules. `bundleReport`
throws `TreeShakeError` when one appears. A module with a documented
`sideEffects` note is listed as an exception and not searched.

## Reproduce locally

Build each recipe entry with the pinned bundler, minify, then measure gzip and
brotli of the output files. Feed the numbers and the output text to
`bundleReport`. The docs example uses an illustrative fixture, not a
measurement of the published package.

Treemap views need a table alternative, and feature checkboxes belong in a
labelled fieldset.
