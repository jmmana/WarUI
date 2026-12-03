# WarGrid vs. the market

Feature-by-feature comparison of WarGrid with 20 data grids, free and commercial. Goal: WarGrid covers everything they offer, for free, and the gaps become backlog in epic #11. Started from issue #1880, which now points here.

- **[matrix.csv](matrix.csv)**: 777 WarGrid features × 20 products.
- **[evidence.csv](evidence.csv)**: the official source behind every filled cell.
- **[gaps.md](gaps.md)**: what others have and WarGrid does not specify yet.

## Products compared

| # | Product | Licensing (to confirm in the audit) | Official docs | Audit |
| --- | --- | --- | --- | --- |
| 1 | AG Grid | Community (MIT) + Enterprise (commercial) | [docs](https://www.ag-grid.com/javascript-data-grid/) | Preliminary |
| 2 | Handsontable | Commercial; free for non-commercial and evaluation use | [docs](https://handsontable.com/docs/) | Preliminary |
| 3 | Syncfusion EJ2 Grid | Commercial; free Community License with eligibility limits | [docs](https://ej2.syncfusion.com/documentation/grid/getting-started) | Partial |
| 4 | Telerik KendoReact / Kendo UI Grid | Commercial; some features marked Premium | [docs](https://www.telerik.com/kendo-react-ui/components/grid) | Partial |
| 5 | DevExpress DevExtreme DataGrid | Commercial subscription for commercial apps | [docs](https://js.devexpress.com/Documentation/Guide/UI_Components/DataGrid/Overview/) | Partial |
| 6 | MUI X Data Grid | Community (MIT) + Pro and Premium (commercial) | [docs](https://mui.com/x/react-data-grid/) | Partial |
| 7 | TanStack Table (v9) | MIT, headless | [docs](https://tanstack.com/table/latest) | Partial |
| 8 | Tabulator | MIT | [docs](https://tabulator.info/docs) | Partial |
| 9 | Bryntum Grid | Community (MIT), Core and Enterprise tiers | [docs](https://bryntum.com/products/grid/docs/) | Partial |
| 10 | Glide Data Grid | MIT, canvas renderer | [docs](https://docs.grid.glideapps.com/) | Partial |
| 11 | MESCIUS Wijmo FlexGrid | Commercial | [docs](https://developer.mescius.com/wijmo/docs/Topics/Grid/Overview) | Partial |
| 12 | Angular UI-Grid | MIT, AngularJS (parity baseline, #40) | [docs](https://ui-grid.info/docs/) | Baseline |
| 13 | Perspective | Apache-2.0 | [docs](https://perspective-dev.github.io/) | Partial |
| 14 | Infragistics Ignite UI Grid | Commercial grids | [docs](https://www.infragistics.com/products/ignite-ui-angular/angular/components/grid/grid) | Pending |
| 15 | RevoGrid | MIT core + Pro (commercial) | [docs](https://rv-grid.com/) | Pending |
| 16 | Vaadin Grid | Apache-2.0 + Grid Pro (commercial) | [docs](https://vaadin.com/docs/latest/components/grid) | Pending |
| 17 | DHTMLX Grid | GPL Standard + PRO (commercial) | [docs](https://docs.dhtmlx.com/grid/) | Pending |
| 18 | SlickGrid / Slickgrid-Universal | MIT | [repo](https://github.com/6pac/SlickGrid) | Pending |
| 19 | react-data-grid (Comcast, formerly Adazzle) | MIT | [repo](https://github.com/Comcast/react-data-grid) | Pending |
| 20 | Radzen Blazor DataGrid | MIT | [docs](https://blazor.radzen.com/datagrid) | Pending |

## Coverage summary

Filled once the per-product audits are merged. For each product: features rated `yes` / `partial` / `no`, the share available for free, and how many capabilities it has that WarGrid lacks.

| Product | ✓ free | ✓ paid/cond. | Partial | ✗ | Not reviewed | Gaps for WarGrid |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| *pending audit* | | | | | 777 | |

## Findings carried over from #1880 (preliminary, 2026-12-01)

| Product | Finding and evidence | Check in WarGrid |
| --- | --- | --- |
| AG Grid | Enterprise exports native Excel files and can create Excel tables inside them. [Excel export](https://www.ag-grid.com/javascript-data-grid/excel-export/) · [Excel tables](https://www.ag-grid.com/javascript-data-grid/excel-export-tables/) | The catalog covers CSV and typed, styled XLSX (#200). Native Excel tables are not specified: candidate gap. |
| Handsontable | The license guide separates commercial from non-commercial and evaluation use. [License](https://handsontable.com/docs/11.1/software-license/) | Compare the spreadsheet experience operation by operation with #191 and #192: ranges, clipboard, fill, undo, formulas. |
| Syncfusion EJ2 Grid | Adaptive UI with vertical row rendering and adaptive dialogs. [Docs](https://ej2.syncfusion.com/javascript/documentation/grid/adaptive) · [Demo](https://ej2.syncfusion.com/demos/grid/adaptive/) · [Community License](https://www.syncfusion.com/products/communitylicense) | Card layout for narrow screens is specified as GRID-A25-F19 (experimental). Adaptive filter/sort/edit dialogs are not: candidate gap. |
| KendoReact Grid | [Virtual scrolling](https://www.telerik.com/kendo-react-ui/components/grid/scroll-modes/virtual) and [Excel export](https://www.telerik.com/kendo-react-ui/components/grid/export/excel-export) are marked Premium. | WarGrid specifies row and column virtualization for free. Compare remote loading, grouping and variable height in React. |
| DevExtreme DataGrid | [Excel/PDF export](https://js.devexpress.com/React/Documentation/25_1/ApiReference/UI_Components/dxdatagrid/Configuration/) and [remote group paging](https://js.devexpress.com/JQuery/Documentation/26_2/ApiReference/UI_Components/dxdatagrid/Configuration/remoteOperations/). [Licensing](https://js.devexpress.com/Licensing/) | Compare group paging on expand/collapse, remote aggregates and export of grouped data. |
| MUI X Data Grid | [Community / Pro / Premium](https://mui.com/x/react-data-grid/): Pro adds tree data and pinned columns; Premium adds row grouping with aggregation and Excel export. | All three are free in WarGrid. Compare tree data, pinning, multi-level grouping, totals and export separately. |
| TanStack Table | [Virtualization](https://tanstack.com/table/v8/docs/guide/virtualization) through TanStack Virtual, with row, column and infinite-loading examples. | Compare integration effort with WarGrid's built-in virtualizer in the same scenarios. |
| Tabulator | [Virtual DOM](https://www.tabulator.info/docs/6.x/virtual-dom/) and [progressive loading](https://www.tabulator.info/docs/6.x/data/) in 6.x. | Compare visible windows and block loading; measure in #55, docs are not a benchmark. |
| Bryntum Grid | [Changelog](https://bryntum.com/products/grid/changelog/): column virtualization and lazy remote grouping. [Tiers FAQ](https://bryntum.com/tiers-faq/): Community (MIT), Core, Enterprise. | Test wide viewports with pinned columns and remote group expansion. |
| Glide Data Grid | [Custom cells](https://docs.grid.glideapps.com/api/dataeditor/custom-cells) draw on canvas with per-type editors. | Compare icons, flags, indicators and editors with WarGrid renderers; measure accessibility and frame times separately. |
| Wijmo FlexGrid | [Sparklines in cells](https://developer.mescius.com/wijmo/docs/Topics/Grid/CustomCells/Sparklines) via CellMaker; [commercial licensing](https://developer.mescius.com/wijmo/pricing/). | WarGrid specifies in-cell sparklines (GRID-A18-F13). Compare value updates and recycling while scrolling. |
| Angular UI-Grid | [Grouping tutorial](https://ui-grid.info/docs/partials/tutorial/Tutorial.%20209%20Grouping.html): column grouping and aggregation. | Parity tracked in #40. |
| Perspective | [Project](https://github.com/perspective-dev/perspective) and [streaming pivot tables](https://perspective-dev.github.io/guide/use_cases/streaming_pivot_table.html). | Measure incremental grouping and pivot updates while changes stream in. |

### Cross-cutting findings

- **Virtualization and remote loading are different capabilities.** Compare visible rows and columns, block fetching, cancellation, cache and remote grouping as separate tests, with one million rows at the source and a bounded client window (#55).
- **Tree, grouping and aggregation have different contracts.** Include three grouping levels, a subtotal per group, variable row heights and scrolling while a group expands. Keep feature coverage separate from edition and licensing.
- **Excel and CSV need separate criteria.** Visible, filtered and selected rows; type preservation; grouping; styles; native XLSX tables.
- **Cell presentation.** One common scenario with flags, status icons, progress bars, sparklines and animated value changes, checked with keyboard navigation, reduced motion and row recycling.

## How the audit is done

Each product is audited in two passes (features A01–A18, then A19–A30 plus the UI-Grid parity rows) with a fixed CSV contract: `feature_id,status,edition,source_url,note`. A `yes` or `partial` without an official URL is recorded as not reviewed. The second pass also lists capabilities the product documents that are missing from the WarGrid catalog (`NEW-<PRODUCT>-NN`); those feed [gaps.md](gaps.md). Every merged audit is spot-checked by hand before its column is published.
