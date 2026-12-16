# weight-map

Shows what costs the most in a component's first load (entry plus static imports, production, minified ESM, gzip -9, same build as `tools/bundle-budget/measure.mjs`).

    node tools/weight-map/weight-map.mjs <component> [--json] [--top N]

- Per file: bytes in the output (bundler rendered size), share, estimated gzip bytes, and kind (`own`, `shared` = base/functions/controllers, `lit`, `core/themes`, `other`).
- Per class member or top-level function/variable of the component's own files: an ESTIMATE. Each member is minified with esbuild and deflated alone, then scaled so the members of a file add up to the file's gzip share.
- The report prints the total from this tool and from `measure.mjs`; they must match.

Limits: member sizes ignore cross-member compression and tree-shaking (a removed member still shows); only the component's own files are split into members; file shares are by raw bytes scaled to the gzip total, so they are approximate.
