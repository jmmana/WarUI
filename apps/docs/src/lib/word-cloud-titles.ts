/** Feature titles of WarWordCloud, from its epics. */
export const titles: Record<string, string> = {
  'A01-F01': 'Structured weighted word dataset ingestion (`words`)',
  'A01-F02': 'Raw prose tokenization & automatic frequency counting (`text`)',
  'A01-F03':
    'Custom property accessors (`textAccessor`, `valueAccessor`, `categoryAccessor`)',
  'A01-F04': 'Weight scaling curves (`scale="linear" | "sqrt" | "log"`)',
  'A01-F05':
    'Stop-word filtering & custom exclusion lists (`removeStopWords`, `stopWords`)',
  'A01-F06':
    'Word count cap (`maxWords`), minimum weight threshold (`minWeight`) & overflow reporting',
  'A01-F07':
    'Duplicate word merging & case/diacritic folding (`mergeDuplicates`, `caseSensitive`)',
  'A01-F08':
    'Word inclusion allowlist (`includeWords`) & live category/weight filtering',
  'A01-F09':
    'N-gram & phrase extraction (`ngramSize` for bigrams and trigrams)',
  'A01-F10':
    'Custom word sorting & tie-breaking (`sortBy="weight" | "alphabetical" | "category" | "custom"`, `sortComparator`)',
  'A01-F11': 'Dataset statistics & summary metrics accessor (`getStats()`)',
  'A01-F12':
    'Streaming / incremental word updates (`appendWords()`, `upsertWord()`)',
  'A02-F01':
    'Archimedean & rectangular spiral placement engines (`spiral="archimedean" | "rectangular"`)',
  'A02-F03':
    'Word rotation presets & custom angle sets (`rotationMode`, `angles`, `rotationProbability`)',
  'A02-F04':
    'Container boundary shapes & custom SVG/mask silhouettes (`shape`, `maskPath`)',
  'A02-F05':
    'Overflow handling strategies (`overflowStrategy="shrink" | "clip" | "hide"`)',
  'A02-F06':
    'Configurable center origin & focal anchor offset (`centerX`, `centerY`, `anchorWord`)',
  'A02-F07':
    'Font size bounds & step quantization (`minFontSize`, `maxFontSize`, `fontSizeStep`)',
  'A02-F08':
    'Layout completion event & placed-word metrics (`war-layout-complete`, `getLayoutItems()`)',
  'A02-F09': 'Aspect-aware word box proportions & line-height safety margin',
  'A02-F10':
    'Smooth layout transition & animation control (`animated`, `transitionDuration`)',
  'A02-F11':
    'Multi-cluster / grouped category layout mode (`layoutMode="unified" | "clustered"`)',
  'A02-F12':
    'Deterministic layout re-seed & snapshot reproducibility (`seed`, `reseed()`)',
  'A03-F01': 'Word hover state, highlight & `war-word-hover` event',
  'A03-F02':
    'Single & multi-word selection (`selectedWords`, `multiSelect`, `war-word-select`, `war-selection-change`)',
  'A03-F03':
    'Unselected word dimming (`dimUnselected`) for focus and cross-filter clarity',
  'A03-F04':
    'Rich contextual tooltips (`showTooltip`, `tooltipRenderer`, `tooltipDelay`)',
  'A03-F05':
    'Interactive category legend & click-to-highlight/filter (`showLegend`, `legendInteractive`)',
  'A03-F06':
    'Live word search & highlight filtering (`searchable`, `searchQuery`, `war-search-change`)',
  'A03-F07': 'Context menu / action hook on words (`war-word-contextmenu`)',
  'A03-F08':
    'Click-to-drilldown / link navigation support (`href` / `onWordActivate`)',
  'A03-F09': 'Locked / read-only interaction mode (`readOnly` / `disabled`)',
  'A03-F10':
    'Hover & selection brush/lasso or range helper (`clearSelection`, `getSelectedItems()`)',
  'A03-F11':
    'Hover emphasis & subtle scale/glow styling (`hoverEffect="highlight" | "scale" | "none"`)',
  'A03-F12':
    'Synchronized external highlight state (`highlightedWords`) for cross-chart hover',
  'A04-F01': 'Trend & growth delta indicators (`delta`, `showDelta`)',
  'A04-F02': 'Vector SVG export (`exportSvg()`, `downloadSvg()`)',
  'A04-F03': 'High-DPI PNG export (`exportPng()`, `downloadPng()`)',
  'A04-F04': 'Structured JSON & CSV data export (`exportData(format)`)',
  'A04-F05': 'Custom word badge / decorator hook (`wordDecorator`)',
  'A04-F06': 'Custom word color mapping function (`colorFn`)',
  'A04-F08':
    'Custom empty-state & loading-state display (`loading`, `emptyText`)',
  'A04-F09':
    'Word font-weight range & typographic emphasis (`minFontWeight`, `maxFontWeight`)',
  'A04-F10':
    'Legend positioning & orientation (`legendPosition="top" | "bottom" | "left" | "right"`)',
  'A04-F11': 'Word metadata pass-through & custom event enrichment',
  'A05-F01':
    'Semantic chart role, accessible label & screen-reader companion data table',
  'A05-F02':
    'Roving-tabindex keyboard navigation across words (`Arrow` keys, `Home`, `End`, `Enter`, `Space`)',
  'A05-F03':
    'Screen-reader word announcements & polite `aria-live` status updates',
  'A05-F04':
    'High-visibility `:focus-visible` outlines & keyboard-triggered tooltip sync',
  'A05-F06': 'Windows High Contrast (`forced-colors: active`) adaptation',
  'A05-F07':
    '`prefers-reduced-motion` instant layout & hover transition suppression',
  'A05-F08':
    'Accessible search/filter bar & keyboard word jump (`Ctrl/Cmd+F` or inline filter)',
  'A05-F09':
    'Non-color category & sentiment differentiation (`colorBlindSafe`, category badges/patterns)',
  'A05-F10':
    'Multi-select keyboard & pointer parity (`Ctrl/Cmd+Click`, `Shift+Space`)',
  'A05-F11':
    'Text reflow & readable minimum font size floor (`minFontSize` accessibility guard)',
  'A05-F12':
    'Dev-mode accessibility diagnostics (missing `label`, low contrast, tiny font floor)',
  'A06-F01': 'Semantic `--war-wc-*` CSS custom property token architecture',
  'A06-F02':
    'Automatic `auto`, `light`, `dark` & `high-contrast` theme synchronization (`theme`)',
  'A06-F03':
    'Built-in color palettes (`categorical`, `sequential`, `sentiment`, `monochrome`) & `colorAccessor`',
  'A06-F04':
    'Typography, variable font-weight scaling & letter-spacing customization',
  'A06-F05':
    'Density & word-spacing presets (`density="compact" | "comfortable" | "spacious"`)',
  'A06-F06':
    'Granular CSS Shadow Parts (`::part()`) for container, canvas, words, legend & tooltip',
  'A06-F07':
    'Surface framing variants (`default`, `bordered`, `borderless`, `elevated`)',
  'A06-F08':
    'Custom tooltip template & slot projection (`tooltipRenderer`, `slot="tooltip"`)',
  'A06-F09':
    'Custom cloud mask shapes & aspect ratio presets (`shape`, `customMask`)',
  'A06-F10':
    'Configurable word rotation angles & orientation presets (`rotations`, `angles`)',
  'A07-F01':
    'Automatic RTL layout mirroring (`dir="rtl"`) for header, legend, search & tooltips',
  'A07-F02':
    'Cursive Arabic/Hebrew shaping & complex-script ligature protection',
  'A07-F03':
    'Locale-aware tokenization, stop-words & case-folding (`Intl.Segmenter`, `Intl.Collator`)',
  'A07-F04':
    'Locale-aware number & percentage formatting (`Intl.NumberFormat`, `numberingSystem`)',
  'A07-F06':
    'Bidirectional text isolation (`dir="auto"`) for mixed RTL/LTR words & categories',
  'A07-F07':
    'Runtime `lang` and `dir` mutation reactivity preserving selection & layout',
  'A07-F09':
    'Locale-aware alphabetical & frequency sorting (`sortWords="weight" | "alphabetical" | "none"`)',
  'A07-F10': 'Multi-script fallback font stack (`--war-wc-font-family`)',
  'A07-F11': 'Direction-aware spiral placement origin (`rtlSpiralBias`)',
  'A07-F12': 'Localized accessible summary & screen-reader narrative generator',
  'A08-F01':
    'Zero-dependency standard Custom Element (`<war-word-cloud>`) & custom tag registration',
  'A08-F11':
    'Dashboard cross-filtering & bi-directional selection binding (`selectedWords`)',
  'A09-F04':
    'Deterministic seeded PRNG layout (`seed`) for reproducible snapshots & SSR parity',
  'A09-F05':
    'Debounced responsive `ResizeObserver` relayout with aspect-ratio caching',
  'A09-F06':
    'Fault-tolerant handling of hidden (`display: none`), `0px`, or malformed datasets',
  'A09-F07':
    'Deterministic lifecycle cleanup & zero-leak disposal (`disconnectedCallback`)',
  'A09-F08':
    'Shared Constructable Stylesheets (`adoptedStyleSheets`) across multi-chart dashboards',
  'A09-F09':
    'Deterministic testing hooks (`data-war-*` attributes & `WarUITestMode`)',
  'A02-F02':
    'Pixel-accurate collision detection & inter-word padding (`padding`)',
  'A04-F07': 'Print & report stylesheet parity (`@media print`)',
  'A04-F12':
    'Declarative header, toolbar & footer slots (`slot="header"`, `slot="toolbar"`, `slot="footer"`)',
  'A06-F11':
    'Header, legend & empty-state customization slots (`slot="header"`, `slot="empty"`, `legendPosition`)',
  'A06-F12':
    'Shadow DOM style encapsulation & high-DPI SVG/PNG export parity (`exportSvg()`, `exportPng()`)',
  'A08-F02': 'React 18 & React 19 wrapper (`@warui/react` `WarWordCloud`)',
  'A05-F05':
    'WCAG AA (`4.5:1`) text contrast enforcement across all color palettes',
  'A08-F07':
    'Global configuration provider inheritance (`WarUIConfig` / `WarUIConfigProvider`)',
  'A09-F03':
    'Hierarchical bitmap / Quadtree collision acceleration & spatial hit-testing',
  'A09-F10': 'Ergonomic test driver (`@warui/testing` `createWordCloudDriver`)',
  'A08-F04':
    'Vue 3 `v-model:selected` & Composition API composable (`@warui/vue`)',
  'A08-F03':
    'Angular 17+ standalone component & Signals integration (`@warui/angular`)',
  'A08-F05':
    'Blazor Server & Blazor WebAssembly wrapper (`WarUI.Blazor` `<WarWordCloud>`)',
  'A08-F08':
    "Strict Content Security Policy (`CSP`) compliance (`style-src 'self'`, `script-src 'self'`)",
  'A07-F05': 'Built-in localized UI dictionaries',
  'A07-F08': 'CJK and dense-script ink-accurate packing',
  'A08-F06': 'Server-side rendering with deterministic SVG',
  'A08-F09': 'TypeScript declarations and Custom Elements Manifest',
  'A08-F10': 'Tree-shakeable subpaths and dependency audit',
  'A08-F12': 'Multi-window and iframe support',
  'A09-F01': 'Hybrid SVG and canvas renderer choice',
  'A09-F02': 'Worker layout decision and frame latency',
  'A09-F11': 'Overlap invariant verification',
  'A09-F12': 'Playground and code generator',
};
