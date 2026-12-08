/**
 * Stylesheet of the WarGrid demo surface. Every color comes from a WarUI token
 * (--war-grid-* first, then the global --war-color-*), so the portal's light,
 * dark and high-contrast themes, its density and its direction apply unchanged.
 */
export const demoCss = /* css */ `
.wgd {
  --wgd-bg: var(--war-grid-bg, var(--war-color-surface, #ffffff));
  --wgd-fg: var(--war-grid-fg, var(--war-color-on-surface, #1f2937));
  --wgd-line: var(--war-color-border-subtle, #cbd5e1);
  --wgd-strong-line: var(--war-color-border, #64748b);
  --wgd-head-bg: var(--war-grid-header-bg, color-mix(in srgb, var(--wgd-fg) 6%, var(--wgd-bg)));
  --wgd-head-fg: var(--war-grid-header-fg, var(--wgd-fg));
  --wgd-zebra: color-mix(in srgb, var(--wgd-fg) 4%, var(--wgd-bg));
  --wgd-hover: color-mix(in srgb, var(--war-color-primary, #1d4ed8) 10%, var(--wgd-bg));
  --wgd-selected-bg: var(--war-color-primary-container, #dbeafe);
  --wgd-selected-fg: var(--war-color-on-primary-container, #1e3a8a);
  --wgd-accent: var(--war-color-primary, #1d4ed8);
  --wgd-on-accent: var(--war-color-on-primary, #ffffff);
  --wgd-focus: var(--war-grid-focus-ring, var(--war-color-focus-ring, #1d4ed8));
  --wgd-muted: color-mix(in srgb, var(--wgd-fg) 72%, var(--wgd-bg));
  --wgd-danger: var(--war-color-danger, #991b1b);
  --wgd-row-h: 34px;
  --wgd-font: 13.5px/1.35 var(--war-font-family, system-ui, sans-serif);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  color: var(--wgd-fg);
  font: var(--wgd-font);
  min-inline-size: 0;
}
[data-war-density='compact'] .wgd { --wgd-row-h: 28px; }
[data-war-density='comfortable'] .wgd { --wgd-row-h: 42px; }

/* status bar: "Data Length: 500", "Last Cell Edited: ..." */
.wgd-status:empty { display: none; }
.wgd-status { display: flex; flex-wrap: wrap; gap: 4px 18px; align-items: baseline; font-size: 13.5px; }
.wgd-stat { display: inline-flex; gap: 6px; align-items: baseline; min-inline-size: 0; }
.wgd-stat > span { font-weight: 650; }
.wgd-stat output { font-variant-numeric: tabular-nums; color: var(--wgd-fg); overflow-wrap: anywhere; }

/* toolbar for the feature's own actions. Selectors start with .wgd so page styles
   (for example the portal's ".stage label { display: grid }") do not reshape the controls. */
.wgd .wgd-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.wgd .wgd-toolbar:empty { display: none; }
.wgd .wgd-btn,
.wgd .wgd-field select,
.wgd .wgd-field input:not([type='checkbox'], [type='radio'], [type='range']),
.wgd .wgd-panel textarea {
  font: 600 13px/1.2 var(--war-font-family, system-ui, sans-serif);
  color: var(--wgd-fg);
  background: var(--wgd-bg);
  border: 1px solid var(--wgd-strong-line);
  border-radius: 8px;
  padding: 7px 12px;
  min-block-size: 34px;
  margin: 0;
}
.wgd .wgd-btn { cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.wgd .wgd-btn:hover:not(:disabled) { border-color: var(--wgd-accent); background: var(--wgd-hover); }
.wgd .wgd-btn[aria-pressed='true'], .wgd .wgd-btn.primary { background: var(--wgd-accent); border-color: var(--wgd-accent); color: var(--wgd-on-accent); }
.wgd .wgd-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.wgd .wgd-field { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 13px; }
.wgd .wgd-field input:not([type='checkbox'], [type='radio'], [type='range']), .wgd .wgd-field select { font-weight: 500; padding-block: 6px; }
.wgd .wgd-field input[type='checkbox'], .wgd .wgd-field input[type='radio'], .wgd .wgd-field input[type='range'], .wgd .wgd-box input { accent-color: var(--wgd-accent); margin: 0; }
.wgd .wgd-panel textarea { font: 12.5px/1.5 var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace); inline-size: 100%; min-block-size: 96px; resize: vertical; }
.wgd :focus-visible { outline: 2px solid var(--wgd-focus); outline-offset: 2px; }

/* the grid */
.wgd-frame { position: relative; border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); overflow: hidden; }
.wgd-grid { position: relative; overflow: auto; block-size: var(--wgd-height, 360px); background: var(--wgd-bg); overscroll-behavior: contain; scrollbar-color: var(--wgd-strong-line) transparent; }
.wgd-head { position: sticky; inset-block-start: 0; z-index: 2; display: flex; min-inline-size: 100%; inline-size: max-content; background: var(--wgd-head-bg); color: var(--wgd-head-fg); border-block-end: 1px solid var(--wgd-strong-line); }
.wgd-body { position: relative; min-inline-size: 100%; }
.wgd-pinned-rows { position: sticky; z-index: 1; min-inline-size: 100%; background: var(--wgd-bg); }
.wgd-pinned-top { border-block-end: 2px solid var(--wgd-strong-line); }
.wgd-pinned-bottom { inset-block-end: 0; border-block-start: 2px solid var(--wgd-strong-line); font-weight: 600; }
.wgd-row.wgd-pinned-row { position: static; }
.wgd-row { position: absolute; inset-inline-start: 0; display: flex; min-inline-size: 100%; block-size: var(--wgd-row-h); background: var(--wgd-bg); }
.wgd-row.even { background: var(--wgd-zebra); }
.wgd-row:hover { background: var(--wgd-hover); }
.wgd-row[aria-selected='true'] { background: var(--wgd-selected-bg); color: var(--wgd-selected-fg); }
.wgd-cell, .wgd-hcell {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-inline: 10px;
  overflow: hidden;
  white-space: nowrap;
  border-inline-end: 1px solid var(--wgd-line);
  box-sizing: border-box;
}
.wgd-cell > .wgd-text { overflow: hidden; text-overflow: ellipsis; min-inline-size: 0; }
.wgd-cell.num { justify-content: flex-end; font-variant-numeric: tabular-nums; }
.wgd-cell.fill, .wgd-hcell.fill { flex: 1 0 0; border-inline-end: 0; padding: 0; }
.wgd-hcell { block-size: calc(var(--wgd-row-h) + 6px); font-weight: 650; cursor: default; user-select: none; }
.wgd-hcell.sortable { cursor: pointer; }
.wgd-hcell.has-extras { flex-direction: column; align-items: stretch; justify-content: center; gap: 4px; block-size: auto; min-block-size: calc(var(--wgd-row-h) + 6px); padding-block: 4px; overflow: visible; }
.wgd-hcell.has-extras > .wgd-label { align-self: flex-start; }
.wgd-extras { display: flex; align-items: center; gap: 4px; font-weight: 400; position: relative; min-inline-size: 0; }
.wgd .wgd-extras input, .wgd .wgd-extras select, .wgd .wgd-extras button { font: 500 12px/1.2 var(--war-font-family, system-ui, sans-serif); color: var(--wgd-fg); background: var(--wgd-bg); border: 1px solid var(--wgd-strong-line); border-radius: 6px; padding: 3px 8px; min-block-size: 26px; min-inline-size: 0; margin: 0; }
.wgd .wgd-extras input { flex: 1; inline-size: 100%; }
.wgd-cell.pinned, .wgd-hcell.pinned { position: sticky; z-index: 1; background: inherit; }
.wgd-cell.pinned-left, .wgd-hcell.pinned-left { border-inline-end: 2px solid var(--wgd-strong-line); }
.wgd-cell.pinned-right, .wgd-hcell.pinned-right { border-inline-start: 2px solid var(--wgd-strong-line); }
.wgd-hcell.sortable:hover { background: color-mix(in srgb, var(--wgd-fg) 6%, var(--wgd-head-bg)); }
.wgd-hcell .wgd-label { overflow: hidden; text-overflow: ellipsis; min-inline-size: 0; }
.wgd-sort { display: inline-flex; align-items: center; gap: 1px; color: var(--wgd-accent); font-size: 11px; margin-inline-start: auto; }
.wgd-hcell:not([aria-sort]) .wgd-sort, .wgd-hcell[aria-sort='none'] .wgd-sort { color: var(--wgd-muted); opacity: 0.7; }
.wgd-sort svg { inline-size: 12px; block-size: 12px; }
.wgd-edit-mark { inline-size: 12px; block-size: 12px; color: var(--wgd-muted); flex: none; }
.wgd-resize { position: absolute; inset-block: 0; inset-inline-end: -4px; inline-size: 8px; cursor: col-resize; z-index: 1; touch-action: none; }
.wgd-resize::after { content: ''; position: absolute; inset-block: 25%; inset-inline-start: 3px; inline-size: 2px; border-radius: 2px; background: transparent; }
.wgd-hcell:hover .wgd-resize::after, .wgd-resize.active::after { background: var(--wgd-accent); }
.wgd-cell:focus, .wgd-hcell:focus { outline: none; }
.wgd-cell:focus-visible, .wgd-hcell:focus-visible, .wgd-cell.active:focus-within { outline: 2px solid var(--wgd-focus); outline-offset: -2px; }
.wgd-cell.is-positive { color: var(--war-color-success, #166534); font-weight: 600; }
.wgd-cell.is-negative { color: var(--wgd-danger); font-weight: 600; }
.wgd-cell.is-crash { background: color-mix(in srgb, var(--wgd-danger) 18%, transparent); }
.wgd-row.wgd-group, .wgd-row.wgd-total, .wgd-row.wgd-footer { font-weight: 600; }
.wgd-toggle { border: 0; background: transparent; color: inherit; cursor: pointer; padding: 0 2px; font: inherit; }
.wgd-row.wgd-context { color: var(--wgd-muted, inherit); font-style: italic; }
.wgd-row.wgd-detail:hover { background: var(--wgd-bg); }
.wgd-row.wgd-detail > .wgd-cell { padding: 0; align-items: stretch; }
.wgd-row.row-halted { opacity: 0.6; font-style: italic; }
.wgd-row.wgd-anchor { box-shadow: inset 3px 0 0 var(--wgd-accent); }
.wgd-cell[aria-invalid='true'] { box-shadow: inset 0 0 0 2px var(--wgd-danger); }
.wgd-cell[aria-invalid='true'] small { color: var(--wgd-danger); font-weight: 600; }
.wgd-cell.invalid { box-shadow: inset 0 0 0 2px var(--wgd-danger); }
.wgd-cell.changed { box-shadow: inset 0 -2px 0 var(--wgd-danger); }
.wgd-editor { all: unset; box-sizing: border-box; inline-size: 100%; block-size: calc(100% - 6px); padding-inline: 6px; border-radius: 4px; background: var(--wgd-bg); color: var(--wgd-fg); box-shadow: inset 0 0 0 2px var(--wgd-accent); font: inherit; }
.wgd-cell.num .wgd-editor { text-align: end; }
.wgd-cell[aria-invalid='true'] .wgd-editor { box-shadow: inset 0 0 0 2px var(--wgd-danger); }
.wgd-overlay { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; text-align: center; background: color-mix(in srgb, var(--wgd-bg) 82%, transparent); color: var(--wgd-fg); font-weight: 600; z-index: 3; }
.wgd-overlay[hidden] { display: none; }
.wgd [hidden] { display: none !important; }
.wgd-foot { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; padding: 6px 12px; border-block-start: 1px solid var(--wgd-line); background: var(--wgd-head-bg); color: var(--wgd-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.wgd-foot kbd { font: 600 11.5px/1 var(--war-font-family-mono, ui-monospace, monospace); padding: 2px 5px; border: 1px solid var(--wgd-line); border-radius: 4px; background: var(--wgd-bg); color: var(--wgd-fg); }

.wgd-groups { overflow: hidden; background: var(--wgd-head-bg); border-block-end: 1px solid var(--wgd-line); }
.wgd-groups-track { display: flex; inline-size: max-content; }
.wgd-group { box-sizing: border-box; min-block-size: 34px; padding: 3px 6px; border-inline-end: 1px solid var(--wgd-line); overflow: hidden; white-space: nowrap; }
.wgd-menu { position: absolute; inset-block-start: 40px; inset-inline-start: 12px; z-index: 5; display: grid; gap: 4px; padding: 8px; max-block-size: 260px; overflow: auto; min-inline-size: 200px; background: var(--wgd-bg); border: 1px solid var(--wgd-strong-line); border-radius: 10px; }
.wgd-editor { position: absolute; z-index: 6; display: grid; gap: 6px; padding: 8px; inline-size: max-content; block-size: max-content; max-inline-size: 360px; align-content: start; min-inline-size: 220px; max-block-size: 300px; overflow: auto; background: var(--wgd-bg); color: var(--wgd-fg); border: 2px solid var(--wgd-focus); border-radius: 8px; }
.wgd-editor input, .wgd-editor select, .wgd-editor textarea { font: inherit; color: var(--wgd-fg); background: var(--wgd-bg); border: 1px solid var(--wgd-strong-line); border-radius: 6px; padding: 4px 8px; }
.wgd .wgd-editor label { display: inline-flex; gap: 6px; align-items: center; }
.wgd .wgd-editor input[type='checkbox'], .wgd .wgd-editor input[type='radio'] { inline-size: auto; margin: 0; }
.wgd-editor [role='alert'] { color: var(--wgd-danger); font-weight: 600; }
.wgd-cell.is-editable { background: color-mix(in srgb, var(--war-cell-editable-bg, var(--wgd-accent)) 8%, transparent); }
.wgd-cell.is-readonly { background: color-mix(in srgb, var(--war-cell-readonly-bg, var(--wgd-muted)) 14%, transparent); }
.wgd-cell.is-dirty { box-shadow: inset 3px 0 0 var(--wgd-accent); }
.wgd-cell.is-deleted { text-decoration: line-through; opacity: 0.6; }

/* state and log panel next to the table */
.wgd-panel { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.wgd-panel:empty { display: none; }
.wgd-box { border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); padding: 10px 12px; display: grid; gap: 8px; align-content: start; min-inline-size: 0; }
.wgd-box > h3 { margin: 0; font: 650 12px/1.4 var(--war-font-family, system-ui, sans-serif); letter-spacing: 0.06em; text-transform: uppercase; color: var(--wgd-muted); }
.wgd-box output, .wgd-box .wgd-value { display: block; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.wgd-box pre { margin: 0; max-block-size: 220px; overflow: auto; font: 12px/1.5 var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace); background: var(--wgd-zebra); border-radius: 6px; padding: 8px 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
.wgd-box ul, .wgd-box ol { margin: 0; padding-inline-start: 18px; display: grid; gap: 2px; }
.wgd-log { max-block-size: 180px; overflow: auto; font: 12px/1.5 var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace); }
.wgd .wgd-log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
.wgd-log li { padding: 2px 6px; border-radius: 4px; }
.wgd-log li:nth-child(even) { background: var(--wgd-zebra); }
.wgd .wgd-box label { display: inline-flex; gap: 6px; align-items: center; }
@media (prefers-reduced-motion: no-preference) { .wgd-row { transition: background-color 80ms linear; } }
@media (forced-colors: active) {
  .wgd-row[aria-selected='true'] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  .wgd-cell:focus-visible, .wgd-hcell:focus-visible { outline-color: CanvasText; }
}
`;

const injected = new WeakSet<Document>();

/** Adds the demo stylesheet to a document once. */
export function ensureDemoStyles(doc: Document): void {
  if (injected.has(doc) || doc.querySelector('style[data-wgd]')) {
    injected.add(doc);
    return;
  }
  const style = doc.createElement('style');
  style.dataset.wgd = '';
  style.textContent = demoCss;
  doc.head.append(style);
  injected.add(doc);
}
