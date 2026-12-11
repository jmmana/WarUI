/** Styles of `war-bar-chart`. */
import { css } from 'lit';

export const barChartStyles = css`
  :host {
    display: block;
    position: relative;
    min-width: 0;
    font-size: 0.75rem;
  }
  :host([hidden]) {
    display: none;
  }
  svg {
    display: block;
    overflow: visible;
    direction: ltr;
  }
  text {
    unicode-bidi: plaintext;
    fill: var(--war-color-on-surface);
  }
  .grid-line {
    stroke: var(--war-color-border-subtle);
  }
  @media print {
    :host(:not([data-paginate])) {
      break-inside: avoid;
    }
  }
  :host([data-morphing]) .bar,
  :host([data-morphing]) .overlays {
    opacity: 0;
  }
  .bar[data-hit] {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host([data-touch-scrub]) svg {
    touch-action: none;
  }
  .axis {
    stroke: var(--war-barchart-axis-line-color, var(--war-color-border));
  }
  .axis-break {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
    pointer-events: none;
  }
  @media (forced-colors: active) {
    .axis-break {
      stroke: CanvasText;
    }
  }
  .value-tick,
  .category-tick {
    fill: var(--war-barchart-axis-label-color, var(--war-color-on-surface));
    font-size: var(--war-barchart-axis-label-size, inherit);
  }
  .axis-title {
    fill: var(--war-barchart-axis-title-color, var(--war-color-on-surface));
    font-weight: 600;
  }
  .level-label text {
    fill: var(--war-barchart-axis-label-color, var(--war-color-on-surface));
  }
  .category-tick.active {
    font-weight: 700;
  }
  .category-tick.faded {
    opacity: 0.75;
  }
  .interactive {
    cursor: pointer;
  }
  .interactive:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
  }
  .label.interactive {
    cursor: pointer;
  }
  .label.emphasis text {
    font-weight: 700;
  }
  .bar {
    transform-box: view-box;
    transition: var(--war-bar-update, opacity 150ms);
    animation: var(--war-bar-motion, war-bar-in 300ms ease-out);
  }
  .bar:focus-visible {
    outline: none;
    stroke: var(--war-color-focus-ring);
    stroke-width: 3;
  }
  .bar.dim {
    opacity: var(--war-barchart-dim-opacity, 0.55);
  }
  .bar.selected {
    stroke: var(--war-bar-selected-stroke, var(--war-color-on-surface));
    stroke-width: 2;
  }
  .pattern-ink {
    fill: var(--war-color-surface);
    opacity: 0.45;
  }
  svg {
    background: var(--war-barchart-background, transparent);
  }
  th button {
    display: inline;
    font-weight: 600;
  }
  .table-toggle {
    margin-top: 0.5rem;
    text-decoration: underline;
  }
  .inside {
    fill: var(--war-color-surface);
  }
  @keyframes war-bar-in {
    from {
      opacity: 0;
    }
  }
  @keyframes war-grow-y {
    from {
      transform: scaleY(0);
    }
  }
  @keyframes war-grow-x {
    from {
      transform: scaleX(0);
    }
  }
  @keyframes war-slide-y {
    from {
      transform: translateY(2rem);
      opacity: 0;
    }
  }
  @keyframes war-slide-x {
    from {
      transform: translateX(-2rem);
      opacity: 0;
    }
  }
  .stripe {
    fill: var(--war-color-border-subtle);
    fill-opacity: 0.35;
  }
  .minor-grid {
    opacity: 0.5;
  }
  .zero-line {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .stat-line {
    stroke-dasharray: 4 3;
    pointer-events: none;
  }
  .reference-hit {
    stroke: transparent;
    stroke-width: 10;
  }
  .reference.draggable {
    cursor: ns-resize;
    touch-action: none;
  }
  .annotation.draggable {
    cursor: move;
    touch-action: none;
  }
  .annotation.passive {
    pointer-events: none;
  }
  .annotation-text,
  .offscreen {
    fill: var(--war-color-on-surface);
    font-size: 12px;
  }
  .callout-box {
    fill: var(--war-color-surface);
  }
  .leader,
  .shape {
    stroke-width: 1.5;
  }
  .bar.outlier {
    stroke: var(--war-color-on-surface);
    stroke-width: 2;
  }
  .handle {
    cursor: ns-resize;
    touch-action: none;
  }
  .handle.sideways {
    cursor: ew-resize;
  }
  .handle-hit {
    fill: transparent;
  }
  .handle-mark {
    fill: var(--war-bar-handle-color, var(--war-color-on-surface));
    opacity: 0.6;
  }
  .handle:hover .handle-mark,
  .handle.active .handle-mark {
    opacity: 1;
  }
  .ghost {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 3 2;
    stroke-width: 2;
    pointer-events: none;
  }
  .drag-value {
    fill: var(--war-color-on-surface);
    font-weight: 600;
    pointer-events: none;
  }
  .insertion {
    fill: var(--war-color-primary);
    fill-opacity: 0.15;
    pointer-events: none;
  }
  .category-tick.movable {
    cursor: grab;
    touch-action: none;
  }
  .category-tick.picked {
    font-weight: 700;
    text-decoration: underline;
  }
  .bar.pending {
    opacity: 0.5;
    stroke: var(--war-color-primary);
    stroke-dasharray: 4 2;
  }
  .validation {
    color: var(--war-color-danger);
  }
  .period {
    fill: var(--war-color-on-surface);
    font-size: 24px;
    font-weight: 700;
    opacity: 0.45;
    pointer-events: none;
  }
  :host([data-stale]) svg {
    opacity: 0.45;
  }
  .stale-badge {
    color: var(--war-color-danger);
    font-weight: 600;
  }
  .paint {
    display: block;
  }
  .perf-overlay {
    display: block;
    font-family: monospace;
  }
  .virtual-scroll {
    width: 100%;
  }
  .threshold-line {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 6 3;
    pointer-events: none;
  }
  .scale-key i {
    display: block;
    block-size: 0.5rem;
  }
  .scale-key span {
    display: flex;
    justify-content: space-between;
  }
  .class-key {
    justify-content: center;
    margin-top: 0.25rem;
  }
  :host([no-animation]) .bar {
    animation: none;
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([data-motion-always])) .bar {
      animation: none;
      transition: none;
    }
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.25rem 1rem;
    margin-top: 0.5rem;
  }
  .legend.start {
    justify-content: flex-start;
  }
  .legend.end {
    justify-content: flex-end;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li,
  button {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  button {
    min-block-size: 1.5rem;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  li.off {
    opacity: 0.5;
    text-decoration: line-through;
  }
  .legend-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([data-legend]) {
    display: flex;
    flex-direction: column;
  }
  :host([data-legend='top']) .legend {
    order: -1;
    margin: 0 0 0.5rem;
  }
  :host([data-legend='left']),
  :host([data-legend='right']) {
    flex-direction: row;
    align-items: center;
  }
  :host([data-legend='left']) .legend,
  :host([data-legend='right']) .legend {
    flex-direction: column;
    align-items: flex-start;
    inline-size: 140px;
  }
  :host([data-legend='left']) ul,
  :host([data-legend='right']) ul {
    flex-direction: column;
  }
  :host([data-legend='left']) .legend {
    order: -1;
  }
  .swatch.circle {
    border-radius: 50%;
  }
  .swatch.line {
    block-size: 0.2rem;
  }
  .crosshair {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 4 3;
    pointer-events: none;
  }
  .bar.hovering {
    fill: var(--war-bar-hover-fill) !important;
    stroke: var(--war-bar-hover-stroke);
    stroke-width: 2;
  }
  .band-highlight {
    fill: var(--war-highlight-fill, var(--war-color-border-subtle));
    opacity: 0.5;
  }
  .axis-pointer rect {
    fill: var(--war-color-on-surface);
  }
  .axis-pointer text {
    fill: var(--war-color-surface);
  }
  .hit-column {
    fill: transparent;
    cursor: pointer;
  }
  .tooltip.placed,
  .tooltip.placed.below {
    transform: none;
  }
  .tooltip.fade {
    animation: war-tip-in 150ms ease-out;
  }
  @keyframes war-tip-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tooltip.fade {
      animation: none;
    }
  }
  .tooltip.pinned {
    pointer-events: auto;
    padding-inline-end: 1.75rem;
  }
  .tooltip-close {
    position: absolute;
    inset-block-start: 0.125rem;
    inset-inline-end: 0.125rem;
  }
  @media (forced-colors: active) {
    .tooltip {
      border: 1px solid CanvasText;
    }
    li.off {
      color: GrayText;
    }
  }
  .legend.vertical,
  .legend.vertical ul {
    flex-direction: column;
    align-items: flex-start;
  }
  .legend ul {
    column-gap: var(--war-barchart-legend-gap, 0.75rem);
    row-gap: var(--war-barchart-legend-row-gap, 0.25rem);
  }
  .legend ul.columns {
    display: grid;
    grid-template-columns: repeat(var(--war-barchart-legend-columns), auto);
  }
  .legend.scroll {
    flex-wrap: nowrap;
    overflow: auto;
  }
  .legend.scroll ul {
    flex-wrap: nowrap;
  }
  .legend.floating {
    position: absolute;
    z-index: 1;
    margin: 0;
    padding: 0.25rem 0.5rem;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
  }
  .floating.top-start {
    inset-block-start: 1rem;
    inset-inline-start: 3rem;
  }
  .floating.top-end {
    inset-block-start: 1rem;
    inset-inline-end: 1rem;
  }
  .floating.bottom-start {
    inset-block-end: 2.5rem;
    inset-inline-start: 3rem;
  }
  .floating.bottom-end {
    inset-block-end: 2.5rem;
    inset-inline-end: 1rem;
  }
  .legend-pages {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  li.active .legend-text {
    font-weight: 700;
    text-decoration: underline;
  }
  .legend-value {
    margin-inline-start: 0.25rem;
    font-weight: 600;
  }
  .tooltip-total {
    font-weight: 600;
  }
  .swatch {
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 2px;
    forced-color-adjust: none;
  }
  .tooltip {
    position: absolute;
    z-index: 1;
    pointer-events: none;
    white-space: nowrap;
    padding: 0.375rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.375rem;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    transform: translate(-50%, calc(-100% - 0.5rem));
  }
  .tooltip.below {
    transform: translate(-50%, 0.5rem);
  }
  .tooltip div {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  table {
    width: 100%;
    margin-top: 0.5rem;
    border-collapse: collapse;
    text-align: end;
  }
  th,
  td {
    padding: 0.25rem 0.5rem;
    border-bottom: 1px solid var(--war-color-border-subtle);
  }
  th:first-child {
    text-align: start;
  }
  .tools,
  .crumbs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.5rem;
    margin-bottom: 0.25rem;
  }
  .tools button,
  .crumbs button,
  .retry {
    display: inline-flex;
    justify-content: center;
    min-inline-size: 1.75rem;
    padding: 0.125rem 0.375rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.25rem;
  }
  svg.zoomable {
    touch-action: pan-y;
    user-select: none;
  }
  .drillable {
    cursor: pointer;
  }
  .brush {
    fill: var(--war-color-primary);
    opacity: 0.2;
  }
  .track {
    position: relative;
    display: flex;
    align-items: flex-end;
    gap: 1px;
    block-size: 0.75rem;
    margin-top: 0.25rem;
    border-radius: 0.25rem;
    background: var(--war-color-border-subtle);
    cursor: pointer;
    touch-action: none;
  }
  .track.navigator {
    block-size: 2.5rem;
  }
  .mini {
    flex: 1;
    background: var(--war-color-secondary);
  }
  .thumb {
    position: absolute;
    inset-block: 0;
    min-inline-size: 16px;
    border: 2px solid var(--war-color-primary);
    border-radius: 0.25rem;
    box-sizing: border-box;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    .bar {
      stroke: CanvasText;
    }
  }
  :host([data-restoring]) svg {
    opacity: 0.35;
  }
  :host([data-toolbar='bottom']) {
    display: flex;
    flex-direction: column;
  }
  :host([data-toolbar='bottom']) .war-toolbar {
    order: 1;
  }
  :host([data-fullscreen]) {
    background: var(--war-barchart-background, var(--war-color-surface));
    padding: 1rem;
  }
  :host([data-fullscreen='overlay']) {
    position: fixed;
    inset: 0;
    z-index: 1000;
    overflow: auto;
  }
  .war-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-barchart-toolbar-gap, 2px);
    padding: 2px;
    justify-content: flex-end;
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    background: var(--war-barchart-toolbar-background, transparent);
  }
  .war-toolbar.start {
    justify-content: flex-start;
  }
  .war-toolbar.center {
    justify-content: center;
  }
  .war-toolbar.left,
  .war-toolbar.right {
    float: left;
    flex-direction: column;
    width: 44px;
  }
  .war-toolbar.right {
    float: right;
  }
  .war-toolbar.floating {
    box-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    border-radius: 6px;
  }
  .war-toolbar.overlay {
    position: absolute;
    z-index: 2;
    top: 4px;
    right: 4px;
    float: none;
    background: var(
      --war-barchart-toolbar-background,
      color-mix(in srgb, var(--war-color-surface) 85%, transparent)
    );
  }
  .war-toolbar.overlay.bottom {
    top: auto;
    bottom: 4px;
  }
  .war-toolbar.overlay.left {
    right: auto;
    left: 4px;
  }
  .tool {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: var(--war-barchart-toolbar-size, 28px);
    min-height: var(--war-barchart-toolbar-size, 28px);
    font: inherit;
    color: inherit;
    background: none;
    border: 1px solid
      var(--war-barchart-toolbar-border, var(--war-color-border));
    border-radius: var(--war-barchart-toolbar-radius, 4px);
    cursor: pointer;
  }
  .flat .tool {
    border-color: transparent;
  }
  .tool[aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .tool:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tool[data-tip]:hover::after,
  .tool[data-tip]:focus-visible::after {
    content: attr(data-tip);
    position: absolute;
    z-index: 3;
    top: 100%;
    right: 0;
    white-space: nowrap;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    pointer-events: none;
    animation: war-tip 1ms var(--war-tip-delay, 400ms) both;
  }
  @keyframes war-tip {
    from {
      visibility: hidden;
    }
    to {
      visibility: visible;
    }
  }
  .badge {
    font-size: 0.65rem;
    border-radius: 8px;
    padding: 0 4px;
    background: var(--war-color-danger);
    color: var(--war-color-surface);
  }
  .separator {
    align-self: stretch;
    border-inline-start: 1px solid var(--war-color-border);
  }
  .war-menu {
    position: absolute;
    z-index: 10;
    min-width: 11rem;
    margin: 0;
    padding: 4px;
    border: 1px solid var(--war-color-border);
    border-radius: 6px;
    background: var(
      --war-barchart-toolbar-background,
      var(--war-color-surface)
    );
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    box-shadow: 0 4px 16px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  .war-menu strong {
    display: block;
    padding: 4px 8px;
  }
  .war-menu button {
    display: grid;
    grid-template-columns: 1.25rem 1fr auto;
    width: 100%;
    gap: 6px;
    padding: 6px 8px;
    border: 0;
    font: inherit;
    text-align: start;
    background: none;
    color: inherit;
  }
  .war-menu button:hover:not(:disabled),
  .war-menu button:focus-visible {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .war-menu button:disabled {
    opacity: 0.4;
  }
  .submenu {
    padding-inline-start: 1.25rem;
  }
  .war-menu.help {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 8px;
    top: 8px;
    right: 8px;
    padding: 8px;
  }
  .help dd {
    margin: 0;
  }
  @media (forced-colors: active) {
    .tool,
    .war-menu {
      border: 1px solid ButtonText;
    }
    .tool[aria-pressed='true'],
    .war-menu button:focus-visible {
      background: Highlight;
      color: HighlightText;
    }
  }
  /* Public tokens, applied only where they are set. */
  :host {
    font-family: var(--war-barchart-font-family, inherit);
    transition:
      background-color var(--war-barchart-theme-transition-duration, 0ms),
      color var(--war-barchart-theme-transition-duration, 0ms);
  }
  :host([data-themed]) {
    background: var(--war-barchart-background, var(--war-color-surface));
    color: var(--war-color-on-surface);
  }
  .bar {
    stroke: var(--war-barchart-bar-stroke, none);
    stroke-width: var(--war-barchart-bar-stroke-width, 1px);
    transition-duration: var(--war-barchart-transition-duration);
    transition-timing-function: var(--war-barchart-transition-easing);
  }
  .bar.selected {
    stroke: var(
      --war-barchart-bar-selected-stroke,
      var(--war-color-on-surface)
    );
    stroke-width: 2px;
  }
  .bar.hovering {
    fill-opacity: var(--war-barchart-bar-hover-opacity, 1);
  }
  .bar:focus-visible {
    stroke: var(--war-barchart-focus-ring-color, var(--war-color-on-surface));
    stroke-width: var(--war-barchart-focus-ring-width, 2px);
  }
  .category-tick,
  .value-tick {
    font-size: var(
      --war-barchart-tick-font-size,
      var(--war-barchart-axis-label-size, inherit)
    );
  }
  .axis-title {
    font-weight: var(--war-barchart-axis-title-font-weight, 600);
  }
  .value-label {
    font-size: var(--war-barchart-data-label-font-size, inherit);
  }
  .legend {
    font-size: var(--war-barchart-legend-font-size, inherit);
  }
  svg {
    background: var(--war-barchart-plot-background, none);
  }
  .grid-line {
    stroke: var(--war-barchart-grid-color, var(--war-color-border-subtle));
    stroke-width: var(--war-barchart-grid-width, 1px);
    stroke-dasharray: var(--war-barchart-grid-dash, none);
  }
  .axis {
    stroke: var(
      --war-barchart-axis-color,
      var(--war-barchart-axis-line-color, var(--war-color-border))
    );
  }
  .axis.baseline {
    stroke: var(
      --war-barchart-baseline-color,
      var(--war-barchart-axis-color, var(--war-color-border))
    );
  }
  :host([data-war-theme='high-contrast']) .bar {
    stroke: var(--war-color-on-surface);
    stroke-width: var(--war-barchart-bar-outline-width, 2px);
  }
  :host([data-war-theme='high-contrast']) .grid-line {
    stroke: var(--war-color-on-surface);
  }
  :host([unstyled]) .bar {
    fill: currentColor !important;
    stroke: none;
  }
  :host([unstyled]) .grid-line {
    display: none;
  }
  :host([data-density='compact']) {
    font-size: 0.65rem;
  }
  :host([data-density='touch']) {
    font-size: 0.85rem;
  }
  :host([data-density='touch']) button {
    min-height: 44px;
    min-width: 44px;
  }
  :host([data-sheet]) .tooltip {
    position: static;
    transform: none;
    width: auto;
    max-width: none;
    margin-block-start: 4px;
  }
  .layout-debug {
    border: 1px dashed var(--war-color-danger);
    padding: 4px;
    white-space: pre-wrap;
  }
  .key-help {
    top: 8px;
    left: 8px;
    padding: 8px;
  }
  .key-help th {
    text-align: start;
    padding-inline-end: 8px;
  }
  @media (forced-colors: active) {
    text {
      fill: CanvasText;
    }
    .bar:focus-visible {
      stroke: Highlight;
      stroke-width: 3px;
    }
    .bar.selected {
      stroke: SelectedItem;
      stroke-width: 3px;
    }
  }
  @media print {
    .war-toolbar,
    .war-menu,
    .tools,
    .tooltip,
    .table-toggle {
      display: none !important;
    }
    :host {
      break-inside: avoid;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
  }
  .overlays {
    pointer-events: none;
  }
  .overlay-line {
    fill: none;
    stroke-width: 2;
  }
  .overlay-marker {
    stroke-width: 3;
  }
  .sparkline {
    display: inline-block;
    vertical-align: middle;
  }
  .bar.spark {
    fill: var(--war-barchart-bar-fill, var(--war-color-primary));
  }
  .bar.spark.max,
  .bar.spark.last {
    fill: var(--war-color-success);
  }
  .bar.spark.min,
  .bar.spark.negative {
    fill: var(--war-color-danger);
  }
  .bar.spark.first,
  .bar.spark.draw {
    fill: var(--war-color-warning);
  }
  .spark-band {
    fill: var(--war-color-border-subtle);
  }
  :host([data-sparkline]) {
    display: inline-block;
  }
`;
