/**
 * Stylesheet of the chrome around a WarGrid example: status bar, toolbar and
 * state panel. The grid itself is drawn and styled by the package
 * (`mountGridView` in @warlockcode/warui-core), not here.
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
  --wgd-font: 13.5px/1.35 var(--war-font-family, system-ui, sans-serif);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  color: var(--wgd-fg);
  font: var(--wgd-font);
  min-inline-size: 0;
}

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
.wgd :focus-visible:not(.wg-cell, .wg-hcell) { outline: 2px solid var(--wgd-focus); outline-offset: 2px; }

/* popup editors drawn by the editing examples */
.wgd-editor { position: absolute; z-index: 6; display: grid; gap: 6px; padding: 8px; inline-size: max-content; block-size: max-content; max-inline-size: 360px; align-content: start; min-inline-size: 220px; max-block-size: 300px; overflow: auto; background: var(--wgd-bg); color: var(--wgd-fg); border: 2px solid var(--wgd-focus); border-radius: 8px; }
.wgd-editor input, .wgd-editor select, .wgd-editor textarea { font: inherit; color: var(--wgd-fg); background: var(--wgd-bg); border: 1px solid var(--wgd-strong-line); border-radius: 6px; padding: 4px 8px; }
.wgd .wgd-editor label { display: inline-flex; gap: 6px; align-items: center; }
.wgd .wgd-editor input[type='checkbox'], .wgd .wgd-editor input[type='radio'] { inline-size: auto; margin: 0; }
.wgd-editor [role='alert'] { color: var(--wgd-danger); font-weight: 600; }
.wgd [hidden] { display: none !important; }

/* state and log panel next to the table */
.wgd-panel { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.wgd-panel:empty { display: none; }
.wgd-box { border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); padding: 10px 12px; display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); align-content: start; min-inline-size: 0; }
.wgd-box > h3 { margin: 0; font: 650 12px/1.4 var(--war-font-family, system-ui, sans-serif); letter-spacing: 0.06em; text-transform: uppercase; color: var(--wgd-muted); }
.wgd-box output, .wgd-box .wgd-value { display: block; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.wgd-box pre { margin: 0; max-block-size: 220px; overflow: auto; font: 12px/1.5 var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace); background: var(--wgd-zebra); border-radius: 6px; padding: 8px 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
.wgd-box ul, .wgd-box ol { margin: 0; padding-inline-start: 18px; display: grid; gap: 2px; }
.wgd-log { max-block-size: 180px; overflow: auto; font: 12px/1.5 var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, monospace); }
.wgd .wgd-log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
.wgd-log li { padding: 2px 6px; border-radius: 4px; }
.wgd-log li:nth-child(even) { background: var(--wgd-zebra); }
.wgd .wgd-box label { display: inline-flex; gap: 6px; align-items: center; }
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
