# SCAT-A11-F06 — Lazy loading of features

Area: #2298. Scope: optional browser export and print utilities (M).

The basic scatter view imports only synchronous CSV/JSON/SVG serialization.
PNG rasterization, downloads, file naming and printing live behind `import()`.
Zoom and point editing retain their existing synchronous APIs.

## API reference

- `lazy: boolean` (default `true`): defer browser export utilities until use.
  Setting it to `false` preloads them, including after connection.
- `loadFeature('export'): Promise<ChartExportFeature>`: explicitly preload;
  concurrent requests share one import and successful loads are cached.
- `loadedFeatures`: names successfully loaded by this chart instance.
- `toPNG()`, `download()` and `print()`: load the utilities on first use.
- `war-feature-error`: reports a failed import. Async callers receive the
  rejection; the plot remains usable and a later request retries.

## Acceptance and evidence

The SCAT-A11-F06 tests cover deferred loading, real import, caching, concurrent
requests, a slow-load placeholder with `role="status"` (implicitly polite),
offline rejection, synchronous loader errors, retry and eager mode.
The live example `apps/docs/src/examples/scatter-chart/SCAT-A11-F06.ts` uses the
shared lazy switch, export action, loaded-feature list and PNG byte-size readout.

Dependency: shared chart loader and bar-chart serialization. The serializer's
existing export paths remain compatible. Bundlers must preserve dynamic imports
to produce separate chunks; importing other charts eagerly may include the same
utilities. The PNG byte count is output size, not a bundle-size benchmark.
