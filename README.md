<div align="center">

<img src="docs/assets/warui-banner.svg" alt="WarUI — Enterprise power. Open-source freedom." width="100%">

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-7C3AED)](LICENSE)
![Stage](https://img.shields.io/badge/Stage-Architecture%20%26%20Discovery-0891B2)
[![GitHub stars](https://img.shields.io/github/stars/jmmana/warui?style=flat)](https://github.com/jmmana/warui/stargazers)
[![Issues](https://img.shields.io/github/issues/jmmana/warui)](https://github.com/jmmana/warui/issues)

**One vision. Every framework. No premium paywalls.**

[Roadmap](docs/planning/backlog-index.md) · [Architecture](docs/planning/foundation-policy.md) · [Contribute](https://github.com/jmmana/warui/issues) · [WarGrid](docs/product/wargrid-baseline.md)

</div>

## Powerful UI should be available to everyone

WarUI is an open-source initiative by **WarlockCode** to build powerful, accessible and extensible UI components for modern, data-intensive applications. Our commitment: no paid tiers, no locked enterprise features, no mandatory external services.

> **Project status: architecture and discovery.** All components and integrations below are planned, not currently released. We welcome feedback and contributors during the design phase.

## The ecosystem

**137 planned components across 12 families.** [Canonical component catalog](docs/planning/component-catalog.md) · [Milestone roadmap](docs/planning/milestones.md). Registration of the full backlog is in progress.

| Family | Planned components | Vision |
|---|---|---|
| Data | **WarGrid**, WarTreeGrid, WarPivot, WarQueryBuilder, WarDataList | Explore, filter, edit, group and analyze data |
| Inputs | **WarComboBox**, **WarCheckbox**, WarMultiSelect, WarAutocomplete, WarDatePicker, WarNumericInput | Accessible, powerful forms and selection |
| Media | **WarImageViewer**, WarImageComparer, WarImageEditor, WarPDFViewer, WarDocumentViewer, WarFileUploader | Navigate, annotate and compare media |
| Visualization | WarCharts, WarHeatmap, WarKPI, WarNetworkGraph, WarTimeline, WarGantt | Explain complex data visually |
| Productivity | WarWorkflow, WarFormBuilder, WarRuleBuilder, WarKanban, WarDiagram, WarDashboard, WarScheduler, WarFileManager | Build sophisticated enterprise experiences |

Bold names and WarQueryBuilder identify the initial proposed portfolio; other components are future candidates, not release commitments.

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

Our planned website, **ui.warlockcode.com**, will offer a searchable component gallery, interactive demos, framework-specific source examples, configuration controls, API references and reproducible benchmarks. Every supported capability should have a tested example. [Portal specification](docs/product/demo-portal.md).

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

## Contributors

- [Juan Manuel (@jmmana)](https://github.com/jmmana) — repository owner.
- [María Alejandra (@Alejagop12)](https://github.com/Alejagop12) — project contributor.

## License

[Apache License 2.0](LICENSE). WarUI is built to remain free and open source.
