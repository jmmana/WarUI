/** PIVO-A03-F20: value field settings dialog. */
import { css, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';
import { renderValueDialog } from '../pivot-value-dialog.js';

export function render(
  host: WarPivotGrid,
  names: readonly { name: string; label: string }[],
): TemplateResult | typeof nothing {
  const dlg = host.dialog;
  if (!dlg) return nothing;
  const base = host.getValueField(dlg.id);
  if (!base) return nothing;
  const config = { ...base, ...dlg.draft };
  return renderValueDialog({
    id: dlg.id,
    title: `Value field settings: ${base.caption ?? base.field}`,
    config,
    aggregates: names,
    modes: [
      'none',
      'percentOfGrandTotal',
      'percentOfRowTotal',
      'percentOfColumnTotal',
      'percentOfParentRowTotal',
      'percentOfParentColumnTotal',
      'percentOfParentTotal',
      'differenceFrom',
      'percentDifferenceFrom',
      'runningTotal',
      'percentRunningTotal',
      'rankAscending',
      'rankDescending',
      'index',
    ],
    error: dlg.error,
    onChange: (patch) => {
      host.dialog = { ...dlg, draft: { ...dlg.draft, ...patch } };
    },
    onApply: () => {
      if (host.setValueField(dlg.id, dlg.draft)) host.closeValueFieldDialog();
      else
        host.dialog = {
          ...dlg,
          error: 'The change was rejected',
        };
    },
    onCancel: () => host.closeValueFieldDialog(),
  });
}

export const styles = css`
  .value-dialog {
    position: fixed;
    inset-block-start: 20%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(24rem, 90vw);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: 0.5rem;
    z-index: 10;
  }
  .value-dialog label {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }
`;
