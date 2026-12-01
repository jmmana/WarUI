<div align="center">

<img src="docs/assets/warui-banner.svg" alt="WarUI — Enterprise power. Open-source freedom." width="100%">

# The enterprise UI suite you'd normally pay for.<br>Free. Forever. Every framework.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-7C3AED?style=for-the-badge)](LICENSE)
[![Paywalls](https://img.shields.io/badge/Premium%20tier-none.%20ever.-22D3EE?style=for-the-badge)](#-the-warui-promise)
[![Stage](https://img.shields.io/badge/Stage-Building%20in%20public-F59E0B?style=for-the-badge)](#-where-we-are-right-now)
[![Stars](https://img.shields.io/github/stars/jmmana/warui?style=for-the-badge&color=A78BFA)](https://github.com/jmmana/warui/stargazers)

**137 components · 12 families · React · Angular · Blazor · JavaScript · TypeScript**<br>
**One live, interactive example for every single feature.**

[Why WarUI](#-why-warui) · [WarGrid](#-wargrid--the-flagship) · [Components](#-137-components-12-families) · [Website](https://warui.warlockcode.com/) · [Live demos](https://jmmana.github.io/warui/) · [Roadmap](#-roadmap) · [Contribute](#-shape-it-with-us)

</div>

---

> [!IMPORTANT]
> **WarUI is being built in public.** The foundations are done (monorepo, Lit 3 core, themes, CI, docs portal) and components are landing every day, **but nothing is published to npm or NuGet yet.**
> 🌐 **[warui.warlockcode.com](https://warui.warlockcode.com/)** · 👉 **[See the live examples](https://jmmana.github.io/warui/)** — they are the real components, built from `main`.
> Everything not listed in the live portal is still a plan. **Best moment to join:** the API and the feature list are still open to your input.

---

## ⚡ Why WarUI

You've seen it before. The data grid looks great in the demo. Then you need **row grouping**, **pivoting**, **Excel export** or **range selection**, and you hit a wall:

<div align="center">

### 🔒 *"This feature is available in the Enterprise edition."*

</div>

WarUI exists to delete that sentence from your life.

| | Typical commercial UI suite | **WarUI** |
|---|---|---|
| 💸 **Price** | Per-developer, per-year licenses | **$0. Apache 2.0. Forever.** |
| 🧮 **Grouping · pivot · Excel export · ranges** | Often enterprise-tier only | **Included. Every feature, every user.** |
| 🧩 **Frameworks** | Often a separate product per framework | **React, Angular, Blazor, JS and TS from one shared design** |
| 📡 **Telemetry and AI** | Varies | **Never mandatory. Never.** |
| 📚 **Docs** | A few curated demos | **One live, tested example per feature** |
| 📊 **Benchmarks** | Marketing numbers | **Reproducible protocol, raw data, losses included** |

---

## 🛡 The WarUI promise

These are non-negotiable and written into our [engineering policy](docs/planning/foundation-policy.md):

1. **No premium tier.** No "Pro", no "Enterprise", no feature flags tied to a license key.
2. **No mandatory telemetry, cloud service or AI.** Your data never leaves your app unless *you* send it.
3. **Every supported feature ships with a live example, API reference and tests.** If it isn't demonstrated, it isn't supported.
4. **Honest benchmarks.** Hardware, versions, datasets and configuration are published. So are the scenarios where we lose.
5. **Accessibility is a requirement, not a backlog item.** Keyboard-first, screen-reader-tested, RTL and i18n from day one.
6. **Architecture before code.** Decisions are recorded as ADRs and approved in the open.

---

## 🏆 WarGrid — the flagship

The grid is where commercial suites hide their best features. So that's where we're starting.

**Minimum bar:** full functional parity with every [UI-Grid](https://ui-grid.info/) tutorial.
**Actual goal:** go far beyond it, studying the best ideas across the ecosystem and building them independently.

<div align="center">

### 🎯 Target: **500+ features. 500+ live examples.** One per feature.

</div>

<table>
<tr>
<td width="50%" valign="top">

**📦 Data at any scale**
- Local, windowed-remote and streaming data
- Typed, versioned query AST → SQL, LINQ, OData, GraphQL
- Row **and** column virtualization (2D)
- Cancellation, backpressure, reconnect, cell flashing

**📊 BI built in, not bolted on**
- Multi-level grouping with drag-and-drop zone
- Aggregations, subtotals, grand totals
- **Pivot mode**, tree data, master-detail
- In-cell sparklines and range charts

**🧮 Spreadsheet superpowers**
- Range selection with live sum/avg/count status bar
- Fill handle, typed clipboard, undo/redo
- **Formulas** with dependency graph and cycle detection (no `eval`, ever)

</td>
<td width="50%" valign="top">

**✏️ Editing you can trust**
- Cell, row, modal and batch editing
- Sync/async validation, optimistic updates, rollback
- Conflict detection and recovery

**🔍 Filtering that doesn't fight you**
- Global search with highlighting, fuzzy search
- Excel-style distinct-value menus
- Nested AND/OR logic and a visual query builder

**🎨 Yours to shape**
- Design tokens, light/dark, compact/comfortable density
- Pinning, spanning, grouped headers, column chooser
- Command palette and a keyboard shortcut API
- CSV / JSON / **XLSX** / PDF export and versioned saved views

</td>
</tr>
</table>

<details>
<summary><b>🧪 The benchmark gauntlet WarGrid will be measured against</b></summary>

<br>

| Scenario | Rows | Columns |
|---|---:|---:|
| Standard | 10,000 | 20 |
| Enterprise | 100,000 | 100 |
| Large | 1,000,000 | 50 |
| Wide | 10,000 | 500 |
| Remote | 10,000,000+ (bounded loaded window) | 100 |
| Streaming | Variable | 50 |

We'll measure initial render, p50/p95 sort, filter, group and edit latency, frame time, memory, bundle size, streaming throughput and framework interop overhead.
**No benchmarks have been run yet, and we won't publish a number we can't reproduce.** [Full protocol →](docs/product/wargrid-blueprint.md#benchmark-protocol)

</details>

[Full blueprint](docs/product/wargrid-blueprint.md) · [UI-Grid parity baseline](docs/product/wargrid-baseline.md) · [WarGrid epic #11](https://github.com/jmmana/warui/issues/11)

---

## 🧱 137 components, 12 families

One design system, one accessibility standard and one theming model across the whole suite.

<details>
<summary><b>📊 M01 · Data & Grids</b> (10)</summary>

WarGrid · WarTreeGrid · WarPivotGrid · WarSpreadsheet · WarPropertyGrid · WarDataList · WarDataView · WarVirtualScroller · WarQueryBuilder · WarDataPager
</details>

<details>
<summary><b>🔘 M02 · Buttons & Triggers</b> (9)</summary>

WarButton · WarIconButton · WarToggleButton · WarButtonGroup · WarSplitButton · WarDropdownButton · WarFAB · WarSpeedDial · WarCopyButton
</details>

<details>
<summary><b>⌨️ M03 · Form Inputs</b> (16)</summary>

WarTextBox · WarTextArea · WarPasswordInput · WarNumericTextBox · WarMaskedInput · WarCurrencyInput · WarSearchBox · WarPinInput · WarInPlaceEditor · WarSlider · WarRangeSlider · WarRating · WarColorPicker · WarSignaturePad · WarInputGroup · WarForm
</details>

<details>
<summary><b>☑️ M04 · Selection & Pickers</b> (12)</summary>

WarCheckbox · WarTriStateCheckbox · WarCheckboxGroup · WarRadioGroup · WarSwitch · WarSelect · WarComboBox · WarMultiSelect · WarAutoComplete · WarCascadingSelect · WarTransferList · WarListBox
</details>

<details>
<summary><b>📅 M05 · Date & Time</b> (8)</summary>

WarDatePicker · WarDateRangePicker · WarTimePicker · WarDateTimePicker · WarCalendar · WarMonthYearPicker · WarClock · WarCountdown
</details>

<details>
<summary><b>🧭 M06 · Navigation</b> (13)</summary>

WarAppBar · WarSidebar · WarMenuBar · WarContextMenu · WarMegaMenu · WarBreadcrumb · WarTabs · WarStepper · WarPagination · WarTreeView · WarAnchor · WarCommandPalette · WarBackToTop
</details>

<details>
<summary><b>🗂 M07 · Layout & Surfaces</b> (12)</summary>

WarCard · WarAccordion · WarCollapse · WarSplitter · WarDockManager · WarDashboardLayout · WarGridSystem · WarStack · WarDivider · WarScrollArea · WarResizableBox · WarMasonry
</details>

<details>
<summary><b>🪟 M08 · Overlays & Dialogs</b> (10)</summary>

WarModal · WarAlertDialog · WarDrawer · WarWindow · WarPopover · WarTooltip · WarDropdown · WarLightbox · WarBottomSheet · WarBackdrop
</details>

<details>
<summary><b>🔔 M09 · Feedback & Indicators</b> (11)</summary>

WarAlert · WarToast · WarProgressBar · WarSpinner · WarSkeleton · WarBadge · WarChip · WarAvatar · WarEmptyState · WarResultPage · WarTour
</details>

<details>
<summary><b>📈 M10 · Charts & Data Viz</b> (16)</summary>

WarLineChart · WarBarChart · WarPieChart · WarScatterChart · WarRadarChart · WarHeatmap · WarTreemap · WarSunburst · WarSankeyDiagram · WarFunnelChart · WarGauge · WarSparkline · WarCandlestickChart · WarGeoMap · WarOrgChart · WarWordCloud
</details>

<details>
<summary><b>🏭 M11 · Enterprise Productivity</b> (10)</summary>

WarScheduler · WarGanttChart · WarKanbanBoard · WarTimeline · WarDiagram · WarWorkflowDesigner · WarMindMap · WarRichTextEditor · WarMarkdownEditor · WarCodeEditor
</details>

<details>
<summary><b>🖼 M12 · Media & Documents</b> (10)</summary>

WarFileUploader · WarFileManager · WarImageViewer · WarImageComparer · WarImageEditor · WarCarousel · WarVideoPlayer · WarAudioPlayer · WarPDFViewer · WarDocumentViewer
</details>

[Canonical catalog →](docs/planning/component-catalog.md) · [Milestones →](docs/planning/milestones.md)

---

## 🧬 One design, every framework

The stack is decided ([ADR-001](https://github.com/jmmana/warui/issues/212)): **TypeScript (strict) + Lit 3 Web Components** in a framework-free core, with **wrappers generated from the Custom Elements Manifest** for React, Angular and Vue, plus a native **Blazor** package (.NET 10).

```mermaid
flowchart TB
    CORE["🧠 @warlockcode/warui-core<br/>framework-free logic"] --> WC["🧩 @warlockcode/warui<br/>Lit 3 Web Components"]
    TH["🎨 @warlockcode/warui-themes<br/>design tokens"] --> WC
    WC --> R["⚛️ React"]
    WC --> A["🅰️ Angular"]
    WC --> V["💚 Vue"]
    WC --> B["🟣 Blazor · WarUI.Blazor"]
    WC --> J["🌐 Plain JS / TS"]
```

Web Components work everywhere today, and the generated wrappers give each framework a typed, native-feeling API.

---

## 🎮 Learn by clicking, not by reading

**[The live portal](https://jmmana.github.io/warui/)** follows one rule: **every feature gets its own live example.**

```
┌──────────────────────────────────────────────────────────────────┐
│ Search 500+ grid examples...       [React v]  [Light/Dark] [RTL] │
├──────────────────────┬───────────────────────────────────────────┤
│ > Data binding       │  ┌─────────────────────────────────────┐  │
│ v Grouping           │  │        LIVE INTERACTIVE DEMO        │  │
│   - Single level     │  └─────────────────────────────────────┘  │
│   - Multi level   <  │  Controls: [x] subtotals [ ] collapse all │
│   - Drag-to-group    │  ───────────────────────────────────────  │
│   - Custom aggregate │  </> Source | API | Expected behavior     │
│ > Pivot              │  Deep link | Reset                        │
└──────────────────────┴───────────────────────────────────────────┘
```

- **Framework switcher:** the same example in React, Angular, Blazor, JS and TS
- **Live controls:** toggle options and watch the component react
- **Copy-ready source**, API reference and expected behavior for every example
- **Deep links:** share the exact example that answers your question
- **Honest status badges:** planned, experimental and stable are clearly marked

---

## 🗺 Roadmap

```mermaid
flowchart LR
    G0["G0<br/>Foundation"]:::now --> G1["G1<br/>Requirements"] --> G2["G2<br/>Architecture<br/>& ADRs"] --> G3["G3<br/>API · a11y ·<br/>security · perf"] --> G4["G4<br/>Ready backlog"] --> G5["G5<br/>Build"] --> G6["G6<br/>Release"]
    classDef now fill:#7C3AED,color:#fff,stroke:#22D3EE,stroke-width:3px
```

| Release | What lands |
|---|---|
| **Alpha 1** | Core, rendering, 2D virtualization, selection, columns |
| **Alpha 2** | Sorting, filtering, query AST, data modes |
| **Alpha 3** | Native React, Angular, Blazor and JS/TS adapters |
| **Beta 1** | Editing, clipboard, export, saved state |
| **Beta 2** | Grouping, aggregation, tree data, master-detail |
| **v1.0** | Stable, documented, validated WarGrid |
| **v1.x** | Pivot, formulas, fill handle, sparklines, advanced streaming |
| **v2.x** | Optional AI-assisted exploration and analytics |

No dates and no guaranteed features until the backlog is reviewed. [Live backlog →](https://github.com/jmmana/warui/issues) · [Backlog index →](docs/planning/backlog-index.md)

---

## 📍 Where we are right now

- [x] Apache 2.0 license, governance and engineering gates
- [x] 137-component catalog, blueprint and UI-Grid parity baseline
- [x] Stack decided (ADR-001) and **all 16 foundation issues done**: monorepo, core, themes, CI, Playwright, docs portal
- [x] **Live portal** on GitHub Pages with the first working examples
- [x] Feature catalogs written for the first 25+ components (hundreds of features each, one live example per feature)
- [ ] **In progress:** WarGrid, WarCalendar, WarSelect / MultiSelect / AutoComplete, WarCheckbox, WarKanban and more
- [ ] First npm and NuGet release (needs maintainer gate G6)

## 🤝 Shape it with us

The code is open and moving fast, and the API is still soft enough that **your feedback changes it**:

| You are… | Help us with… |
|---|---|
| 🧑‍💻 **A frontend engineer** | Challenge architecture proposals and API contracts |
| ♿ **An accessibility expert** | Review keyboard and screen-reader requirements before they harden |
| 📊 **A heavy grid user** | Tell us the feature your current grid charges extra for |
| ⚙️ **A .NET / Blazor developer** | Stress-test the interop and `IQueryable` translation design |
| 🌍 **A polyglot** | Help us get i18n and RTL right from the start |

1. ⭐ **Star the repo.** It's the clearest signal that the world wants a truly free enterprise UI suite.
2. 💬 **Open an issue** with a requirement, architecture proposal or competitive insight.
3. 📖 **Read [AGENTS.md](AGENTS.md)** before contributing, whether you're human or AI-assisted.

<div align="center">

[![Star History Chart](https://api.star-history.com/svg?repos=jmmana/warui&type=Date)](https://star-history.com/#jmmana/warui&Date)

</div>

---

## 💜 Contributors

- [Juan Manuel (@jmmana)](https://github.com/jmmana): creator and repository owner
- [María Alejandra (@Alejagop12)](https://github.com/Alejagop12): project contributor

## 📜 License

[Apache License 2.0](LICENSE). Every feature, for every user, forever. No asterisks.

<div align="center">
<br>
<sub>Built in the open by <b>WarlockCode</b>. If you've ever hit an enterprise paywall halfway through a project, this one's for you.</sub>
</div>
