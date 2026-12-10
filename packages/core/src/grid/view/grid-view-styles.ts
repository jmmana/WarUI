/**
 * Stylesheet of the WarGrid renderer. Classes use the `wg-` prefix and colors
 * come only from tokens: the public `--war-grid-*` tokens first, then the
 * global `--war-color-*` tokens, then a CSS system color, so the grid is
 * readable in light, dark and forced-colors modes even without a theme.
 */
export const gridViewCss = /* css */ `
:where([data-war-grid-host]) { display: block; min-inline-size: 0; }
.wg-frame {
  --wg-bg: var(--war-grid-bg, var(--war-color-surface, Canvas));
  --wg-fg: var(--war-grid-fg, var(--war-color-on-surface, CanvasText));
  --wg-line: var(--war-grid-line, var(--war-color-border-subtle, color-mix(in srgb, var(--wg-fg) 20%, var(--wg-bg))));
  --wg-strong-line: var(--war-grid-border, var(--war-color-border, color-mix(in srgb, var(--wg-fg) 45%, var(--wg-bg))));
  --wg-head-bg: var(--war-grid-header-bg, color-mix(in srgb, var(--wg-fg) 6%, var(--wg-bg)));
  --wg-head-fg: var(--war-grid-header-fg, var(--wg-fg));
  --wg-zebra: var(--war-grid-row-alt-bg, color-mix(in srgb, var(--wg-fg) 4%, var(--wg-bg)));
  --wg-accent: var(--war-grid-accent, var(--war-color-primary, Highlight));
  --wg-on-accent: var(--war-color-on-primary, HighlightText);
  --wg-hover: var(--war-grid-row-hover-bg, color-mix(in srgb, var(--wg-accent) 10%, var(--wg-bg)));
  --wg-selected-bg: var(--war-grid-selected-bg, var(--war-color-primary-container, color-mix(in srgb, var(--wg-accent) 20%, var(--wg-bg))));
  --wg-selected-fg: var(--war-grid-selected-fg, var(--war-color-on-primary-container, var(--wg-fg)));
  --wg-focus: var(--war-grid-focus-ring, var(--war-color-focus-ring, Highlight));
  --wg-muted: color-mix(in srgb, var(--wg-fg) 72%, var(--wg-bg));
  --wg-danger: var(--war-color-danger, var(--wg-fg));
  --wg-row-h: var(--war-grid-row-height, 34px);
  position: relative;
  border: 1px solid var(--wg-line);
  border-radius: var(--war-grid-radius, 10px);
  background: var(--wg-bg);
  color: var(--wg-fg);
  font: var(--war-grid-font-size, 13.5px)/1.35 var(--war-grid-font-family, var(--war-font-family, system-ui, sans-serif));
  overflow: hidden;
  min-inline-size: 0;
}
[data-war-density='compact'] .wg-frame { --wg-row-h: var(--war-grid-row-height, 28px); }
[data-war-density='comfortable'] .wg-frame { --wg-row-h: var(--war-grid-row-height, 42px); }
[data-war-grid-host][data-war-density='compact'] .wg-frame { --wg-row-h: var(--war-grid-row-height, 28px); }
[data-war-grid-host][data-war-density='standard'] .wg-frame { --wg-row-h: var(--war-grid-row-height, 34px); }
[data-war-grid-host][data-war-density='comfortable'] .wg-frame { --wg-row-h: var(--war-grid-row-height, 42px); }
/* System color fallbacks follow the theme even without a token stylesheet. */
[data-war-theme='light'] .wg-frame { color-scheme: light; }
[data-war-theme='dark'] .wg-frame { color-scheme: dark; }
[data-war-theme='auto'] .wg-frame { color-scheme: light dark; }
[data-war-theme='high-contrast'] .wg-frame {
  --wg-line: var(--war-grid-line, var(--wg-fg));
  --wg-strong-line: var(--war-grid-border, var(--wg-fg));
  --wg-zebra: var(--war-grid-row-alt-bg, var(--wg-bg));
  --wg-muted: var(--wg-fg);
  --war-grid-focus-width: 3px;
}
.wg-frame [hidden] { display: none !important; }
.wg-grid { position: relative; overflow: auto; block-size: var(--wg-height, 360px); background: var(--wg-bg); overscroll-behavior: contain; scrollbar-color: var(--wg-strong-line) transparent; }
.wg-head { position: sticky; inset-block-start: 0; z-index: 2; display: flex; min-inline-size: 100%; inline-size: max-content; background: var(--wg-head-bg); color: var(--wg-head-fg); border-block-end: 1px solid var(--wg-strong-line); }
[data-war-grid-host][auto-height] .wg-grid { block-size: auto; max-block-size: var(--wg-height, 360px); }
[data-war-grid-host][auto-height] .wg-grid:has(+ .wg-overlay:not([hidden])) { min-block-size: calc(var(--wg-row-h, 34px) * 4); }
[data-war-grid-host][empty-rows] .wg-grid { background-image: repeating-linear-gradient(to bottom, transparent 0 calc(var(--wg-row-h) - 1px), var(--wg-line) calc(var(--wg-row-h) - 1px) var(--wg-row-h)); background-position: 0 calc(var(--wg-row-h) + 7px); background-attachment: local; }
.wg-body { position: relative; min-inline-size: 100%; }
.wg-pinned-rows { position: sticky; z-index: 1; min-inline-size: 100%; background: var(--wg-bg); }
.wg-pinned-top { border-block-end: 2px solid var(--wg-strong-line); }
.wg-pinned-bottom { inset-block-end: 0; border-block-start: 2px solid var(--wg-strong-line); font-weight: 600; }
.wg-row.wg-pinned-row { position: static; }
.wg-row { position: absolute; inset-inline-start: 0; display: flex; min-inline-size: 100%; block-size: var(--wg-row-h); background: var(--wg-bg); }
.wg-row.even { background: var(--wg-zebra); }
.wg-row:hover { background: var(--wg-hover); }
.wg-row[aria-selected='true'] { background: var(--wg-selected-bg); color: var(--wg-selected-fg); }
.wg-cell, .wg-hcell {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-inline: var(--war-grid-cell-padding-inline, 10px);
  overflow: hidden;
  white-space: nowrap;
  border-inline-end: 1px solid var(--wg-line);
  box-sizing: border-box;
}
.wg-cell > .wg-text { overflow: hidden; text-overflow: ellipsis; min-inline-size: 0; }
.wg-cell.num { justify-content: flex-end; font-variant-numeric: tabular-nums; }
.wg-cell.fill, .wg-hcell.fill { flex: 1 0 0; border-inline-end: 0; padding: 0; }
.wg-hcell { block-size: calc(var(--wg-row-h) + 6px); font-weight: 650; cursor: default; user-select: none; }
.wg-hcell.sortable { cursor: pointer; }
.wg-hcell.has-extras { flex-wrap: wrap; align-content: center; row-gap: 4px; block-size: auto; min-block-size: calc(var(--wg-row-h) + 6px); padding-block: 4px; overflow: visible; }
.wg-hcell.has-extras > .wg-label { flex: 1 1 0; }
.wg-extras { flex: 0 0 100%; display: flex; align-items: center; gap: 4px; font-weight: 400; position: relative; min-inline-size: 0; }
.wg-frame .wg-extras input, .wg-frame .wg-extras select, .wg-frame .wg-extras button { font: 500 12px/1.2 var(--war-grid-font-family, var(--war-font-family, system-ui, sans-serif)); color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 3px 8px; min-block-size: 26px; min-inline-size: 0; margin: 0; }
.wg-frame .wg-extras input { flex: 1; inline-size: 100%; }
.wg-cell.pinned, .wg-hcell.pinned { position: sticky; z-index: 1; background: inherit; }
.wg-cell.pinned-left, .wg-hcell.pinned-left { border-inline-end: 2px solid var(--wg-strong-line); }
.wg-cell.pinned-right, .wg-hcell.pinned-right { border-inline-start: 2px solid var(--wg-strong-line); }
.wg-hcell.sortable:hover { background: color-mix(in srgb, var(--wg-fg) 6%, var(--wg-head-bg)); }
.wg-hcell .wg-label { overflow: hidden; text-overflow: ellipsis; min-inline-size: 0; }
.wg-sort { display: inline-flex; align-items: center; gap: 1px; color: var(--wg-accent); font-size: 11px; margin-inline-start: auto; }
.wg-hcell:not([aria-sort]) .wg-sort, .wg-hcell[aria-sort='none'] .wg-sort { color: var(--wg-muted); opacity: 0.7; }
.wg-sort svg { inline-size: 12px; block-size: 12px; }
.wg-edit-mark { inline-size: 12px; block-size: 12px; color: var(--wg-muted); flex: none; }
.wg-resize { position: absolute; inset-block: 0; inset-inline-end: -4px; inline-size: 8px; cursor: col-resize; z-index: 1; touch-action: none; }
.wg-resize::after { content: ''; position: absolute; inset-block: 25%; inset-inline-start: 3px; inline-size: 2px; border-radius: 2px; background: transparent; }
.wg-hcell:hover .wg-resize::after, .wg-resize.active::after { background: var(--wg-accent); }
.wg-cell:focus, .wg-hcell:focus { outline: none; }
.wg-cell:focus-visible, .wg-hcell:focus-visible, .wg-cell.active:focus-within { outline: var(--war-grid-focus-width, 2px) solid var(--wg-focus); outline-offset: -2px; }
.wg-cell.is-positive { color: var(--war-color-success, var(--wg-fg)); font-weight: 600; }
.wg-cell.is-negative { color: var(--wg-danger); font-weight: 600; }
.wg-cell.is-crash { background: color-mix(in srgb, var(--wg-danger) 18%, transparent); }
.wg-row.wg-group, .wg-row.wg-total, .wg-row.wg-footer { font-weight: 600; }
.wg-toggle { border: 0; background: transparent; color: inherit; cursor: pointer; padding: 0 2px; font: inherit; }
.wg-toggle:focus-visible { outline: var(--war-grid-focus-width, 2px) solid var(--wg-focus); outline-offset: 2px; }
.wg-row.wg-context { color: var(--wg-muted); font-style: italic; }
.wg-row.wg-detail:hover { background: var(--wg-bg); }
.wg-row.wg-detail > .wg-cell { padding: 0; align-items: stretch; }
.wg-row.row-halted { opacity: 0.6; font-style: italic; }
.wg-row.wg-anchor { box-shadow: inset 3px 0 0 var(--wg-accent); }
.wg-cell[aria-invalid='true'] { box-shadow: inset 0 0 0 2px var(--wg-danger); }
.wg-cell[aria-invalid='true'] small { color: var(--wg-danger); font-weight: 600; }
.wg-cell.invalid { box-shadow: inset 0 0 0 2px var(--wg-danger); }
.wg-cell.changed { box-shadow: inset 0 -2px 0 var(--wg-danger); }
.wg-editor { all: unset; box-sizing: border-box; inline-size: 100%; block-size: calc(100% - 6px); padding-inline: 6px; border-radius: 4px; background: var(--wg-bg); color: var(--wg-fg); box-shadow: inset 0 0 0 2px var(--wg-accent); font: inherit; }
.wg-cell.num .wg-editor { text-align: end; }
.wg-cell:has(.wg-editor-popup) { overflow: visible; z-index: 4; }
.wg-editor.wg-editor-popup { position: absolute; inset-block-start: 3px; z-index: 5; inline-size: 280px; block-size: 110px; padding: 6px; white-space: pre-wrap; overflow: auto; box-shadow: 0 0 0 2px var(--wg-accent), 0 8px 24px color-mix(in srgb, var(--wg-fg) 30%, transparent); }
.wg-editor.wg-editor-check { all: revert; inline-size: 18px; block-size: 18px; margin: auto; accent-color: var(--wg-accent); }
select.wg-editor { cursor: pointer; }
.wg-head .wg-hcell.wg-grouped { block-size: calc(var(--wg-row-h) + 8px + var(--wg-levels, 1) * 24px); padding-block-start: calc(var(--wg-levels, 1) * 24px + 2px); overflow: visible; }
.wg-caption { padding: 8px var(--war-grid-cell-padding-inline, 12px); font-weight: 650; border-block-end: 1px solid var(--wg-line); }
.wg-hgroup { position: absolute; inset-block-start: 0; inset-inline-end: 0; z-index: 1; box-sizing: border-box; block-size: 24px; line-height: 24px; padding-inline: 8px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: center; font-weight: 600; background: var(--wg-head-bg); border-block-end: 1px solid var(--wg-line); border-inline-end: 1px solid var(--wg-strong-line); }
.wg-frame .wg-hgroup-toggle { margin-inline-start: 6px; padding: 0; inline-size: 18px; block-size: 18px; min-block-size: 0; display: inline-grid; place-items: center; line-height: 1; vertical-align: middle; font: inherit; color: inherit; background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 4px; cursor: pointer; }
.wg-cell[aria-invalid='true'] .wg-editor { box-shadow: inset 0 0 0 2px var(--wg-danger); }
.wg-overlay { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; text-align: center; background: color-mix(in srgb, var(--wg-bg) 82%, transparent); color: var(--wg-fg); font-weight: 600; z-index: 3; }
.wg-server-overlay { align-content: center; gap: 8px; }
.wg-pending .wg-cell::after { content: ''; display: block; inline-size: 60%; block-size: 8px; margin-block: auto; border-radius: 4px; background: var(--wg-line); }
.wg-block-status { position: absolute; inset-block-end: 40px; inset-inline: 0; margin-inline: auto; inline-size: max-content; display: flex; gap: 8px; align-items: center; padding: 4px 12px; border: 1px solid var(--wg-line); border-radius: 999px; background: var(--wg-bg); color: var(--wg-fg); font-size: 12.5px; z-index: 4; }
.wg-block-status[hidden] { display: none; }
.wg-cell.wg-range { background-image: linear-gradient(color-mix(in srgb, var(--wg-accent) 18%, transparent), color-mix(in srgb, var(--wg-accent) 18%, transparent)); }
.wg-cell.wg-fill-corner:not(.pinned) { position: relative; }
.wg-fill-handle { position: absolute; inset-block-end: 0; inset-inline-end: 0; inline-size: var(--war-grid-fill-handle-size, 8px); block-size: var(--war-grid-fill-handle-size, 8px); background: var(--wg-accent); cursor: crosshair; touch-action: none; z-index: 1; }
.wg-cell.wg-fill-preview { box-shadow: inset 0 0 0 1px var(--wg-accent); }
.wg-hcell.wg-range-head { background-image: linear-gradient(color-mix(in srgb, var(--wg-accent) 28%, transparent), color-mix(in srgb, var(--wg-accent) 28%, transparent)); font-weight: 700; }
.wg-server-note { margin: 0; padding: 4px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-head-bg); color: var(--wg-muted); font-size: 12.5px; }
.wg-server-diagnostics { display: grid; grid-template-columns: repeat(5, max-content max-content); gap: 2px 8px; margin: 0; padding: 4px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-head-bg); font-size: 12px; font-variant-numeric: tabular-nums; }
.wg-server-diagnostics dt { color: var(--wg-muted); }
.wg-server-diagnostics dd { margin: 0; }
.wg-retain .wg-server-overlay { background: transparent; inset-block-end: auto; pointer-events: none; place-items: start center; padding: 4px; }
.wg-stale .wg-body { opacity: 0.6; }
.wg-range-edge-top { --wg-et: inset 0 2px 0 var(--wg-accent); }
.wg-range-edge-bottom { --wg-eb: inset 0 -2px 0 var(--wg-accent); }
.wg-range-edge-start { --wg-es: inset 2px 0 0 var(--wg-accent); }
.wg-range-edge-end { --wg-ee: inset -2px 0 0 var(--wg-accent); }
.wg-cell[class*='wg-range-edge-'] { box-shadow: var(--wg-et, 0 0 transparent), var(--wg-eb, 0 0 transparent), var(--wg-es, 0 0 transparent), var(--wg-ee, 0 0 transparent); }
.wg-range-summary { padding: 4px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-head-bg); font-size: 12.5px; text-align: end; font-variant-numeric: tabular-nums; }
.wg-range-summary[hidden] { display: none; }
.wg-server-overlay[hidden] { display: none; }
.wg-server-overlay[role='status'] { pointer-events: none; background: color-mix(in srgb, var(--wg-bg) 55%, transparent); }
.wg-foot { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; padding: 6px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-head-bg); color: var(--wg-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.wg-foot kbd { font: 600 11.5px/1 var(--war-font-family-mono, ui-monospace, monospace); padding: 2px 5px; border: 1px solid var(--wg-line); border-radius: 4px; background: var(--wg-bg); color: var(--wg-fg); }
.wg-groups { overflow: hidden; background: var(--wg-head-bg); border-block-end: 1px solid var(--wg-line); }
.wg-groups-track { display: flex; inline-size: max-content; }
.wg-group { box-sizing: border-box; min-block-size: 34px; padding: 3px 6px; border-inline-end: 1px solid var(--wg-line); overflow: hidden; white-space: nowrap; }
.wg-popup-editor { position: absolute; z-index: 6; display: grid; gap: 6px; padding: 8px; inline-size: max-content; block-size: max-content; max-inline-size: 360px; align-content: start; min-inline-size: 220px; max-block-size: 300px; overflow: auto; background: var(--wg-bg); color: var(--wg-fg); border: 2px solid var(--wg-accent); border-radius: 8px; }
.wg-popup-editor input, .wg-popup-editor select, .wg-popup-editor textarea { font: inherit; color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 4px 8px; }
.wg-popup-editor label { display: inline-flex; gap: 6px; align-items: center; }
.wg-popup-editor input[type='checkbox'], .wg-popup-editor input[type='radio'] { inline-size: auto; margin: 0; }
.wg-popup-editor [role='alert'] { font-weight: 600; }
.wg-btn { font: 600 12px/1.2 inherit; color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 4px 10px; min-block-size: 28px; cursor: pointer; }
.wg-sr-only { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.wg-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 12px; border-block-end: 1px solid var(--wg-line); background: var(--wg-head-bg); color: var(--wg-fg); }
.wg-toolbar input, .wg-toolbar select { font: inherit; color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 4px 8px; }
.wg-status { display: flex; flex-wrap: wrap; gap: 4px 16px; padding: 6px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-head-bg); color: var(--wg-fg); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.wg-issues { padding: 6px 12px; max-block-size: 160px; overflow: auto; border-block-start: 1px solid var(--wg-line); color: var(--wg-fg); font-size: 12.5px; }
.wg-issues p { margin: 0 0 4px; font-weight: 600; }
.wg-issues ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; justify-items: start; }
.wg-changes, .wg-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 6px 12px; border-block-end: 1px solid var(--wg-line); background: var(--wg-head-bg); color: var(--wg-fg); font-size: 12.5px; }
.wg-banner[hidden] { display: none; }
.wg-banner { border-inline-start: 4px solid var(--war-color-danger, Mark); }
.wg-btn:disabled { opacity: 0.55; cursor: default; }
.wg-dialog { padding: 8px 12px; max-block-size: 260px; overflow: auto; border-block-start: 2px solid var(--wg-strong-line); background: var(--wg-bg); color: var(--wg-fg); font-size: 12.5px; }
.wg-dialog fieldset { display: flex; flex-wrap: wrap; gap: 4px 16px; border: 1px solid var(--wg-line); border-radius: 6px; margin-block: 4px; }
.wg-dialog-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-block-start: 6px; }
.wg-frame.wg-has-side { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
.wg-frame.wg-has-side > * { grid-column: 1 / -1; min-inline-size: 0; }
.wg-frame.wg-has-side > .wg-grid { grid-column: 1; }
.wg-frame.wg-has-side > .wg-side { grid-column: 2; }
.wg-frame.wg-has-side:has(> .wg-side-start) { grid-template-columns: auto minmax(0, 1fr); }
.wg-frame.wg-has-side:has(> .wg-side-start) > .wg-grid { grid-column: 2; }
.wg-frame.wg-has-side > .wg-side-start { grid-column: 1; }
.wg-side { display: flex; flex-direction: row-reverse; block-size: 0; min-block-size: 100%; background: var(--wg-head-bg); color: var(--wg-fg); font-size: 12.5px; border-inline-start: 1px solid var(--wg-line); }
.wg-side-start { flex-direction: row; border-inline-start: 0; border-inline-end: 1px solid var(--wg-line); }
.wg-side-tabs { display: flex; flex-direction: column; gap: 2px; padding: 4px 2px; }
.wg-side-tab { writing-mode: vertical-rl; font: 600 12px/1.2 inherit; color: var(--wg-fg); background: transparent; border: 1px solid transparent; border-radius: 6px; padding: 10px 4px; cursor: pointer; }
.wg-side-tab[aria-selected='true'] { background: var(--wg-bg); border-color: var(--wg-strong-line); }
.wg-side-tab:focus-visible, .wg-side-resize:focus-visible, .wg-side-panel:focus-visible { outline: var(--war-grid-focus-width, 2px) solid var(--wg-focus); outline-offset: -2px; }
.wg-side-panel { overflow: auto; padding: 8px; display: flex; flex-direction: column; align-items: stretch; gap: 6px; background: var(--wg-bg); box-sizing: border-box; }
.wg-side-panel input[type='search'], .wg-palette input { font: inherit; color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 4px 8px; inline-size: 100%; box-sizing: border-box; }
.wg-side-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; }
.wg-side-list li { display: flex; align-items: center; gap: 4px; }
.wg-frame .wg-side .wg-side-check, .wg-frame .wg-dialog label { flex: 1; display: flex; flex-direction: row; align-items: center; gap: 4px; min-inline-size: 0; margin: 0; font: inherit; color: inherit; }
.wg-frame .wg-side-panel > .wg-side-check { flex: none; }
.wg-frame .wg-side .wg-side-check input, .wg-frame .wg-dialog label input { display: inline-block; flex: none; inline-size: auto; margin: 0; }
.wg-side-icon { padding: 2px 6px; min-block-size: 24px; }
.wg-side-icon[aria-pressed='true'] { background: var(--wg-selected-bg); color: var(--wg-selected-fg); }
.wg-side-groups { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; border-block-start: 1px solid var(--wg-line); padding-block-start: 6px; }
.wg-side-groups p { margin: 0; inline-size: 100%; font-weight: 600; }
.wg-side-panel details { border-block-end: 1px solid var(--wg-line); padding-block: 4px; }
.wg-side-panel summary { cursor: pointer; font-weight: 600; padding-block: 2px; }
.wg-side-panel details.is-active summary { color: var(--wg-accent); }
.wg-side-resize { inline-size: 5px; cursor: col-resize; background: var(--wg-line); touch-action: none; }
.wg-palette-backdrop { position: fixed; inset: 0; z-index: 1000; background: var(--wg-fg); opacity: 0.25; }
.wg-palette { position: fixed; z-index: 1001; inset-block-start: 15vh; inset-inline: 0; margin-inline: auto; inline-size: min(520px, 92vw); background: var(--wg-bg); color: var(--wg-fg); border: 1px solid var(--wg-strong-line); border-radius: 10px; padding: 8px; box-sizing: border-box; }
.wg-palette ul { margin: 6px 0 0; padding: 0; list-style: none; max-block-size: 50vh; overflow: auto; }
.wg-palette li { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 6px; cursor: pointer; }
.wg-palette li[aria-selected='true'] { background: var(--wg-selected-bg); color: var(--wg-selected-fg); }
.wg-palette li[aria-disabled='true'] { opacity: 0.55; cursor: default; }
.wg-palette-label { flex: 1; }
.wg-palette-meta { color: var(--wg-muted); font-size: 12px; }
.wg-palette li[aria-selected='true'] .wg-palette-meta { color: inherit; }
.wg-palette kbd { font: inherit; border: 1px solid var(--wg-line); border-radius: 4px; padding: 0 4px; }
.wg-cell.is-dirty { background-image: linear-gradient(225deg, var(--war-color-primary, Highlight) 6px, transparent 6px); }
.wg-cell.is-added { font-weight: 600; background-image: linear-gradient(225deg, var(--war-color-success, Highlight) 6px, transparent 6px); }
.wg-cell.is-syncing { font-style: italic; opacity: 0.7; }
.wg-cell.is-failed { box-shadow: inset 0 0 0 2px var(--war-color-danger, Mark); }
.wg-cell.is-conflict { box-shadow: inset 0 0 0 2px var(--war-color-warning, Mark); }
.wg-cell.is-invalid { box-shadow: inset 0 0 0 2px var(--war-color-danger, Mark); text-decoration: underline wavy; }
.wg-cell.is-warning { box-shadow: inset 0 0 0 1px var(--war-color-warning, CanvasText); text-decoration: underline dotted; }
.wg-cell.is-pending { opacity: 0.6; }
.wg-menu { position: absolute; inset-block-start: 40px; inset-inline-start: 12px; z-index: 5; display: grid; gap: 4px; padding: 8px; max-block-size: 260px; overflow: auto; min-inline-size: 200px; background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 10px; }
.wg-cell.is-editable { background: color-mix(in srgb, var(--war-cell-editable-bg, var(--wg-accent)) 8%, transparent); }
.wg-cell.is-readonly { background: color-mix(in srgb, var(--war-cell-readonly-bg, var(--wg-muted)) 14%, transparent); }
.wg-cell.is-dirty { box-shadow: inset 3px 0 0 var(--wg-accent); }
.wg-cell.is-deleted { text-decoration: line-through; opacity: 0.6; }
.wg-paged .wg-foot > :first-child { visibility: hidden; }
.wg-paged .wg-foot:has(> [hidden]) { display: none; }
.wg-pager nav { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 12px; border-block-start: 1px solid var(--wg-line); background: var(--wg-bg); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.wg-pager button { font: 600 12px/1.2 var(--war-grid-font-family, var(--war-font-family, system-ui, sans-serif)); color: var(--wg-fg); background: var(--wg-bg); border: 1px solid var(--wg-strong-line); border-radius: 6px; padding: 4px 10px; min-block-size: 28px; cursor: pointer; }
.wg-pager button:hover:not([aria-disabled='true']) { border-color: var(--wg-accent); background: var(--wg-hover); }
.wg-pager button[aria-disabled='true'] { opacity: 0.5; cursor: not-allowed; }
.wg-pager button:focus-visible, .wg-extras :focus-visible { outline: var(--war-grid-focus-width, 2px) solid var(--wg-focus); outline-offset: 1px; }
.wg-pager [role='status'] { margin-inline-start: auto; color: var(--wg-muted); }
.wg-target-minimum .wg-cell, .wg-target-minimum .wg-hcell { min-block-size: 24px; min-inline-size: 24px; }
.wg-target-large .wg-cell, .wg-target-large .wg-hcell { min-block-size: 44px; min-inline-size: 44px; }
.wg-help { position: absolute; inset-block-start: 12%; inset-inline: 12%; z-index: 5; padding: 16px; border: 1px solid var(--wg-strong-line); border-radius: 8px; background: var(--wg-bg); color: var(--wg-fg); max-block-size: 76%; overflow: auto; }
.wg-help h2 { margin: 0 0 8px; font-size: 1.1em; }
.wg-help dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 0 0 12px; }
.wg-help dt, .wg-help dd { margin: 0; }
.wg-help button { min-block-size: 28px; }
.wg-help :focus-visible { outline: var(--war-grid-focus-width, 2px) solid var(--wg-focus); outline-offset: 1px; }
@media (prefers-reduced-motion: no-preference) { .wg-row { transition: background-color var(--war-motion-duration-fast, 80ms) var(--war-motion-easing-standard, linear); } }
[data-war-motion='full'] .wg-row { transition: background-color var(--war-motion-duration-fast, 80ms) var(--war-motion-easing-standard, linear); }
[data-war-motion='reduced'] .wg-row { transition: none; }
@media (forced-colors: active) {
  .wg-row[aria-selected='true'] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  .wg-cell:focus-visible, .wg-hcell:focus-visible { outline-color: CanvasText; }
}
`;

const marker = 'data-war-grid-view';
const injected = new WeakSet<Node>();

export interface GridViewStyleOptions {
  /** Nonce for the injected `<style>`, for pages with a strict Content Security Policy. */
  readonly nonce?: string;
}

/**
 * Adds the renderer stylesheet once to the tree that owns `node`: its shadow
 * root when the grid lives inside one, otherwise the document head.
 */
export function ensureGridViewStyles(
  node: Node,
  options: GridViewStyleOptions = {},
): void {
  const doc = node.ownerDocument ?? (node as Document);
  const root = node.getRootNode();
  const inShadow =
    typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot;
  const scope: ParentNode & Node = inShadow ? root : doc;
  if (injected.has(scope)) return;
  injected.add(scope);
  if (scope.querySelector(`style[${marker}]`)) return;
  const style = doc.createElement('style');
  style.setAttribute(marker, '');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = gridViewCss;
  (inShadow ? root : doc.head).append(style);
}
