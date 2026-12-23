---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-markdown-editor`: the incremental preview matches blocks by their content, so inserting one no longer rebuilds those after it, and `war-previewrender` and `previewStats` carry `changedBlocks` with their source lines. `split-ratio` and `preview-position` now change what you see.

The tabbed layout follows the tab pattern (arrow keys, one tab stop, a tab panel), and `war-modechange` and `war-layoutchange` say why they happened in `reason`. The split ratio stays between 0.1 and 0.9 (it was 0.05 to 0.95).

Render lifecycle: `previewMaxWaitMs` caps how long a debounced preview waits, a debounce of 0 renders once a frame, and `war-previewschedule`, `war-previewstart` and `war-previewerror` join `war-previewrender`. A failed render keeps the last preview. `isRendering()` is new.

`getPreviewHtml()` exports the preview as a sanitised fragment or a whole page, with options for styles, the source map and embedded pictures.

The first picture already has the split ratio, the preview position and the room for the divider, so the panes no longer move when the preview loads.
