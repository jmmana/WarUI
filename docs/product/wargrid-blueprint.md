# WarGrid product and architecture blueprint v1 — proposed

Canonical epic #11. UI-Grid (https://ui-grid.info/) is the minimum functional reference; #40 must verify every tutorial/plugin at a pinned revision. Study AG Grid, TanStack Table/Virtual, Handsontable, Glide Data Grid, Perspective, Kendo, DevExtreme, HyperFormula, Apache Arrow, DuckDB-Wasm, OpenUI5 and Vaadin for capabilities and trade-offs. Review licenses; no copying proprietary implementation. All requirements below are proposed and free of premium paywalls.

## Workstreams and acceptance evidence

| ID | Issue | Required planning deliverable |
|---|---|---|
| WG-01 | #45 | Core and framework adapter contract |
| WG-02 | #46 | Rendering and virtualization decision with accessible focus tests |
| WG-03 | #47 | Data source and versioned query AST contract |
| WG-04 | #48 | Filter and column interaction specification |
| WG-05 | #49 | BI and hierarchy semantics |
| WG-06 | #50 | Spreadsheet interactions and formula safety |
| WG-07 | #51 | Transactional editing and validation contract |
| WG-08 | #52 | Export and state migration specification |
| WG-09 | #53 | Design tokens and accessibility criteria |
| WG-10 | #54 | Extension and optional AI boundaries |
| WG-11 | #55 | Benchmark and demo coverage matrix |

## Architecture candidates and constraints

- Evaluate a TypeScript framework-independent headless core with native adapters. Compare native Web Components, Lit, Stencil, DOM, Canvas and hybrid rendering. Shared engines for data, query, selection, validation, history, formula, export, themes and plugins are conceptual boundaries, not mandatory packages. Extract only when reuse is demonstrated.
- React: hooks, JSX, concurrency and lifecycle; Angular: Signals, OnPush, ng-template and ControlValueAccessor; Blazor Server/WASM: typed RenderFragment, EditForm, DataAnnotations, IQueryable translation and batched committed changes. Keep scroll, resize and navigation local; no network call per frame or cell. Define DOM ownership, focus and disposal. Vanilla JS/TS: module and custom element candidates.
- Virtualize rows and columns; compare DOM pooling and recycling, variable sizes, pinned regions and browser scroll limits. Preserve semantics and keyboard focus. Workers and transferable buffers are candidates; compare row, column and hybrid storage, transfer and memory costs. Do not claim UI never freezes.
- Data modes: local, windowed server and streaming delta updates; stable identity, caching, cancellation, backpressure, reconnect and cell flashing. Query AST is a cross-mode contract, not a fourth data mode. Version it; validate field/operator/type allowlists and capability negotiation. SQL parameters, LINQ, OData and GraphQL translations are backend-specific; enforce authorization on server.
- BI: hierarchical grouping, drop zone, sum/avg/min/max/count/first/last/custom aggregation, subtotals, totals, pivot, tree data, master-detail, sparklines and range charts.
- Spreadsheet: keyboard/pointer ranges, sum/average/min/max/count status, fill handle, clipboard with types and validation, formulas with dependency graph/cycle detection, transactional undo/redo. No eval; guard spreadsheet injection.
- Filters: global search/highlighting, fuzzy search, distinct-value checkbox menus, nested AND/OR, date ranges, bounded regex and visual query builder. Columns: left/right pinning, spanning, autosize, reorder, grouped headers, chooser.
- Editing: cell, row, modal/drawer, batch dirty state; shared combo, multiselect, date/range, numeric and switch editors; sync/async validation, optimistic rollback, conflict handling, contextual menus and tool panels.
- Export: CSV/JSON/XLSX/PDF, formatting and formulas where supported, extensible adapters, safe export. Versioned deterministic getState/setState, migrations, saved views, local/server/URL persistence with privacy controls.
- Themes: CSS design tokens, light/dark, compact/normal/comfortable, Tailwind integration; RTL/i18n, keyboard shortcut API, command palette and accessible virtualized content.
- Extensions: cross-grid sync, reactive incremental pipeline, calculated columns, quality indicators, schema evolution, custom types, offline recovery, lineage, headless mode, plugin lifecycle and error recovery. Optional AI/MCP commands use validated schemas, least privilege, explicit data boundaries and no mandatory services.

## Benchmark protocol

| Scenario | Rows | Columns |
|---|---:|---:|
| Standard | 10,000 | 20 |
| Enterprise | 100,000 | 100 |
| Large | 1,000,000 | 50 |
| Wide | 10,000 | 500 |
| Remote | 10,000,000+ available, bounded loaded window | 100 |
| Streaming | Variable | 50 |

Report hardware, OS, browser, framework/library versions, dataset shape and distribution, configuration, warmup/repetitions and equivalent feature settings. Measure initial render, p50/p95 filter/sort/group/edit latency, frame time/FPS, memory, bundle size, streaming throughput and interop overhead. 60 FPS is aspirational; 1M x 500 fully resident numeric cells alone require ~4 GB, so do not promise simultaneous residency. Compare only equivalent workloads and disclose limitations. #42 and #55 track evidence.

## Provisional release sequence

Foundation: approved ADRs and isolated spike evidence. Alpha 1: core/rendering/2D virtualization/selection/columns. Alpha 2: sorting/filtering/query/data modes. Alpha 3: adapters (interoperability validated earlier). Beta 1: editing/clipboard/export/state. Beta 2: grouping/aggregation/tree/master-detail. V1: stable documented validated capabilities. V1.x: pivot/formulas/fill handle/sparklines/advanced streaming. V2.x: optional AI and analytics. UI-Grid parity remains a tracked objective; release gaps must be published. No dates or guaranteed features before review.

## Gates and traceability

G0–G4 precede production code; only explicitly approved isolated architecture experiments may run earlier. Every supported feature needs a requirement ID, acceptance test, live demo and API documentation. Track #11 and #45–#55; maintainers approve decisions. No benchmarks have been run.
