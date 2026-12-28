/** The mark of a row the source changed too, and the two ways out. */
import { html, nothing } from 'lit';
import { formatChange } from './change-text.js';
import { applySourceResolution, getClash } from './source-update.js';
import { focusProperty, type GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';

/** Nothing for a row without an open conflict. */
export function renderSourceConflict(
  context: GridContext,
  row: PropertyRow,
): unknown {
  const clash = getClash(context.host, row.path.join('.'));
  if (!clash) return nothing;
  const local = formatChange(context, row.path, clash.local);
  const remote = formatChange(context, row.path, clash.remote);
  // The buttons go with the conflict: the focus stays on the row.
  const resolve = (side: 'local' | 'remote') => {
    applySourceResolution(context, [...row.path], side);
    void focusProperty(context, [...row.path]);
  };
  return html`<div part="source-conflict">
    <span aria-hidden="true">⚠</span>
    <span
      >${context.text('propertyGridSourceConflict', { value: remote })}</span
    >
    <button type="button" part="keep-local" @click=${() => resolve('local')}>
      ${context.text('propertyGridKeepMine', { value: local })}
    </button>
    <button type="button" part="take-remote" @click=${() => resolve('remote')}>
      ${context.text('propertyGridTakeTheirs', { value: remote })}
    </button>
  </div>`;
}
