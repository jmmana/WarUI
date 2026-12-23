---
'@warlockcode/warui': minor
---

`war-markdown-editor`: the incremental preview matches blocks by their content, so inserting one no longer rebuilds those after it, and `war-previewrender` and `previewStats` carry `changedBlocks` with their source lines. `split-ratio` and `preview-position` now change what you see.
