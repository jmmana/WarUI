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
| chat/war-chat | 183.9 | 211.6 | ok |
| grid/war-grid | 180.4 | 207.5 | ok |
| text-area/war-text-area | 155.2 | 178.5 | ok |
| tree-grid/war-tree-grid | 152.3 | 175.2 | ok |
| date-time-picker/war-date-time-picker | 142.8 | 164.3 | ok |
| slider/war-slider | 139.3 | 160.2 | ok |
| pivot-grid/war-pivot-grid | 132.2 | 152.1 | ok |
| virtual-scroller/war-virtual-scroller | 132.0 | 151.9 | ok |
| bar-chart/war-bar-chart | 118.5 | 136.3 | ok |
| breadcrumb/war-breadcrumb | 111.3 | 128.1 | ok |
| avatar/war-avatar | 109.3 | 125.7 | ok |
| month-year-picker/war-month-year-picker | 104.8 | 120.6 | ok |
| app-bar/war-app-bar | 103.0 | 118.5 | ok |
| carousel/war-carousel | 99.6 | 114.6 | ok |
| button-group/war-button-group | 94.0 | 108.1 | ok |
| tooltip/war-tooltip | 92.9 | 106.9 | ok |
| menu-bar/war-menu-bar | 92.6 | 106.6 | ok |
| dropdown-button/war-dropdown-button | 89.1 | 102.5 | ok |
| copy-button/war-copy-button | 87.6 | 100.8 | ok |
| split-button/war-split-button | 87.2 | 100.3 | ok |
| combo-box/war-combo-box | 86.7 | 99.7 | ok |
| card/war-card | 85.9 | 98.8 | ok |
| context-menu/war-context-menu | 85.1 | 98.0 | ok |
| audio-player/war-audio-player | 84.9 | 97.7 | ok |
| range-slider/war-range-slider | 83.1 | 95.6 | ok |
| dropdown/war-dropdown | 82.5 | 94.9 | ok |
| dashboard-layout/war-dashboard-layout | 81.7 | 94.0 | ok |
| lightbox/war-lightbox | 80.6 | 92.7 | ok |
| stepper/war-stepper | 80.0 | 92.1 | ok |
| diagram/war-diagram | 80.0 | 92.0 | ok |
| list-box/war-list-box | 79.9 | 92.0 | ok |
| masonry/war-masonry | 79.4 | 91.4 | ok |
| image-comparer/war-image-comparer | 79.2 | 91.2 | ok |
| tour/war-tour | 78.5 | 90.3 | ok |
| speed-dial/war-speed-dial | 78.1 | 89.9 | ok |
| image-viewer/war-image-viewer | 77.8 | 89.5 | ok |
| code-view/war-code-view | 77.7 | 89.5 | ok |
| in-place-editor/war-in-place-editor | 77.6 | 89.3 | ok |
| mega-menu/war-mega-menu | 77.0 | 88.5 | ok |
| dock-manager/war-dock-manager | 76.9 | 88.5 | ok |
| splitter/war-splitter | 76.7 | 88.2 | ok |
| masked-input/war-masked-input | 76.2 | 87.6 | ok |
| signature-pad/war-signature-pad | 76.1 | 87.5 | ok |
| fab/war-fab | 75.9 | 87.3 | ok |
| search-box/war-search-box | 74.5 | 85.7 | ok |
| grid-system/war-grid-system | 73.9 | 85.0 | ok |
| badge/war-badge | 72.5 | 83.4 | ok |
| popover/war-popover | 72.5 | 83.4 | ok |
| back-to-top/war-back-to-top | 72.4 | 83.3 | ok |
| resizable-box/war-resizable-box | 72.3 | 83.2 | ok |
| collapse/war-collapse | 69.4 | 79.9 | ok |
| chip/war-chip | 69.3 | 79.8 | ok |
| line-chart/war-line-chart | 68.8 | 79.2 | ok |
| file-uploader/war-file-uploader | 68.8 | 79.1 | ok |
| tabs/war-tabs | 67.7 | 77.9 | ok |
| alert/war-alert | 67.4 | 77.6 | ok |
| divider/war-divider | 66.3 | 76.2 | ok |
| icon-button/war-icon-button | 65.1 | 75.0 | ok |
| switch/war-switch | 65.1 | 74.9 | ok |
| text-box/war-text-box | 65.0 | 74.8 | ok |
| sidebar/war-sidebar | 64.8 | 74.6 | ok |
| bottom-sheet/war-bottom-sheet | 64.6 | 74.4 | ok |
| window/war-window | 64.6 | 74.3 | ok |
| backdrop/war-backdrop | 64.0 | 73.7 | ok |
| pagination/war-pagination | 63.1 | 72.7 | ok |
| data-list/war-data-list | 62.9 | 72.3 | ok |
| input-group/war-input-group | 62.5 | 71.9 | ok |
| checkbox-group/war-checkbox-group | 62.3 | 71.7 | ok |
| drawer/war-drawer | 62.1 | 71.5 | ok |
| multi-select/war-multi-select | 62.1 | 71.5 | ok |
| pin-input/war-pin-input | 61.8 | 71.1 | ok |
| data-pager/war-data-pager | 60.6 | 69.7 | ok |
| countdown/war-countdown | 60.0 | 69.1 | ok |
| password-input/war-password-input | 59.6 | 68.5 | ok |
| progress-bar/war-progress-bar | 59.0 | 67.9 | ok |
| rating/war-rating | 58.1 | 66.9 | ok |
| checkbox/war-checkbox | 56.8 | 65.4 | ok |
| toggle-button/war-toggle-button | 56.5 | 65.0 | ok |
| transfer-list/war-transfer-list | 56.2 | 64.7 | ok |
| tri-state-checkbox/war-tri-state-checkbox | 54.2 | 62.4 | ok |
| select/war-select | 50.0 | 57.5 | ok |
| autocomplete/war-autocomplete | 47.3 | 54.4 | ok |
| button/war-button | 43.0 | 49.5 | ok |
| accordion/war-accordion | 40.7 | 46.9 | ok |
| data-view/war-data-view | 40.6 | 46.7 | ok |
| spinner/war-spinner | 39.1 | 45.1 | ok |
| candlestick-chart/war-candlestick-chart | 38.6 | 44.4 | ok |
| rich-text-editor/war-rich-text-editor | 37.8 | 43.5 | ok |
| markdown-editor/war-markdown-editor | 37.5 | 43.2 | ok |
| heatmap/war-heatmap | 37.2 | 42.8 | ok |
| org-chart/war-org-chart | 35.1 | 40.4 | ok |
| scatter-chart/war-scatter-chart | 32.6 | 37.5 | ok |
| alert-dialog/war-alert-dialog | 32.5 | 37.5 | ok |
| document-viewer/war-document-viewer | 30.4 | 35.0 | ok |
| word-cloud/war-word-cloud | 30.1 | 34.7 | ok |
| sankey-diagram/war-sankey-diagram | 29.5 | 34.0 | ok |
| sunburst/war-sunburst | 28.9 | 33.3 | ok |
| treemap/war-treemap | 28.7 | 33.1 | ok |
| radar-chart/war-radar-chart | 28.6 | 33.0 | ok |
| currency-input/war-currency-input | 27.1 | 31.3 | ok |
| pie-chart/war-pie-chart | 26.2 | 30.2 | ok |
| timeline/war-timeline | 26.2 | 30.2 | ok |
| funnel-chart/war-funnel-chart | 25.3 | 29.2 | ok |
| sparkline/war-sparkline | 24.9 | 28.6 | ok |
| modal/war-modal | 24.3 | 27.9 | ok |
| gauge/war-gauge | 23.2 | 26.8 | ok |
| empty-state/war-empty-state | 22.9 | 26.4 | ok |
| cascading-select/war-cascading-select | 22.9 | 26.3 | ok |
| numeric-text-box/war-numeric-text-box | 21.7 | 25.0 | ok |
| scroll-area/war-scroll-area | 20.8 | 23.9 | ok |
| radio-group/war-radio-group | 19.8 | 22.8 | ok |
| toast/war-toast | 18.9 | 21.7 | ok |
| stack/war-stack | 18.4 | 21.3 | ok |
| result-page/war-result-page | 17.1 | 19.7 | ok |
| skeleton/war-skeleton | 16.3 | 18.9 | ok |
| anchor/war-anchor | 15.4 | 17.8 | ok |
| color-picker/war-color-picker | 14.3 | 16.5 | ok |
| kanban/war-kanban | 9.9 | 11.5 | ok |
| grid-group-panel/war-grid-group-panel | 9.1 | 10.5 | ok |
| lit (floor) | 6.0 | 7.0 | ok |
<!-- size-table:end -->
