<div align="center">

<img src="docs/assets/warui-banner.svg" alt="WarUI — Enterprise power. Open-source freedom." width="100%">

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-7C3AED)](LICENSE)
![Stage](https://img.shields.io/badge/Stage-Architecture%20%26%20Discovery-0891B2)
[![GitHub stars](https://img.shields.io/github/stars/jmmana/warui?style=flat)](https://github.com/jmmana/warui/stargazers)
[![Issues](https://img.shields.io/github/issues/jmmana/warui)](https://github.com/jmmana/warui/issues)

**One vision. Every framework. No premium paywalls.**

[Docs](https://ui.warlockcode.com) · [Roadmap](docs/planning/backlog-index.md) · [Architecture](docs/planning/foundation-policy.md) · [Contribute](https://github.com/jmmana/warui/issues) · [WarGrid](docs/product/wargrid-baseline.md)

</div>

## Powerful UI should be available to everyone

WarUI is an open-source initiative by **WarlockCode** to build powerful, accessible and extensible UI components for modern, data-intensive applications. Our commitment: no paid tiers, no locked enterprise features, no mandatory external services.

> **Project status: architecture and discovery.** All components and integrations below are planned, not currently released. We welcome feedback and contributors during the design phase.

## The ecosystem

**137 planned components across 12 families.** [Canonical component catalog](docs/planning/component-catalog.md) · [Milestone roadmap](docs/planning/milestones.md). Registration of the full backlog is in progress.

| Milestone | Family | Components | Epic range |
|---|---|---:|---|
| M00 | Architecture & Engineering Foundation | 0 | Shared governance and architecture |
| M01 | Data & Grids | 10 | EPIC-CMP-001 – EPIC-CMP-010 |
| M02 | Buttons & Triggers | 9 | EPIC-CMP-011 – EPIC-CMP-019 |
| M03 | Form Inputs | 16 | EPIC-CMP-020 – EPIC-CMP-035 |
| M04 | Selection & Pickers | 12 | EPIC-CMP-036 – EPIC-CMP-047 |
| M05 | Date & Time | 8 | EPIC-CMP-048 – EPIC-CMP-055 |
| M06 | Navigation | 13 | EPIC-CMP-056 – EPIC-CMP-068 |
| M07 | Layout & Surfaces | 12 | EPIC-CMP-069 – EPIC-CMP-080 |
| M08 | Overlays & Dialogs | 10 | EPIC-CMP-081 – EPIC-CMP-090 |
| M09 | Feedback & Indicators | 11 | EPIC-CMP-091 – EPIC-CMP-101 |
| M10 | Charts & Data Viz | 16 | EPIC-CMP-102 – EPIC-CMP-117 |
| M11 | Enterprise Productivity | 10 | EPIC-CMP-118 – EPIC-CMP-127 |
| M12 | Media & Documents | 10 | EPIC-CMP-128 – EPIC-CMP-137 |

Each family has its own milestone. Components may be delivered incrementally; milestone numbering identifies families, not a mandatory sequential release order. M00 architecture and engineering readiness is a prerequisite for all product implementation.

## WarGrid — our flagship

The minimum functional reference is [Angular UI-Grid](https://ui-grid.info/). WarGrid aims to go beyond that baseline through independently authored engineering.

| Planned capability | Planned capability |
|---|---|
| Multi-column sorting and advanced nested filters | Row and column virtualization |
| Grouping, aggregations and pivoting | Editing, validation, undo/redo |
| Column pinning, moving and resizing | Selection and Excel-like interactions |
| Tree data and expandable rows | Local and remote data sources |
| Import/export and state persistence | Custom renderers and extensible plugins |
| Keyboard navigation and accessibility | Optional intelligent data exploration |

### WarGrid engineering blueprint

| Workstream | Planned capabilities |
|---|---|
| Cross-framework | Shared core, native templates, React hooks, Angular Signals, Blazor Server/WASM batched interop |
| Rendering | 2D virtualization, pinned regions, variable dimensions, accessible focus and rendering experiments |
| Data | Local, windowed remote and streaming; typed query AST and backend adapters |
| BI | Grouping, pivot, aggregates, tree data, master-detail, sparklines and charts |
| Spreadsheet | Range selection, status aggregates, fill handle, clipboard, formulas, undo/redo |
| Editing | Cell, row, form and batch editing; validation, optimistic updates and conflict recovery |
| Productivity | Advanced filters, column chooser, context menu, command palette and saved views |
| Interoperability | CSV, JSON, XLSX, PDF, versioned state and extensible exporters |
| Intelligence | Optional structured AI commands, data quality, lineage and reactive analytics |

[Full blueprint](docs/product/wargrid-blueprint.md) · [Feature parity](docs/product/wargrid-baseline.md) · [WarGrid epic](https://github.com/jmmana/warui/issues/11) · [Benchmark plan](https://github.com/jmmana/warui/issues/42)

All capabilities are planned. Performance targets are hypotheses until independently measured. No installation instructions yet: packages are not released.

## Your framework, your choice

| Target | Status |
|---|---|
| React | Planned |
| Angular | Planned |
| Blazor (.NET) | Planned |
| JavaScript | Planned |
| TypeScript | Planned |

A shared framework-independent architecture is a design goal. Technology choices, supported versions and package names require ADR review.

## Learn by doing

The documentation portal at **[ui.warlockcode.com](https://ui.warlockcode.com)** is live and grows with every shipped feature: each one gets a live example, framework-specific source, configuration controls and its API reference. The searchable component gallery and reproducible benchmarks are still in progress. Every supported capability should have a tested example. [Portal specification](docs/product/demo-portal.md).

## Progress by component

<!-- progress:start (generated by scripts/progress.mjs; do not edit by hand) -->
**Overall: 213 of 41290 features developed · ░░░░░░░░░░ 0.5%** across 137 components.

A feature counts as developed when its live example is on the docs portal. Update this table with `pnpm progress` in every PR that adds a feature.

| Component | Family | Epic | Features | Developed | Progress |
| --- | --- | --- | ---: | ---: | --- |
| WarGrid | Data & Grids | [#11](https://github.com/jmmana/warui/issues/11) | 1185 | 129 | █░░░░░░░░░ 10.9% |
| WarTreeGrid | Data & Grids | [#56](https://github.com/jmmana/warui/issues/56) | 289 | 0 | ░░░░░░░░░░ 0.0% |
| WarPivotGrid | Data & Grids | [#57](https://github.com/jmmana/warui/issues/57) | 294 | 0 | ░░░░░░░░░░ 0.0% |
| WarSpreadsheet | Data & Grids | [#318](https://github.com/jmmana/warui/issues/318) | 800 | 0 | ░░░░░░░░░░ 0.0% |
| WarPropertyGrid | Data & Grids | [#305](https://github.com/jmmana/warui/issues/305) | 782 | 0 | ░░░░░░░░░░ 0.0% |
| WarDataList | Data & Grids | [#58](https://github.com/jmmana/warui/issues/58) | 291 | 0 | ░░░░░░░░░░ 0.0% |
| WarDataView | Data & Grids | [#1543](https://github.com/jmmana/warui/issues/1543) | 291 | 0 | ░░░░░░░░░░ 0.0% |
| WarVirtualScroller | Data & Grids | [#1574](https://github.com/jmmana/warui/issues/1574) | 288 | 0 | ░░░░░░░░░░ 0.0% |
| WarQueryBuilder | Data & Grids | [#15](https://github.com/jmmana/warui/issues/15) | 754 | 0 | ░░░░░░░░░░ 0.0% |
| WarDataPager | Data & Grids | [#2559](https://github.com/jmmana/warui/issues/2559) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarButton | Buttons & Triggers | [#63](https://github.com/jmmana/warui/issues/63) | 290 | 10 | ░░░░░░░░░░ 3.4% |
| WarIconButton | Buttons & Triggers | [#2619](https://github.com/jmmana/warui/issues/2619) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarToggleButton | Buttons & Triggers | [#2025](https://github.com/jmmana/warui/issues/2025) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarButtonGroup | Buttons & Triggers | [#2499](https://github.com/jmmana/warui/issues/2499) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarSplitButton | Buttons & Triggers | [#1818](https://github.com/jmmana/warui/issues/1818) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarDropdownButton | Buttons & Triggers | [#2579](https://github.com/jmmana/warui/issues/2579) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarFAB | Buttons & Triggers | [#2599](https://github.com/jmmana/warui/issues/2599) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarSpeedDial | Buttons & Triggers | [#2005](https://github.com/jmmana/warui/issues/2005) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarCopyButton | Buttons & Triggers | [#2539](https://github.com/jmmana/warui/issues/2539) | 108 | 12 | █░░░░░░░░░ 11.1% |
| WarTextBox | Form Inputs | [#64](https://github.com/jmmana/warui/issues/64) | 291 | 0 | ░░░░░░░░░░ 0.0% |
| WarTextArea | Form Inputs | [#68](https://github.com/jmmana/warui/issues/68) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarPasswordInput | Form Inputs | [#2645](https://github.com/jmmana/warui/issues/2645) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarNumericTextBox | Form Inputs | [#62](https://github.com/jmmana/warui/issues/62) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarMaskedInput | Form Inputs | [#2092](https://github.com/jmmana/warui/issues/2092) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarCurrencyInput | Form Inputs | [#1924](https://github.com/jmmana/warui/issues/1924) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSearchBox | Form Inputs | [#2299](https://github.com/jmmana/warui/issues/2299) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarPinInput | Form Inputs | [#2656](https://github.com/jmmana/warui/issues/2656) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarInPlaceEditor | Form Inputs | [#1993](https://github.com/jmmana/warui/issues/1993) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSlider | Form Inputs | [#67](https://github.com/jmmana/warui/issues/67) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarRangeSlider | Form Inputs | [#2252](https://github.com/jmmana/warui/issues/2252) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarRating | Form Inputs | [#2264](https://github.com/jmmana/warui/issues/2264) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarColorPicker | Form Inputs | [#1115](https://github.com/jmmana/warui/issues/1115) | 289 | 0 | ░░░░░░░░░░ 0.0% |
| WarSignaturePad | Form Inputs | [#2326](https://github.com/jmmana/warui/issues/2326) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarInputGroup | Form Inputs | [#2056](https://github.com/jmmana/warui/issues/2056) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarForm | Form Inputs | [#81](https://github.com/jmmana/warui/issues/81) | 735 | 0 | ░░░░░░░░░░ 0.0% |
| WarCheckbox | Selection & Pickers | [#13](https://github.com/jmmana/warui/issues/13) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarTriStateCheckbox | Selection & Pickers | [#2035](https://github.com/jmmana/warui/issues/2035) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarCheckboxGroup | Selection & Pickers | [#2509](https://github.com/jmmana/warui/issues/2509) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarRadioGroup | Selection & Pickers | [#66](https://github.com/jmmana/warui/issues/66) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSwitch | Selection & Pickers | [#65](https://github.com/jmmana/warui/issues/65) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSelect | Selection & Pickers | [#313](https://github.com/jmmana/warui/issues/313) | 770 | 0 | ░░░░░░░░░░ 0.0% |
| WarComboBox | Selection & Pickers | [#12](https://github.com/jmmana/warui/issues/12) | 290 | 0 | ░░░░░░░░░░ 0.0% |
| WarMultiSelect | Selection & Pickers | [#59](https://github.com/jmmana/warui/issues/59) | 672 | 0 | ░░░░░░░░░░ 0.0% |
| WarAutoComplete | Selection & Pickers | [#60](https://github.com/jmmana/warui/issues/60) | 671 | 0 | ░░░░░░░░░░ 0.0% |
| WarCascadingSelect | Selection & Pickers | [#1910](https://github.com/jmmana/warui/issues/1910) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarTransferList | Selection & Pickers | [#1136](https://github.com/jmmana/warui/issues/1136) | 267 | 0 | ░░░░░░░░░░ 0.0% |
| WarListBox | Selection & Pickers | [#2080](https://github.com/jmmana/warui/issues/2080) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarDatePicker | Date & Time | [#61](https://github.com/jmmana/warui/issues/61) | 756 | 0 | ░░░░░░░░░░ 0.0% |
| WarDateRangePicker | Date & Time | [#272](https://github.com/jmmana/warui/issues/272) | 700 | 0 | ░░░░░░░░░░ 0.0% |
| WarTimePicker | Date & Time | [#1131](https://github.com/jmmana/warui/issues/1131) | 292 | 0 | ░░░░░░░░░░ 0.0% |
| WarDateTimePicker | Date & Time | [#276](https://github.com/jmmana/warui/issues/276) | 777 | 52 | █░░░░░░░░░ 6.7% |
| WarCalendar | Date & Time | [#240](https://github.com/jmmana/warui/issues/240) | 769 | 3 | ░░░░░░░░░░ 0.4% |
| WarMonthYearPicker | Date & Time | [#1053](https://github.com/jmmana/warui/issues/1053) | 745 | 0 | ░░░░░░░░░░ 0.0% |
| WarClock | Date & Time | [#1050](https://github.com/jmmana/warui/issues/1050) | 758 | 0 | ░░░░░░░░░░ 0.0% |
| WarCountdown | Date & Time | [#2549](https://github.com/jmmana/warui/issues/2549) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarAppBar | Navigation | [#1756](https://github.com/jmmana/warui/issues/1756) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSidebar | Navigation | [#2312](https://github.com/jmmana/warui/issues/2312) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarMenuBar | Navigation | [#90](https://github.com/jmmana/warui/issues/90) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarContextMenu | Navigation | [#1785](https://github.com/jmmana/warui/issues/1785) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarMegaMenu | Navigation | [#2104](https://github.com/jmmana/warui/issues/2104) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarBreadcrumb | Navigation | [#1886](https://github.com/jmmana/warui/issues/1886) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarTabs | Navigation | [#89](https://github.com/jmmana/warui/issues/89) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarStepper | Navigation | [#1127](https://github.com/jmmana/warui/issues/1127) | 291 | 0 | ░░░░░░░░░░ 0.0% |
| WarPagination | Navigation | [#1124](https://github.com/jmmana/warui/issues/1124) | 272 | 0 | ░░░░░░░░░░ 0.0% |
| WarTreeView | Navigation | [#323](https://github.com/jmmana/warui/issues/323) | 737 | 0 | ░░░░░░░░░░ 0.0% |
| WarAnchor | Navigation | [#2374](https://github.com/jmmana/warui/issues/2374) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarCommandPalette | Navigation | [#251](https://github.com/jmmana/warui/issues/251) | 747 | 0 | ░░░░░░░░░░ 0.0% |
| WarBackToTop | Navigation | [#2469](https://github.com/jmmana/warui/issues/2469) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarCard | Layout & Surfaces | [#1720](https://github.com/jmmana/warui/issues/1720) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarAccordion | Layout & Surfaces | [#1112](https://github.com/jmmana/warui/issues/1112) | 269 | 0 | ░░░░░░░░░░ 0.0% |
| WarCollapse | Layout & Surfaces | [#2529](https://github.com/jmmana/warui/issues/2529) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarSplitter | Layout & Surfaces | [#2349](https://github.com/jmmana/warui/issues/2349) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarDockManager | Layout & Surfaces | [#287](https://github.com/jmmana/warui/issues/287) | 703 | 4 | ░░░░░░░░░░ 0.6% |
| WarDashboardLayout | Layout & Surfaces | [#85](https://github.com/jmmana/warui/issues/85) | 751 | 3 | ░░░░░░░░░░ 0.4% |
| WarGridSystem | Layout & Surfaces | [#2609](https://github.com/jmmana/warui/issues/2609) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarStack | Layout & Surfaces | [#2015](https://github.com/jmmana/warui/issues/2015) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarDivider | Layout & Surfaces | [#2569](https://github.com/jmmana/warui/issues/2569) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarScrollArea | Layout & Surfaces | [#1808](https://github.com/jmmana/warui/issues/1808) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarResizableBox | Layout & Surfaces | [#2233](https://github.com/jmmana/warui/issues/2233) | 107 | 0 | ░░░░░░░░░░ 0.0% |
| WarMasonry | Layout & Surfaces | [#1655](https://github.com/jmmana/warui/issues/1655) | 121 | 0 | ░░░░░░░░░░ 0.0% |
| WarModal | Overlays & Dialogs | [#88](https://github.com/jmmana/warui/issues/88) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarAlertDialog | Overlays & Dialogs | [#1735](https://github.com/jmmana/warui/issues/1735) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarDrawer | Overlays & Dialogs | [#1119](https://github.com/jmmana/warui/issues/1119) | 294 | 0 | ░░░░░░░░░░ 0.0% |
| WarWindow | Overlays & Dialogs | [#2704](https://github.com/jmmana/warui/issues/2704) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarPopover | Overlays & Dialogs | [#2197](https://github.com/jmmana/warui/issues/2197) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarTooltip | Overlays & Dialogs | [#91](https://github.com/jmmana/warui/issues/91) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarDropdown | Overlays & Dialogs | [#1936](https://github.com/jmmana/warui/issues/1936) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarLightbox | Overlays & Dialogs | [#2068](https://github.com/jmmana/warui/issues/2068) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarBottomSheet | Overlays & Dialogs | [#1832](https://github.com/jmmana/warui/issues/1832) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarBackdrop | Overlays & Dialogs | [#2479](https://github.com/jmmana/warui/issues/2479) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarAlert | Feedback & Indicators | [#1688](https://github.com/jmmana/warui/issues/1688) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarToast | Feedback & Indicators | [#1134](https://github.com/jmmana/warui/issues/1134) | 289 | 0 | ░░░░░░░░░░ 0.0% |
| WarProgressBar | Feedback & Indicators | [#2209](https://github.com/jmmana/warui/issues/2209) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSpinner | Feedback & Indicators | [#1854](https://github.com/jmmana/warui/issues/1854) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarSkeleton | Feedback & Indicators | [#2126](https://github.com/jmmana/warui/issues/2126) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarBadge | Feedback & Indicators | [#2489](https://github.com/jmmana/warui/issues/2489) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarChip | Feedback & Indicators | [#2519](https://github.com/jmmana/warui/issues/2519) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarAvatar | Feedback & Indicators | [#2459](https://github.com/jmmana/warui/issues/2459) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarEmptyState | Feedback & Indicators | [#2589](https://github.com/jmmana/warui/issues/2589) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarResultPage | Feedback & Indicators | [#2116](https://github.com/jmmana/warui/issues/2116) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarTour | Feedback & Indicators | [#2439](https://github.com/jmmana/warui/issues/2439) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarLineChart | Charts & Data Viz | [#598](https://github.com/jmmana/warui/issues/598) | 738 | 0 | ░░░░░░░░░░ 0.0% |
| WarBarChart | Charts & Data Viz | [#587](https://github.com/jmmana/warui/issues/587) | 761 | 0 | ░░░░░░░░░░ 0.0% |
| WarPieChart | Charts & Data Viz | [#2185](https://github.com/jmmana/warui/issues/2185) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarScatterChart | Charts & Data Viz | [#2287](https://github.com/jmmana/warui/issues/2287) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarRadarChart | Charts & Data Viz | [#2221](https://github.com/jmmana/warui/issues/2221) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarHeatmap | Charts & Data Viz | [#75](https://github.com/jmmana/warui/issues/75) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarTreemap | Charts & Data Viz | [#2452](https://github.com/jmmana/warui/issues/2452) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSunburst | Charts & Data Viz | [#2361](https://github.com/jmmana/warui/issues/2361) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarSankeyDiagram | Charts & Data Viz | [#2274](https://github.com/jmmana/warui/issues/2274) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarFunnelChart | Charts & Data Viz | [#1959](https://github.com/jmmana/warui/issues/1959) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarGauge | Charts & Data Viz | [#1667](https://github.com/jmmana/warui/issues/1667) | 111 | 0 | ░░░░░░░░░░ 0.0% |
| WarSparkline | Charts & Data Viz | [#1844](https://github.com/jmmana/warui/issues/1844) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarCandlestickChart | Charts & Data Viz | [#1898](https://github.com/jmmana/warui/issues/1898) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarGeoMap | Charts & Data Viz | [#609](https://github.com/jmmana/warui/issues/609) | 791 | 0 | ░░░░░░░░░░ 0.0% |
| WarOrgChart | Charts & Data Viz | [#2172](https://github.com/jmmana/warui/issues/2172) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarWordCloud | Charts & Data Viz | [#2045](https://github.com/jmmana/warui/issues/2045) | 108 | 0 | ░░░░░░░░░░ 0.0% |
| WarScheduler | Enterprise Productivity | [#86](https://github.com/jmmana/warui/issues/86) | 787 | 0 | ░░░░░░░░░░ 0.0% |
| WarGanttChart | Enterprise Productivity | [#79](https://github.com/jmmana/warui/issues/79) | 791 | 0 | ░░░░░░░░░░ 0.0% |
| WarKanbanBoard | Enterprise Productivity | [#83](https://github.com/jmmana/warui/issues/83) | 783 | 0 | ░░░░░░░░░░ 0.0% |
| WarTimeline | Enterprise Productivity | [#78](https://github.com/jmmana/warui/issues/78) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarDiagram | Enterprise Productivity | [#84](https://github.com/jmmana/warui/issues/84) | 795 | 0 | ░░░░░░░░░░ 0.0% |
| WarWorkflowDesigner | Enterprise Productivity | [#80](https://github.com/jmmana/warui/issues/80) | 735 | 0 | ░░░░░░░░░░ 0.0% |
| WarMindMap | Enterprise Productivity | [#763](https://github.com/jmmana/warui/issues/763) | 761 | 0 | ░░░░░░░░░░ 0.0% |
| WarRichTextEditor | Enterprise Productivity | [#801](https://github.com/jmmana/warui/issues/801) | 437 | 0 | ░░░░░░░░░░ 0.0% |
| WarMarkdownEditor | Enterprise Productivity | [#1200](https://github.com/jmmana/warui/issues/1200) | 520 | 0 | ░░░░░░░░░░ 0.0% |
| WarCodeEditor | Enterprise Productivity | [#1190](https://github.com/jmmana/warui/issues/1190) | 728 | 0 | ░░░░░░░░░░ 0.0% |
| WarFileUploader | Media & Documents | [#73](https://github.com/jmmana/warui/issues/73) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarFileManager | Media & Documents | [#87](https://github.com/jmmana/warui/issues/87) | 748 | 0 | ░░░░░░░░░░ 0.0% |
| WarImageViewer | Media & Documents | [#14](https://github.com/jmmana/warui/issues/14) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarImageComparer | Media & Documents | [#69](https://github.com/jmmana/warui/issues/69) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarImageEditor | Media & Documents | [#70](https://github.com/jmmana/warui/issues/70) | 757 | 0 | ░░░░░░░░░░ 0.0% |
| WarCarousel | Media & Documents | [#1768](https://github.com/jmmana/warui/issues/1768) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarVideoPlayer | Media & Documents | [#1211](https://github.com/jmmana/warui/issues/1211) | 792 | 0 | ░░░░░░░░░░ 0.0% |
| WarAudioPlayer | Media & Documents | [#1708](https://github.com/jmmana/warui/issues/1708) | 132 | 0 | ░░░░░░░░░░ 0.0% |
| WarPDFViewer | Media & Documents | [#71](https://github.com/jmmana/warui/issues/71) | 767 | 0 | ░░░░░░░░░░ 0.0% |
| WarDocumentViewer | Media & Documents | [#72](https://github.com/jmmana/warui/issues/72) | 697 | 0 | ░░░░░░░░░░ 0.0% |
<!-- progress:end -->

## Roadmap

| Gate | Outcome |
|---|---|
| G0 | Repository foundation, governance and project management |
| G1 | Product requirements and competitive research |
| G2 | Architecture alternatives, evidence and approved ADRs |
| G3–G4 | Engineering readiness and refined implementation backlog |
| G5 | Incremental core, components and framework adapters |
| G6 | Validated release and public documentation |

[Live backlog](https://github.com/jmmana/warui/issues) · [Engineering policy](docs/planning/foundation-policy.md)

## Join the project

Star the repository if the vision interests you. Open an issue for requirements, architecture proposals or documented defects; share constructive feedback on existing issues. Read [AGENTS.md](AGENTS.md) before contributing or using coding agents. No product code before architecture and readiness approval.

## Developing WarUI

Use Node.js 22 and the exact pnpm version specified in the root `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run format
sh scripts/warcodex-verify.sh
pnpm -r exec pnpm pack --dry-run
```

## Contributors

- [Juan Manuel (@jmmana)](https://github.com/jmmana) — repository owner.
- [María Alejandra (@Alejagop12)](https://github.com/Alejagop12) — project contributor.

## License

[Apache License 2.0](LICENSE). WarUI is built to remain free and open source.
