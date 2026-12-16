/** PIVO-A07-F13: cell tooltips for pointer and keyboard focus. */
import { css, html, nothing } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';
import type { WarPivotGridCellTarget } from '../pivot-interact.js';

interface State {
  tip?: { text: string; x: number; y: number };
  timer?: ReturnType<typeof setTimeout>;
}
const states = new WeakMap<WarPivotGrid, State>();

function state(host: WarPivotGrid): State {
  let s = states.get(host);
  if (!s) {
    s = {};
    states.set(host, s);
  }
  return s;
}

export function show(
  host: WarPivotGrid,
  target: WarPivotGridCellTarget,
  x: number,
  y: number,
  notify: (detail: { target: WarPivotGridCellTarget; text: string }) => boolean,
): void {
  const o = host.tooltip;
  if (!o?.enabled) return;
  const s = state(host);
  clearTimeout(s.timer);
  s.timer = setTimeout(() => {
    let text = o.template ? o.template(target) : `${target.formatted ?? ''}`;
    if (
      o.showRecordCount &&
      (target.area === 'data' || target.area === 'total')
    )
      text += ` (${host.getCellRecords(target.rowPath, target.colPath).length} records)`;
    const detail = { target, text };
    if (!notify(detail)) return;
    s.tip = { text: detail.text, x, y };
    host.requestUpdate();
  }, o.showDelay ?? 0);
}

export function hide(host: WarPivotGrid): void {
  const s = state(host);
  clearTimeout(s.timer);
  if (!s.tip) return;
  s.timer = setTimeout(() => {
    s.tip = undefined;
    host.requestUpdate();
  }, host.tooltip?.hideDelay ?? 0);
}

export function clear(host: WarPivotGrid): void {
  const s = state(host);
  if (s.tip) {
    s.tip = undefined;
    host.requestUpdate();
  }
}

export function render(host: WarPivotGrid) {
  const tip = states.get(host)?.tip;
  // prettier-ignore
  return tip ? html`<div class="tip" role="tooltip" data-x=${tip.x} data-y=${tip.y}>${tip.text}</div>` : nothing;
}

export const styles = css`
  .tip {
    position: fixed;
    z-index: 30;
    padding: 0.25rem 0.5rem;
    background: var(--_text);
    color: var(--_surface);
    border-radius: 0.25rem;
    inset-block-end: 1rem;
    inset-inline-start: 1rem;
  }
`;
