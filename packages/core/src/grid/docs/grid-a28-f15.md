# Reproducibility manifest and result export (GRID-A28-F15)

`exportBenchResult(runResult, seeds)` returns a JSON document with a versioned
schema: the manifest (scenario, iterations, seeds, harness and grid versions),
its `manifestHash` (64-bit FNV-1a over sorted keys), the environment, every raw
sample and a summary. `importBenchResult(text)` validates it, naming the first
wrong field, and recomputes the summary. Other schema versions are rejected.
`rerunFromManifest(runner, manifest)` runs the same configuration. Nothing is
uploaded. The hash detects edits; it does not authenticate the author.
