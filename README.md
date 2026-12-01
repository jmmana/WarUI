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
