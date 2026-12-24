<div align="center">

<img src="docs/assets/warui-banner.svg" alt="WarUI — Enterprise power. Open-source freedom." width="100%">

### Every UI component you need. Free. Forever.

**137 components · Web Components, React, Angular, Vue and Blazor · a live example for each shipped feature · no premium tier, ever**

<!-- Header buttons, download cards and the last sections: drawn every hour by .github/workflows/showcase.yml, following https://github.com/jmmana/.github/blob/main/STANDARD.md -->
<a href="https://warui.warlockcode.com/components/"><img alt="Live examples" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/button-live-examples.svg" height="36"></a>
<a href="https://warui.warlockcode.com"><img alt="Website" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/button-website.svg" height="36"></a>

<a href="#downloads"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/total-dark.svg"><img alt="Total downloads across PyPI, npm and NuGet" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/total-light.svg"></picture></a>

<a href="https://pepy.tech/projects/warui"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/pypi-dark.svg"><img alt="PyPI downloads" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/pypi-light.svg"></picture></a>
<a href="https://npm-stat.com/charts.html?package=@warlockcode/warui-core&amp;from=2026-12-03"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/npm-dark.svg"><img alt="npm downloads" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/npm-light.svg"></picture></a>
<a href="https://www.nuget.org/packages/WarUI.Blazor"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/nuget-dark.svg"><img alt="NuGet downloads" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/nuget-light.svg"></picture></a>

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-7C3AED)](LICENSE)
![Stage](https://img.shields.io/badge/Stage-Building%20in%20public-F59E0B)
[![CI](https://github.com/jmmana/warui/actions/workflows/ci.yml/badge.svg)](https://github.com/jmmana/warui/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/jmmana/warui?style=flat)](https://github.com/jmmana/warui/stargazers)
[![Issues](https://img.shields.io/github/issues/jmmana/warui)](https://github.com/jmmana/warui/issues)

[Website](https://warui.warlockcode.com) · [Live examples](https://warui.warlockcode.com/components/) · [Install](#install) · [Progress](#progress-by-component) · [Roadmap](#roadmap) · [Contribute](#join-the-project)

</div>

---

## Why WarUI

Powerful UI should not be locked behind a licence key. WarUI is an open-source project by **WarlockCode** to build the complete component suite that data-intensive applications need: grids, charts, schedulers, editors, forms, pickers, navigation and more, with every feature free for every user.

| Our promise | What it means |
| --- | --- |
| **No premium tier** | No "Pro" or "Enterprise" editions, no licence keys, no feature flags |
| **No required telemetry, cloud or AI** | Your data stays in your app. Any AI feature is optional and off by default |
| **One live example per feature** | If a capability has no running, tested example on the docs portal, it is not supported |
| **Accessibility from day one** | Keyboard, screen readers, high contrast, right-to-left and i18n are part of "done" |
| **Honest numbers** | Hardware, versions, data and settings are published with every benchmark |
| **Decisions in the open** | Architecture choices are recorded as ADRs and discussed in public issues |

> [!NOTE]
> **WarUI is being built in public.** The latest release is **2.0.0** on [npm](https://www.npmjs.com/package/@warlockcode/warui), [NuGet](https://www.nuget.org/packages/WarUI.Blazor) and [PyPI](https://pypi.org/project/warui/), and **2.1.0-rc.1** is out as a release candidate. The [`develop`](https://github.com/jmmana/WarUI/tree/develop) branch moves ahead of both, so the [progress table](#progress-by-component) can count features that are not in a published package yet.

## Install

| Store | Package | Command |
| --- | --- | --- |
| **npm** | [`@warlockcode/warui`](https://www.npmjs.com/package/@warlockcode/warui) (Web Components) | `npm install @warlockcode/warui` |
| **npm** | [`@warlockcode/warui-react`](https://www.npmjs.com/package/@warlockcode/warui-react) (React 19 or later) | `npm install @warlockcode/warui-react @warlockcode/warui` |
| **npm** | [`@warlockcode/warui-vue`](https://www.npmjs.com/package/@warlockcode/warui-vue) (Vue 3.5 or later) | `npm install @warlockcode/warui-vue @warlockcode/warui` |
| **npm** | [`@warlockcode/warui-angular`](https://www.npmjs.com/package/@warlockcode/warui-angular) (Angular 22) | `npm install @warlockcode/warui-angular @warlockcode/warui` |
| **NuGet** | [`WarUI.Blazor`](https://www.nuget.org/packages/WarUI.Blazor) (.NET 10) | `dotnet add package WarUI.Blazor` |
| **PyPI** | [`warui`](https://pypi.org/project/warui/) (themes and styles for Python apps) | `pip install warui` |

`@warlockcode/warui` brings the framework-free [`@warlockcode/warui-core`](https://www.npmjs.com/package/@warlockcode/warui-core) and the [`@warlockcode/warui-themes`](https://www.npmjs.com/package/@warlockcode/warui-themes) stylesheets with it.

To try the release candidate, ask for it by name. The commands above install 2.0.0.

| Store | Release candidate |
| --- | --- |
| **npm** | `npm install @warlockcode/warui@next` (with a wrapper: `npm install @warlockcode/warui-react@next @warlockcode/warui@next`, the same for `vue` and `angular`) |
| **NuGet** | `dotnet add package WarUI.Blazor --version 2.1.0-rc.1` |
| **PyPI** | `pip install warui==2.1.0rc1` |

## Usage

Web Components. Importing a component registers its element:

```js
import '@warlockcode/warui-themes/tokens.css';
import '@warlockcode/warui-themes/themes/light.css';
import '@warlockcode/warui/components/button/war-button';
// or register everything (heavy): import '@warlockcode/warui/all';
```

```html
<war-button>Save</war-button>
```

React:

```jsx
import { WarButton } from '@warlockcode/warui-react';

export const Save = () => <WarButton>Save</WarButton>;
```

Blazor:

```razor
@using WarUI.Blazor.Generated

<WarButton>Save</WarButton>
```

## How it is built

TypeScript (strict) with **Lit 3 Web Components** over a framework-free core. Wrappers for **React, Angular and Vue are generated** from the Custom Elements Manifest, and Blazor gets a native .NET package. The stack is fixed by [ADR-001](https://github.com/jmmana/warui/issues/212).

```mermaid
flowchart TB
    CORE["Core"] --> WC["Web Components"]
    TH["Themes"] --> WC
    WC --> R["React"]
    WC --> A["Angular"]
    WC --> V["Vue"]
    WC --> B["Blazor"]
    WC --> J["Plain JS"]
    R --> APP["Your app"]
    A --> APP
    V --> APP
    B --> APP
    J --> APP

    classDef base fill:#1e1b4b,stroke:#7c3aed,color:#fff
    classDef hub fill:#4c1d95,stroke:#a78bfa,color:#fff,stroke-width:2px
    classDef target fill:#0f172a,stroke:#22d3ee,color:#fff
    classDef app fill:#0e7490,stroke:#22d3ee,color:#fff,stroke-width:2px
    class CORE,TH base
    class WC hub
    class R,A,V,B,J target
    class APP app
```

| Target | Status |
| --- | --- |
| Web Components (plain JS / TS) | Published, still in development |
| React · Angular · Vue | Generated wrappers, published, still in development |
| Blazor (.NET 10) | Published, still in development |

## Small by default, features on demand

A component is a small core. Its optional features are separate files that the component imports **by itself, the first time you use one**. You do not import features, register plugins or configure a bundler.

Take `<war-text-box>`. Its 291 specified features are split into a core and **12 optional feature modules**:

- Use `<war-text-box>` and the page downloads the core: **20.6 KB** gzip, Lit included.
- Set `mask="999-999"` and the component loads the mask module on its own: **+1.8 KB**. The other eleven stay on the server.
- Want everything in one bundle (server rendering, preloading, tests)? Import `@warlockcode/warui/components/text-box/full`: **28.2 KB**.

<p align="center"><img src="docs/assets/lazy-features.gif" alt="Animation: war-text-box downloads a 20.1 KB core; setting mask loads only the mask feature (+1.8 KB); drawer, pagination and sidebar download their shared code once; pay only for what you use" width="900"></p>

<p align="center"><sub>The animation shows the figures of an earlier build. The current ones are in the text and the table.</sub></p>

```mermaid
flowchart TB
    APP["Your page"] --> TB["text-box core<br/>20.6 KB"]
    TB -. "set mask" .-> M["mask<br/>+1.8 KB"]
    TB -. "set multiline" .-> ML["multiline<br/>+1.5 KB"]
    TB -. "loaded when used" .-> MORE["10 more features<br/>+0.1 to +0.8 KB each"]
    APP --> DR["drawer"]
    APP --> PG["pagination"]
    APP --> SB["sidebar"]
    DR --> P["persistence<br/>shared, downloaded once"]
    PG --> P
    SB --> P

    classDef base fill:#1e1b4b,stroke:#7c3aed,color:#fff
    classDef hub fill:#4c1d95,stroke:#a78bfa,color:#fff,stroke-width:2px
    classDef target fill:#0f172a,stroke:#22d3ee,color:#fff
    classDef app fill:#0e7490,stroke:#22d3ee,color:#fff,stroke-width:2px
    classDef lazy fill:#0f172a,stroke:#22d3ee,color:#fff,stroke-dasharray:5 5
    class P base
    class TB hub
    class DR,PG,SB target
    class APP app
    class M,ML,MORE lazy
```

Solid boxes are downloaded with the page. Dashed boxes are downloaded only when one of their properties is set.

| Component | Core (gzip) | Full (gzip) | Optional features |
| --- | ---: | ---: | --- |
| `text-box` | 20.6 KB | 28.2 KB | 12: mask, multiline, validation, actions, counter, appearance, timing, paste, purpose, autofill, suggestions, testing |

Components that have optional features follow the same pattern, and CI enforces it. Sizes are minified gzip, measured by [`scripts/size.mjs`](scripts/size.mjs) on `develop` on 2026-12-24 (`pnpm run build && pnpm size`); a feature's cost is the bundle with that feature minus the core.

**Why it matters.** Most pages use a fraction of what a component can do. A plain text field should not ship a mask engine, a multiline editor and async validation. With a small core the first load is faster, and each feature costs bytes only on the pages that use it.

**Shared code is downloaded once.** Behaviour that several components need has one implementation, in [`base/`](packages/components/src/base) or [`features/shared`](packages/components/src/features/shared) (persistence and test hooks), and every component imports it. `drawer`, `pagination` and `sidebar` all remember their state through the same persistence module. Together with the base element and Lit, that is why those three weigh **48.0 KB** in one bundle and not the 66.1 KB their separate sizes (18.7 + 22.6 + 24.8) add up to.

Plain HTML. No extra import: the attribute loads the feature.

```html
<script type="module">
  import '@warlockcode/warui/components/text-box/war-text-box';
</script>

<war-text-box label="Name"></war-text-box>              <!-- core only -->
<war-text-box label="Code" mask="999-999"></war-text-box>  <!-- core + mask -->
```

React. The wrapper imports the same core, so the same rule applies:

```jsx
import { WarTextBox } from '@warlockcode/warui-react';

export const Code = () => <WarTextBox label="Code" mask="999-999" />;
```

### Load everything at once: `<component>/full`

Every component with optional features has a `full` entry that loads all of them up front, with no asynchronous step. Use it for server rendering, preloading and tests:

```js
import '@warlockcode/warui/components/text-box/full';
```

### Public methods of optional features are async

A feature may not be loaded yet, so every public method or getter that belongs to an optional feature returns a Promise. Await it:

```js
// before 2.0: synchronous
const rsi = chart.getIndicator('rsi');

// 2.0: the indicator code loads on first use
const rsi = await chart.getIndicator('rsi');
```

Core members, attributes, properties and events did not change. With `<component>/full` the feature is already loaded, but the method still returns a Promise, so the same `await` works everywhere.

### Upgrading to 2.0

These members became async (or moved to an async method) in 2.0.0, and 2.1.0-rc.1 keeps them so. Of these components only `tooltip` was in the 1.2.0 packages, and without these members: the first column is for code written against `develop` before 2.0. The full list lives in the [`weight-v2-*` changesets](.changeset).

| Component | Before 2.0 | 2.0 |
| --- | --- | --- |
| `candlestick-chart` | `getIndicator(id)`, `placePoint(time, price)`, `updateDrawing(id, patch)`, `removeDrawing(id)`, `getDrawings()` | the same calls, awaited |
| `context-menu` | `contrastReport()`, `validate()` | the same calls, awaited |
| `data-view` | `packMasonry()` | `await el.packMasonry()` (remote data, retries, optimistic writes and streams load on demand, no signature change) |
| `dropdown` | `brandReport`, `brandTokensCss` | `await el.getBrandReport()`, `await el.getBrandTokensCss()` |
| `popover` | `brandReport`, `paletteReport`, `brandTokensCss` | `await el.getBrandReport()`, `await el.getPaletteReport()`, `await el.getBrandTokensCss()` |
| `tooltip` | `brandReport`, `paletteReport`, `exportTokens()` | `await el.getBrandReport()`, `await el.getPaletteReport()`, `await el.exportTokens()` |
| `text-area` | `getShortcutReference()`, `describeChanges()`, `getEventOrderReference()`, `saveVersion()`, `restoreVersion()`, `addAnnotation()`, `exportFile()`, `applyRemoteChange()`, `itemState`, `keyboardAlternatives` | the methods awaited; `await el.getItemState()`, `await el.getKeyboardAlternatives()` |
| Chart components (`funnel-chart`, `pie-chart`, `radar-chart`, `scatter-chart`, `heatmap`, `treemap`, `sunburst`, `sankey-diagram`, `org-chart`, `word-cloud`, `candlestick-chart`) | `toSVG()`, `toCSV()`, `exportTokens()`; `word-cloud`: `exportData(format)`, `exportSvg()` | the same calls, awaited |

The rules that keep components light are in [CONTRIBUTING.md, "Component weight rules"](CONTRIBUTING.md#component-weight-rules).

## The ecosystem

**137 components in 12 families.** [Canonical catalog](docs/planning/component-catalog.md) · [Milestones](docs/planning/milestones.md)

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

Families are milestones, not a release order: components ship incrementally. The progress table also lists chat, code view, stat and icon, added after this catalog.

## Progress by component

A green row or 100 % means that every planned feature of the component has a live example. It does not mean that its work is finished: the [open issues](https://github.com/jmmana/WarUI/issues) show what is left.

<!-- progress:start (generated by scripts/progress.mjs; do not edit by hand) -->
<p align="center"><img src="docs/assets/progress.svg" alt="Development progress by family" width="852"></p>

A feature counts as developed when its live example is on the docs portal. Run `pnpm progress` in a PR that adds a feature; each component has its own row, so PRs for different components do not conflict. 🟢 complete · 🟡 in progress · ⚪ not started.

<details>
<summary><b>All components</b></summary>

| Component | Family | Epic | Features | Developed | Progress | gzip |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 🟢 WarGrid | Data & Grids | [#11](https://github.com/jmmana/warui/issues/11) | 1185 | 1185 | **100.0 %** |
| 🟢 WarTreeGrid | Data & Grids | [#56](https://github.com/jmmana/warui/issues/56) | 289 | 289 | **100.0 %** |
| 🟢 WarPivotGrid | Data & Grids | [#57](https://github.com/jmmana/warui/issues/57) | 294 | 294 | **100.0 %** |
| 🟡 WarSpreadsheet | Data & Grids | [#318](https://github.com/jmmana/warui/issues/318) | 800 | 11 | **1.4 %** |
| 🟡 WarPropertyGrid | Data & Grids | [#305](https://github.com/jmmana/warui/issues/305) | 782 | 110 | **14.1 %** |
| 🟢 WarDataList | Data & Grids | [#58](https://github.com/jmmana/warui/issues/58) | 291 | 291 | **100.0 %** |
| 🟡 WarDataView | Data & Grids | [#1543](https://github.com/jmmana/warui/issues/1543) | 291 | 277 | **95.2 %** |
| 🟢 WarVirtualScroller | Data & Grids | [#1574](https://github.com/jmmana/warui/issues/1574) | 288 | 288 | **100.0 %** |
| 🟡 WarQueryBuilder | Data & Grids | [#15](https://github.com/jmmana/warui/issues/15) | 754 | 11 | **1.5 %** |
| 🟢 WarDataPager | Data & Grids | [#2559](https://github.com/jmmana/warui/issues/2559) | 108 | 108 | **100.0 %** |
| 🟢 WarButton | Buttons & Triggers | [#63](https://github.com/jmmana/warui/issues/63) | 290 | 290 | **100.0 %** |
| 🟢 WarIconButton | Buttons & Triggers | [#2619](https://github.com/jmmana/warui/issues/2619) | 108 | 108 | **100.0 %** |
| 🟢 WarToggleButton | Buttons & Triggers | [#2025](https://github.com/jmmana/warui/issues/2025) | 108 | 108 | **100.0 %** |
| 🟢 WarButtonGroup | Buttons & Triggers | [#2499](https://github.com/jmmana/warui/issues/2499) | 108 | 108 | **100.0 %** |
| 🟢 WarSplitButton | Buttons & Triggers | [#1818](https://github.com/jmmana/warui/issues/1818) | 108 | 108 | **100.0 %** |
| 🟢 WarDropdownButton | Buttons & Triggers | [#2579](https://github.com/jmmana/warui/issues/2579) | 108 | 108 | **100.0 %** |
| 🟢 WarFAB | Buttons & Triggers | [#2599](https://github.com/jmmana/warui/issues/2599) | 108 | 108 | **100.0 %** |
| 🟢 WarSpeedDial | Buttons & Triggers | [#2005](https://github.com/jmmana/warui/issues/2005) | 108 | 108 | **100.0 %** |
| 🟢 WarCopyButton | Buttons & Triggers | [#2539](https://github.com/jmmana/warui/issues/2539) | 108 | 108 | **100.0 %** |
| 🟢 WarTextBox | Form Inputs | [#64](https://github.com/jmmana/warui/issues/64) | 291 | 291 | **100.0 %** |
| 🟢 WarTextArea | Form Inputs | [#68](https://github.com/jmmana/warui/issues/68) | 132 | 132 | **100.0 %** |
| 🟢 WarPasswordInput | Form Inputs | [#2645](https://github.com/jmmana/warui/issues/2645) | 108 | 108 | **100.0 %** |
| 🟢 WarNumericTextBox | Form Inputs | [#62](https://github.com/jmmana/warui/issues/62) | 132 | 132 | **100.0 %** |
| 🟢 WarMaskedInput | Form Inputs | [#2092](https://github.com/jmmana/warui/issues/2092) | 132 | 132 | **100.0 %** |
| 🟢 WarCurrencyInput | Form Inputs | [#1924](https://github.com/jmmana/warui/issues/1924) | 132 | 132 | **100.0 %** |
| 🟢 WarSearchBox | Form Inputs | [#2299](https://github.com/jmmana/warui/issues/2299) | 132 | 132 | **100.0 %** |
| 🟢 WarPinInput | Form Inputs | [#2656](https://github.com/jmmana/warui/issues/2656) | 108 | 108 | **100.0 %** |
| 🟢 WarInPlaceEditor | Form Inputs | [#1993](https://github.com/jmmana/warui/issues/1993) | 132 | 132 | **100.0 %** |
| 🟢 WarSlider | Form Inputs | [#67](https://github.com/jmmana/warui/issues/67) | 132 | 132 | **100.0 %** |
| 🟢 WarRangeSlider | Form Inputs | [#2252](https://github.com/jmmana/warui/issues/2252) | 132 | 132 | **100.0 %** |
| 🟢 WarRating | Form Inputs | [#2264](https://github.com/jmmana/warui/issues/2264) | 108 | 108 | **100.0 %** |
| 🟢 WarColorPicker | Form Inputs | [#1115](https://github.com/jmmana/warui/issues/1115) | 289 | 289 | **100.0 %** |
| 🟢 WarSignaturePad | Form Inputs | [#2326](https://github.com/jmmana/warui/issues/2326) | 132 | 132 | **100.0 %** |
| 🟢 WarInputGroup | Form Inputs | [#2056](https://github.com/jmmana/warui/issues/2056) | 132 | 132 | **100.0 %** |
| 🟡 WarForm | Form Inputs | [#81](https://github.com/jmmana/warui/issues/81) | 735 | 121 | **16.5 %** |
| 🟢 WarCheckbox | Selection & Pickers | [#13](https://github.com/jmmana/warui/issues/13) | 132 | 132 | **100.0 %** |
| 🟢 WarTriStateCheckbox | Selection & Pickers | [#2035](https://github.com/jmmana/warui/issues/2035) | 108 | 108 | **100.0 %** |
| 🟢 WarCheckboxGroup | Selection & Pickers | [#2509](https://github.com/jmmana/warui/issues/2509) | 108 | 108 | **100.0 %** |
| 🟢 WarRadioGroup | Selection & Pickers | [#66](https://github.com/jmmana/warui/issues/66) | 132 | 132 | **100.0 %** |
| 🟢 WarSwitch | Selection & Pickers | [#65](https://github.com/jmmana/warui/issues/65) | 132 | 132 | **100.0 %** |
| 🟢 WarSelect | Selection & Pickers | [#313](https://github.com/jmmana/warui/issues/313) | 770 | 770 | **100.0 %** |
| 🟢 WarComboBox | Selection & Pickers | [#12](https://github.com/jmmana/warui/issues/12) | 290 | 290 | **100.0 %** |
| 🟢 WarMultiSelect | Selection & Pickers | [#59](https://github.com/jmmana/warui/issues/59) | 672 | 672 | **100.0 %** |
| 🟢 WarAutoComplete | Selection & Pickers | [#60](https://github.com/jmmana/warui/issues/60) | 671 | 671 | **100.0 %** |
| 🟢 WarCascadingSelect | Selection & Pickers | [#1910](https://github.com/jmmana/warui/issues/1910) | 132 | 132 | **100.0 %** |
| 🟢 WarTransferList | Selection & Pickers | [#1136](https://github.com/jmmana/warui/issues/1136) | 267 | 267 | **100.0 %** |
| 🟢 WarListBox | Selection & Pickers | [#2080](https://github.com/jmmana/warui/issues/2080) | 132 | 132 | **100.0 %** |
| 🟡 WarDatePicker | Date & Time | [#61](https://github.com/jmmana/warui/issues/61) | 756 | 519 | **68.7 %** |
| 🟢 WarDateRangePicker | Date & Time | [#272](https://github.com/jmmana/warui/issues/272) | 700 | 700 | **100.0 %** |
| 🟢 WarTimePicker | Date & Time | [#1131](https://github.com/jmmana/warui/issues/1131) | 292 | 292 | **100.0 %** |
| 🟡 WarDateTimePicker | Date & Time | [#276](https://github.com/jmmana/warui/issues/276) | 777 | 355 | **45.7 %** |
| 🟡 WarCalendar | Date & Time | [#240](https://github.com/jmmana/warui/issues/240) | 769 | 388 | **50.5 %** |
| 🟡 WarMonthYearPicker | Date & Time | [#1053](https://github.com/jmmana/warui/issues/1053) | 745 | 147 | **19.7 %** |
| 🟡 WarClock | Date & Time | [#1050](https://github.com/jmmana/warui/issues/1050) | 758 | 7 | **0.9 %** |
| 🟢 WarCountdown | Date & Time | [#2549](https://github.com/jmmana/warui/issues/2549) | 108 | 108 | **100.0 %** |
| 🟢 WarAppBar | Navigation | [#1756](https://github.com/jmmana/warui/issues/1756) | 132 | 132 | **100.0 %** |
| 🟢 WarSidebar | Navigation | [#2312](https://github.com/jmmana/warui/issues/2312) | 132 | 132 | **100.0 %** |
| 🟢 WarMenuBar | Navigation | [#90](https://github.com/jmmana/warui/issues/90) | 132 | 132 | **100.0 %** |
| 🟢 WarContextMenu | Navigation | [#1785](https://github.com/jmmana/warui/issues/1785) | 132 | 132 | **100.0 %** |
| 🟢 WarMegaMenu | Navigation | [#2104](https://github.com/jmmana/warui/issues/2104) | 132 | 132 | **100.0 %** |
| 🟢 WarBreadcrumb | Navigation | [#1886](https://github.com/jmmana/warui/issues/1886) | 132 | 132 | **100.0 %** |
| 🟢 WarTabs | Navigation | [#89](https://github.com/jmmana/warui/issues/89) | 132 | 132 | **100.0 %** |
| 🟢 WarStepper | Navigation | [#1127](https://github.com/jmmana/warui/issues/1127) | 291 | 291 | **100.0 %** |
| 🟢 WarPagination | Navigation | [#1124](https://github.com/jmmana/warui/issues/1124) | 272 | 272 | **100.0 %** |
| 🟡 WarTreeView | Navigation | [#323](https://github.com/jmmana/warui/issues/323) | 737 | 14 | **1.9 %** |
| 🟢 WarAnchor | Navigation | [#2374](https://github.com/jmmana/warui/issues/2374) | 108 | 108 | **100.0 %** |
| 🟡 WarCommandPalette | Navigation | [#251](https://github.com/jmmana/warui/issues/251) | 747 | 5 | **0.7 %** |
| 🟢 WarBackToTop | Navigation | [#2469](https://github.com/jmmana/warui/issues/2469) | 108 | 108 | **100.0 %** |
| 🟢 WarCard | Layout & Surfaces | [#1720](https://github.com/jmmana/warui/issues/1720) | 132 | 132 | **100.0 %** |
| 🟢 WarAccordion | Layout & Surfaces | [#1112](https://github.com/jmmana/warui/issues/1112) | 269 | 269 | **100.0 %** |
| 🟢 WarCollapse | Layout & Surfaces | [#2529](https://github.com/jmmana/warui/issues/2529) | 108 | 108 | **100.0 %** |
| 🟢 WarSplitter | Layout & Surfaces | [#2349](https://github.com/jmmana/warui/issues/2349) | 132 | 132 | **100.0 %** |
| 🟡 WarDockManager | Layout & Surfaces | [#287](https://github.com/jmmana/warui/issues/287) | 703 | 111 | **15.8 %** |
| 🟡 WarDashboardLayout | Layout & Surfaces | [#85](https://github.com/jmmana/warui/issues/85) | 751 | 227 | **30.2 %** |
| 🟢 WarGridSystem | Layout & Surfaces | [#2609](https://github.com/jmmana/warui/issues/2609) | 108 | 108 | **100.0 %** |
| 🟢 WarStack | Layout & Surfaces | [#2015](https://github.com/jmmana/warui/issues/2015) | 108 | 108 | **100.0 %** |
| 🟢 WarDivider | Layout & Surfaces | [#2569](https://github.com/jmmana/warui/issues/2569) | 108 | 108 | **100.0 %** |
| 🟢 WarScrollArea | Layout & Surfaces | [#1808](https://github.com/jmmana/warui/issues/1808) | 108 | 108 | **100.0 %** |
| 🟢 WarResizableBox | Layout & Surfaces | [#2233](https://github.com/jmmana/warui/issues/2233) | 107 | 107 | **100.0 %** |
| 🟢 WarMasonry | Layout & Surfaces | [#1655](https://github.com/jmmana/warui/issues/1655) | 121 | 121 | **100.0 %** |
| 🟢 WarModal | Overlays & Dialogs | [#88](https://github.com/jmmana/warui/issues/88) | 132 | 132 | **100.0 %** |
| 🟢 WarAlertDialog | Overlays & Dialogs | [#1735](https://github.com/jmmana/warui/issues/1735) | 108 | 108 | **100.0 %** |
| 🟢 WarDrawer | Overlays & Dialogs | [#1119](https://github.com/jmmana/warui/issues/1119) | 294 | 294 | **100.0 %** |
| 🟢 WarWindow | Overlays & Dialogs | [#2704](https://github.com/jmmana/warui/issues/2704) | 132 | 132 | **100.0 %** |
| 🟢 WarPopover | Overlays & Dialogs | [#2197](https://github.com/jmmana/warui/issues/2197) | 132 | 132 | **100.0 %** |
| 🟢 WarTooltip | Overlays & Dialogs | [#91](https://github.com/jmmana/warui/issues/91) | 132 | 132 | **100.0 %** |
| 🟢 WarDropdown | Overlays & Dialogs | [#1936](https://github.com/jmmana/warui/issues/1936) | 132 | 132 | **100.0 %** |
| 🟢 WarLightbox | Overlays & Dialogs | [#2068](https://github.com/jmmana/warui/issues/2068) | 132 | 132 | **100.0 %** |
| 🟢 WarBottomSheet | Overlays & Dialogs | [#1832](https://github.com/jmmana/warui/issues/1832) | 132 | 132 | **100.0 %** |
| 🟢 WarBackdrop | Overlays & Dialogs | [#2479](https://github.com/jmmana/warui/issues/2479) | 108 | 108 | **100.0 %** |
| 🟢 WarAlert | Feedback & Indicators | [#1688](https://github.com/jmmana/warui/issues/1688) | 132 | 132 | **100.0 %** |
| 🟢 WarToast | Feedback & Indicators | [#1134](https://github.com/jmmana/warui/issues/1134) | 289 | 289 | **100.0 %** |
| 🟢 WarProgressBar | Feedback & Indicators | [#2209](https://github.com/jmmana/warui/issues/2209) | 132 | 132 | **100.0 %** |
| 🟢 WarSpinner | Feedback & Indicators | [#1854](https://github.com/jmmana/warui/issues/1854) | 108 | 108 | **100.0 %** |
| 🟢 WarSkeleton | Feedback & Indicators | [#2126](https://github.com/jmmana/warui/issues/2126) | 108 | 108 | **100.0 %** |
| 🟢 WarBadge | Feedback & Indicators | [#2489](https://github.com/jmmana/warui/issues/2489) | 108 | 108 | **100.0 %** |
| 🟢 WarChip | Feedback & Indicators | [#2519](https://github.com/jmmana/warui/issues/2519) | 108 | 108 | **100.0 %** |
| 🟢 WarAvatar | Feedback & Indicators | [#2459](https://github.com/jmmana/warui/issues/2459) | 108 | 108 | **100.0 %** |
| 🟢 WarEmptyState | Feedback & Indicators | [#2589](https://github.com/jmmana/warui/issues/2589) | 108 | 108 | **100.0 %** |
| 🟢 WarResultPage | Feedback & Indicators | [#2116](https://github.com/jmmana/warui/issues/2116) | 108 | 108 | **100.0 %** |
| 🟢 WarTour | Feedback & Indicators | [#2439](https://github.com/jmmana/warui/issues/2439) | 132 | 132 | **100.0 %** |
| 🟡 WarLineChart | Charts & Data Viz | [#598](https://github.com/jmmana/warui/issues/598) | 738 | 175 | **23.7 %** |
| 🟢 WarBarChart | Charts & Data Viz | [#587](https://github.com/jmmana/warui/issues/587) | 761 | 761 | **100.0 %** |
| 🟢 WarPieChart | Charts & Data Viz | [#2185](https://github.com/jmmana/warui/issues/2185) | 132 | 132 | **100.0 %** |
| 🟢 WarScatterChart | Charts & Data Viz | [#2287](https://github.com/jmmana/warui/issues/2287) | 132 | 132 | **100.0 %** |
| 🟢 WarRadarChart | Charts & Data Viz | [#2221](https://github.com/jmmana/warui/issues/2221) | 132 | 132 | **100.0 %** |
| 🟢 WarHeatmap | Charts & Data Viz | [#75](https://github.com/jmmana/warui/issues/75) | 132 | 132 | **100.0 %** |
| 🟢 WarTreemap | Charts & Data Viz | [#2452](https://github.com/jmmana/warui/issues/2452) | 132 | 132 | **100.0 %** |
| 🟢 WarSunburst | Charts & Data Viz | [#2361](https://github.com/jmmana/warui/issues/2361) | 132 | 132 | **100.0 %** |
| 🟢 WarSankeyDiagram | Charts & Data Viz | [#2274](https://github.com/jmmana/warui/issues/2274) | 132 | 132 | **100.0 %** |
| 🟢 WarFunnelChart | Charts & Data Viz | [#1959](https://github.com/jmmana/warui/issues/1959) | 132 | 132 | **100.0 %** |
| 🟢 WarGauge | Charts & Data Viz | [#1667](https://github.com/jmmana/warui/issues/1667) | 111 | 111 | **100.0 %** |
| 🟢 WarSparkline | Charts & Data Viz | [#1844](https://github.com/jmmana/warui/issues/1844) | 108 | 108 | **100.0 %** |
| 🟢 WarCandlestickChart | Charts & Data Viz | [#1898](https://github.com/jmmana/warui/issues/1898) | 132 | 132 | **100.0 %** |
| 🟡 WarGeoMap | Charts & Data Viz | [#609](https://github.com/jmmana/warui/issues/609) | 791 | 14 | **1.8 %** |
| 🟢 WarOrgChart | Charts & Data Viz | [#2172](https://github.com/jmmana/warui/issues/2172) | 132 | 132 | **100.0 %** |
| 🟢 WarWordCloud | Charts & Data Viz | [#2045](https://github.com/jmmana/warui/issues/2045) | 108 | 108 | **100.0 %** |
| 🟡 WarScheduler | Enterprise Productivity | [#86](https://github.com/jmmana/warui/issues/86) | 787 | 9 | **1.1 %** |
| 🟡 WarGanttChart | Enterprise Productivity | [#79](https://github.com/jmmana/warui/issues/79) | 791 | 28 | **3.5 %** |
| 🟡 WarKanbanBoard | Enterprise Productivity | [#83](https://github.com/jmmana/warui/issues/83) | 783 | 39 | **5.0 %** |
| 🟢 WarTimeline | Enterprise Productivity | [#78](https://github.com/jmmana/warui/issues/78) | 132 | 132 | **100.0 %** |
| 🟢 WarDiagram | Enterprise Productivity | [#84](https://github.com/jmmana/warui/issues/84) | 795 | 795 | **100.0 %** |
| 🟡 WarWorkflowDesigner | Enterprise Productivity | [#80](https://github.com/jmmana/warui/issues/80) | 735 | 16 | **2.2 %** |
| 🟡 WarMindMap | Enterprise Productivity | [#763](https://github.com/jmmana/warui/issues/763) | 761 | 10 | **1.3 %** |
| 🟡 WarRichTextEditor | Enterprise Productivity | [#801](https://github.com/jmmana/warui/issues/801) | 437 | 39 | **8.9 %** |
| 🟡 WarMarkdownEditor | Enterprise Productivity | [#1200](https://github.com/jmmana/warui/issues/1200) | 520 | 62 | **11.9 %** |
| 🟡 WarCodeEditor | Enterprise Productivity | [#1190](https://github.com/jmmana/warui/issues/1190) | 728 | 8 | **1.1 %** |
| 🟢 WarFileUploader | Media & Documents | [#73](https://github.com/jmmana/warui/issues/73) | 132 | 132 | **100.0 %** |
| 🟡 WarFileManager | Media & Documents | [#87](https://github.com/jmmana/warui/issues/87) | 748 | 11 | **1.5 %** |
| 🟢 WarImageViewer | Media & Documents | [#14](https://github.com/jmmana/warui/issues/14) | 132 | 132 | **100.0 %** |
| 🟢 WarImageComparer | Media & Documents | [#69](https://github.com/jmmana/warui/issues/69) | 132 | 132 | **100.0 %** |
| 🟡 WarImageEditor | Media & Documents | [#70](https://github.com/jmmana/warui/issues/70) | 757 | 8 | **1.1 %** |
| 🟢 WarCarousel | Media & Documents | [#1768](https://github.com/jmmana/warui/issues/1768) | 132 | 132 | **100.0 %** |
| 🟡 WarVideoPlayer | Media & Documents | [#1211](https://github.com/jmmana/warui/issues/1211) | 792 | 11 | **1.4 %** |
| 🟢 WarAudioPlayer | Media & Documents | [#1708](https://github.com/jmmana/warui/issues/1708) | 132 | 132 | **100.0 %** |
| ⚪ WarPDFViewer | Media & Documents | [#71](https://github.com/jmmana/warui/issues/71) | 767 | 0 | **0.0 %** |
| 🟡 WarDocumentViewer | Media & Documents | [#72](https://github.com/jmmana/warui/issues/72) | 697 | 60 | **8.6 %** |
| 🟢 WarChat | Enterprise Productivity | [#3578](https://github.com/jmmana/warui/issues/3578) | 127 | 127 | **100.0 %** |
| 🟢 WarCodeView | Enterprise Productivity | [#3690](https://github.com/jmmana/warui/issues/3690) | 364 | 364 | **100.0 %** |
| 🟢 WarStat | Charts & Data Viz | [#3796](https://github.com/jmmana/warui/issues/3796) | 2 | 2 | **100.0 %** |
| 🟢 WarIcon | Feedback & Indicators | [#3557](https://github.com/jmmana/warui/issues/3557) | 1 | 1 | **100.0 %** |

</details>
<!-- progress:end -->

## WarGrid — our flagship

The most complete data grid we can build, and free. More than 1,000 specified features, each with its own live example.

| Area | What it covers |
| --- | --- |
| Data | Local, windowed remote and streaming sources; typed query AST and backend adapters |
| Rendering | Row and column virtualization, pinned regions, variable sizes |
| Shaping | Sorting, filtering and search, grouping, aggregation, pivoting, tree data, master-detail |
| Spreadsheet | Range selection, fill handle, clipboard, formulas, undo and redo |
| Editing | Cell, row, form and batch editing; validation and optimistic updates |
| Interoperability | CSV, JSON, XLSX and PDF export, saved views and versioned state |
| Experience | Keyboard navigation, accessibility, right-to-left, theming, custom renderers and plugins |
| Intelligence | Optional, structured AI commands, off by default |

[Blueprint](docs/product/wargrid-blueprint.md) · [Epic #11](https://github.com/jmmana/warui/issues/11) · [Benchmark plan](https://github.com/jmmana/warui/issues/42)

Performance targets are hypotheses until independently measured.

## Learn by doing

The docs portal at **[warui.warlockcode.com](https://warui.warlockcode.com)** (live examples at [warui.warlockcode.com/components](https://warui.warlockcode.com/components/)) shows every shipped feature with a live example, controls you can change, source for each framework, the API reference and the expected behaviour. Every example links to its issue, so you can follow a feature from idea to release.

## Roadmap

| Step | Outcome |
| --- | --- |
| Foundations | Monorepo, core, themes, CI, docs portal, accepted ADR-001. **Done** |
| Pilot components | Button, calendar, pickers, grid core. **In progress** |
| First packages | Version 2.0.0 on npm, NuGet and PyPI (2.1.0-rc.1 as a candidate). **Done** |
| Wave by family | Inputs, selection, navigation, overlays, feedback, charts. **In progress** |
| WarGrid 1.0 | The full grid, benchmarked in public |

[Live backlog](https://github.com/jmmana/warui/issues) · [Engineering policy](docs/planning/foundation-policy.md)

## Join the project

- ⭐ **Star the repo.** It is the clearest signal that a free, complete UI suite is wanted.
- Pick an issue from a [component epic](docs/planning/component-catalog.md), comment that you are taking it, and open one PR per area.
- Open an issue for a requirement, a defect or an architecture proposal.
- Read [AGENTS.md](AGENTS.md) before contributing or using coding agents; it covers conventions, the token policy and the PR checklist.

## Developing WarUI

Node.js 22 and the exact pnpm version in the root `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run progress   # refresh the progress table before committing a feature
```

## Contributors

- [Juan Manuel (@jmmana)](https://github.com/jmmana): creator and maintainer
- [María Alejandra (@Alejagop12)](https://github.com/Alejagop12): contributor

## License

[Apache License 2.0](LICENSE). WarUI is built to stay free and open source.

## Downloads

<div align="center">

<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/chart-dark.svg"><img alt="Downloads per day" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/chart-light.svg"></picture>

</div>

## Built by

<div align="center">

<a href="https://www.linkedin.com/in/jmmana/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jmmana/WarUI/badges/author-dark.svg"><img alt="Built by Juan Manuel Castillo Pinto" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/author-light.svg"></picture></a>

<a href="https://www.linkedin.com/in/jmmana/"><img alt="LinkedIn" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/linkedin.svg" height="36"></a>
<a href="https://wa.me/573502732433?text=Hi%20Juan%2C%20I%20found%20WarUI%20on%20GitHub"><img alt="WhatsApp" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/whatsapp.svg" height="36"></a>
<a href="https://t.me/WarlockJuan"><img alt="Telegram" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/telegram.svg" height="36"></a>
<a href="mailto:jmmana@gmail.com"><img alt="jmmana@gmail.com" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/email.svg" height="36"></a>
<a href="https://warlockcode.com"><img alt="warlockcode.com" src="https://raw.githubusercontent.com/jmmana/WarUI/badges/website.svg" height="36"></a>

</div>
