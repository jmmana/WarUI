# Component development progress

| Issue | Status | Model | Blockers |
| --- | --- | --- | --- |
| #2530 · COLL-A01 | 11 features implemented | GPT-6.2 Sol | F08 uses open for both a Boolean property and a method |
| #2590 · EMPT-A01 | Implemented and validated | GPT-6.2 Sol | — |
| #1676 · GAUG-A09-F04 | Already implemented on develop; retained upstream implementation and example; 11 gauge tests, eslint and component typecheck pass | GPT-6 | Browser visual verification unavailable: Chromium launch denied by sandbox; GAUG-A08-F09 intentionally excluded |
| #2617 · GRIDS-A08-F07 | M: static grid columns and list semantics; real SSR fixtures in English and Spanish with hydration demo | GPT-6 | 36 component/SSR tests pass; browser hydration verification blocked by sandbox |
| #2617 · GRIDS-A08-F10 | M: isolated mounts with reusable prefixes, shadow containers, disposal and live controls | GPT-6 | 12 grid tests pass |
| #2617 · GRIDS-A08-F11 | S: lazy import demo, measured base/mount/test-driver bundles and CDN recipe | GPT-6 | Generation, component typecheck, component lint, 12 grid tests, lazy demo test and real bundle measurements pass; docs excluded by repository ESLint config |
| #1762 · APPB-A06-F06 | L: Lit SSR renderer, semantic header, initial scroll synchronization; 10 component tests and lint/typecheck pass | GPT-6 | Browser CLS and Deno/Workers not measured; hydration integration follows in APPB-A10-F09 |
| #1766 · APPB-A10-F03 | M: imperative methods and stable external store; React hook isolation, cleanup and focus tested (13 tests) | GPT-6 | Consumer must mount with the element ref; live demo uses the framework-neutral API |
| #1766 · APPB-A10-F05 | M: route metadata replacement, Angular signals, DestroyRef cleanup and stale-route guard; 13 component/adapter tests pass | GPT-6 | Router integration is structural via connectRoute; updates render on Lit's next microtask |
| #2298 · SCAT-A11-F06 | Implemented; tsc, ESLint, 536 component/docs tests and wrapper generation passed | GPT-6 (Codex) | None; README unchanged as requested |

<!-- size-table:start -->
## Bundle size per entry

Measured 2026-12-15 with `node scripts/size.mjs --write` (120 entries).
Method: each built entry in `packages/components/dist/components/<name>/` (`war-<name>.js`, `full.js`) is bundled alone with esbuild (React, Vue and Angular external), then gzipped at level 9. Budgets live in `packages/components/size-budget.json` and are informational until phase 2 of #3800.

A host can measure an entry itself:

```sh
npx esbuild node_modules/@warlockcode/warui/dist/components/button/war-button.js --bundle --minify --format=esm --platform=browser --external:react --external:react-dom --external:vue '--external:@angular/*' | gzip -9 | wc -c
```

| Entry | gzip KB | Budget KB | Status |
| --- | ---: | ---: | --- |
| grid/war-grid | 180.4 | 207.5 | ok |
| tree-grid/war-tree-grid | 152.3 | 175.2 | ok |
| chat/war-chat | 144.3 | 211.6 | ok |
| pivot-grid/war-pivot-grid | 132.2 | 152.1 | ok |
| bar-chart/war-bar-chart | 118.5 | 136.3 | ok |
| text-area/war-text-area | 116.7 | 178.5 | ok |
| date-time-picker/war-date-time-picker | 101.4 | 164.3 | ok |
| slider/war-slider | 90.2 | 160.2 | ok |
| combo-box/war-combo-box | 86.9 | 99.7 | ok |
| diagram/war-diagram | 80.1 | 92.0 | ok |
| virtual-scroller/war-virtual-scroller | 78.7 | 151.9 | ok |
| code-view/war-code-view | 77.7 | 89.5 | ok |
| breadcrumb/war-breadcrumb | 70.9 | 128.1 | ok |
| avatar/war-avatar | 68.7 | 125.7 | ok |
| data-list/war-data-list | 62.9 | 72.3 | ok |
| app-bar/war-app-bar | 62.0 | 118.5 | ok |
| multi-select/war-multi-select | 61.9 | 71.5 | ok |
| carousel/war-carousel | 60.3 | 114.6 | ok |
| transfer-list/war-transfer-list | 56.2 | 64.7 | ok |
| button-group/war-button-group | 53.5 | 108.1 | ok |
| tooltip/war-tooltip | 52.4 | 106.9 | ok |
| month-year-picker/war-month-year-picker | 51.7 | 120.6 | ok |
| menu-bar/war-menu-bar | 51.3 | 106.6 | ok |
| select/war-select | 50.0 | 57.5 | ok |
| dropdown-button/war-dropdown-button | 47.8 | 102.5 | ok |
| autocomplete/war-autocomplete | 47.3 | 54.4 | ok |
| copy-button/war-copy-button | 46.8 | 100.8 | ok |
| split-button/war-split-button | 45.9 | 100.3 | ok |
| card/war-card | 45.1 | 98.8 | ok |
| context-menu/war-context-menu | 43.8 | 98.0 | ok |
| button/war-button | 43.0 | 49.5 | ok |
| dropdown/war-dropdown | 41.2 | 94.9 | ok |
| accordion/war-accordion | 40.7 | 46.9 | ok |
| data-view/war-data-view | 40.6 | 46.7 | ok |
| spinner/war-spinner | 39.1 | 45.1 | ok |
| candlestick-chart/war-candlestick-chart | 38.6 | 44.4 | ok |
| rich-text-editor/war-rich-text-editor | 37.8 | 43.5 | ok |
| markdown-editor/war-markdown-editor | 37.5 | 43.2 | ok |
| heatmap/war-heatmap | 37.2 | 42.8 | ok |
| speed-dial/war-speed-dial | 36.7 | 89.9 | ok |
| org-chart/war-org-chart | 35.1 | 40.4 | ok |
| masked-input/war-masked-input | 35.1 | 87.6 | ok |
| fab/war-fab | 34.4 | 87.3 | ok |
| search-box/war-search-box | 33.6 | 85.7 | ok |
| range-slider/war-range-slider | 33.3 | 95.6 | ok |
| scatter-chart/war-scatter-chart | 32.6 | 37.5 | ok |
| alert-dialog/war-alert-dialog | 32.5 | 37.5 | ok |
| audio-player/war-audio-player | 31.8 | 97.7 | ok |
| badge/war-badge | 31.8 | 83.4 | ok |
| back-to-top/war-back-to-top | 31.2 | 83.3 | ok |
| popover/war-popover | 31.2 | 83.4 | ok |
| lightbox/war-lightbox | 30.8 | 92.7 | ok |
| document-viewer/war-document-viewer | 30.4 | 35.0 | ok |
| list-box/war-list-box | 30.2 | 92.0 | ok |
| word-cloud/war-word-cloud | 30.1 | 34.7 | ok |
| sankey-diagram/war-sankey-diagram | 29.5 | 34.0 | ok |
| sunburst/war-sunburst | 28.9 | 33.3 | ok |
| treemap/war-treemap | 28.7 | 33.1 | ok |
| dashboard-layout/war-dashboard-layout | 28.6 | 94.0 | ok |
| radar-chart/war-radar-chart | 28.6 | 33.0 | ok |
| collapse/war-collapse | 28.5 | 79.9 | ok |
| file-uploader/war-file-uploader | 28.1 | 79.1 | ok |
| chip/war-chip | 28.1 | 79.8 | ok |
| line-chart/war-line-chart | 27.6 | 79.2 | ok |
| tabs/war-tabs | 27.6 | 77.9 | ok |
| currency-input/war-currency-input | 27.1 | 31.3 | ok |
| stepper/war-stepper | 27.1 | 92.1 | ok |
| image-comparer/war-image-comparer | 26.8 | 91.2 | ok |
| masonry/war-masonry | 26.4 | 91.4 | ok |
| alert/war-alert | 26.3 | 77.6 | ok |
| pie-chart/war-pie-chart | 26.2 | 30.2 | ok |
| timeline/war-timeline | 26.2 | 30.2 | ok |
| tour/war-tour | 25.7 | 90.3 | ok |
| image-viewer/war-image-viewer | 25.5 | 89.5 | ok |
| funnel-chart/war-funnel-chart | 25.3 | 29.2 | ok |
| divider/war-divider | 25.3 | 76.2 | ok |
| sparkline/war-sparkline | 24.9 | 28.6 | ok |
| signature-pad/war-signature-pad | 24.5 | 87.5 | ok |
| in-place-editor/war-in-place-editor | 24.5 | 89.3 | ok |
| modal/war-modal | 24.3 | 27.9 | ok |
| mega-menu/war-mega-menu | 24.1 | 88.5 | ok |
| text-box/war-text-box | 24.0 | 74.8 | ok |
| sidebar/war-sidebar | 23.9 | 74.6 | ok |
| icon-button/war-icon-button | 23.9 | 75.0 | ok |
| switch/war-switch | 23.9 | 74.9 | ok |
| splitter/war-splitter | 23.8 | 88.2 | ok |
| dock-manager/war-dock-manager | 23.8 | 88.5 | ok |
| window/war-window | 23.7 | 74.3 | ok |
| bottom-sheet/war-bottom-sheet | 23.4 | 74.4 | ok |
| gauge/war-gauge | 23.2 | 26.8 | ok |
| backdrop/war-backdrop | 22.9 | 73.7 | ok |
| empty-state/war-empty-state | 22.9 | 26.4 | ok |
| cascading-select/war-cascading-select | 22.9 | 26.3 | ok |
| pagination/war-pagination | 22.1 | 72.7 | ok |
| numeric-text-box/war-numeric-text-box | 21.7 | 25.0 | ok |
| input-group/war-input-group | 21.5 | 71.9 | ok |
| checkbox-group/war-checkbox-group | 21.4 | 71.7 | ok |
| drawer/war-drawer | 20.8 | 71.5 | ok |
| grid-system/war-grid-system | 20.8 | 85.0 | ok |
| scroll-area/war-scroll-area | 20.8 | 23.9 | ok |
| pin-input/war-pin-input | 20.7 | 71.1 | ok |
| radio-group/war-radio-group | 19.8 | 22.8 | ok |
| data-pager/war-data-pager | 19.6 | 69.7 | ok |
| resizable-box/war-resizable-box | 19.3 | 83.2 | ok |
| password-input/war-password-input | 18.9 | 68.5 | ok |
| toast/war-toast | 18.9 | 21.7 | ok |
| countdown/war-countdown | 18.7 | 69.1 | ok |
| stack/war-stack | 18.4 | 21.3 | ok |
| progress-bar/war-progress-bar | 17.9 | 67.9 | ok |
| result-page/war-result-page | 17.1 | 19.7 | ok |
| rating/war-rating | 16.7 | 66.9 | ok |
| skeleton/war-skeleton | 16.3 | 18.9 | ok |
| checkbox/war-checkbox | 15.6 | 65.4 | ok |
| anchor/war-anchor | 15.4 | 17.8 | ok |
| toggle-button/war-toggle-button | 15.0 | 65.0 | ok |
| color-picker/war-color-picker | 14.3 | 16.5 | ok |
| tri-state-checkbox/war-tri-state-checkbox | 12.9 | 62.4 | ok |
| kanban/war-kanban | 9.9 | 11.5 | ok |
| grid-group-panel/war-grid-group-panel | 9.1 | 10.5 | ok |
| lit (floor) | 6.0 | 7.0 | ok |
<!-- size-table:end -->

<!-- embed-weight:start -->
## Weight of the embedded chat set

Written by `node tools/bundle-budget/embed-weight.mjs --write` from the built packages. KB (1024 bytes), minified, gzip -9, Lit included.
The combined set imports `button`, `text-area`, `modal`, `code-view`, `grid`, `line-chart`, `bar-chart`, `pie-chart`, `markdown-editor` in one entry, so shared code counts once.
First load is the entry plus its static imports; on demand is every other chunk the build emits, downloaded only when a feature is used.

| Import | esbuild first load | esbuild on demand | Vite first load | Vite on demand |
| --- | ---: | ---: | ---: | ---: |
| button | 14.0 | 43.2 | 14.3 | 43.8 |
| text-area | 114.2 | 3.7 | 107.9 | 6.7 |
| modal | 21.0 | 10.1 | 21.3 | 9.8 |
| code-view | 75.4 | 6.2 | 73.9 | 6.2 |
| grid | 152.7 | 35.3 | 108.3 | 63.9 |
| line-chart | 28.1 | 17.3 | 27.7 | 16.5 |
| bar-chart | 101.6 | 38.7 | 99.1 | 37.3 |
| pie-chart | 26.2 | 18.6 | 26.5 | 17.4 |
| markdown-editor | 39.7 | 2.0 | 39.7 | 1.9 |
| chat | 91.1 | 62.5 | 90.4 | 62.5 |
| stepper | 29.8 | 0.4 | 29.5 | 0.4 |
| divider | 27.6 | 0.6 | 27.4 | 0.7 |
| combined set (9) | 512.2 | 121.9 | 453.4 | 156.8 |
<!-- embed-weight:end -->
