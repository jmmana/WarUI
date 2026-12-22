/** The value field configuration dialog. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGridValue } from './pivot-engine.js';
import type { PivotShowAsMode } from './pivot-show-as-types.js';

export interface ValueDialogProps {
  id: string;
  title: string;
  config: WarPivotGridValue;
  aggregates: readonly { name: string; label: string }[];
  modes: readonly string[];
  error: string | undefined;
  onChange(patch: Partial<WarPivotGridValue>): void;
  onApply(): void;
  onCancel(): void;
}

const MODE_LABELS: Record<string, string> = {
  none: 'No calculation',
  percentOfGrandTotal: '% of grand total',
  percentOfRowTotal: '% of row total',
  percentOfColumnTotal: '% of column total',
  percentOfParentRowTotal: '% of parent row total',
  percentOfParentColumnTotal: '% of parent column total',
  percentOfParentTotal: '% of parent total',
  differenceFrom: 'Difference from',
  percentDifferenceFrom: '% difference from',
  runningTotal: 'Running total',
  percentRunningTotal: '% running total',
  rankAscending: 'Rank, smallest to largest',
  rankDescending: 'Rank, largest to smallest',
  index: 'Index',
};

/** Handles Escape and the Tab focus trap of the value dialog. */
function handleValueDialogKeydown(p: ValueDialogProps, e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    e.stopPropagation();
    p.onCancel();
  } else if (e.key === 'Tab') {
    const root = (
      e.currentTarget as HTMLElement
    ).querySelectorAll<HTMLElement>('select,input,button');
    const first = root[0];
    const last = root[root.length - 1];
    const active = (
      e.currentTarget as HTMLElement
    ).getRootNode() as ShadowRoot;
    if (e.shiftKey && active.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && active.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  }
}

/** Renders the aggregate and show-values-as selects. */
function renderValueSelects(p: ValueDialogProps, mode: PivotShowAsMode): TemplateResult {
  return html`<label
      >Aggregate
      <select
        data-field="aggregate"
        @change=${(e: Event) =>
          p.onChange({ aggregate: (e.target as HTMLSelectElement).value })}
      >
        ${p.aggregates.map(
          (a) =>
            html`<option
              value=${a.name}
              ?selected=${(p.config.aggregate ?? 'sum') === a.name}
            >
              ${a.label}
            </option>`,
        )}
      </select></label
    >
    <label
      >Show values as
      <select
        data-field="showValuesAs"
        @change=${(e: Event) =>
          p.onChange({
            showValuesAs: {
              ...p.config.showValuesAs,
              mode: (e.target as HTMLSelectElement).value as 'none',
            },
          })}
      >
        ${p.modes.map(
          (m) =>
            html`<option value=${m} ?selected=${m === mode}>
              ${MODE_LABELS[m] ?? m}
            </option>`,
        )}
      </select></label
    >`;
}

/** Renders the caption and decimals inputs. */
function renderValueInputs(p: ValueDialogProps, mode: PivotShowAsMode): TemplateResult {
  return html`<label
      >Caption
      <input
        data-field="caption"
        type="text"
        .value=${p.config.caption ?? ''}
        @input=${(e: Event) =>
          p.onChange({ caption: (e.target as HTMLInputElement).value })}
    /></label>
    <label
      >Decimals
      <input
        data-field="decimals"
        type="number"
        min="0"
        max="10"
        .value=${String(p.config.showValuesAs?.format?.decimals ?? '')}
        @input=${(e: Event) =>
          p.onChange({
            showValuesAs: {
              mode,
              ...p.config.showValuesAs,
              format: {
                decimals: Number((e.target as HTMLInputElement).value),
              },
            },
          })}
    /></label>`;
}

/** Renders the value field configuration dialog. */
export function renderValueDialog(p: ValueDialogProps): TemplateResult {
  const mode = p.config.showValuesAs?.mode ?? 'none';
  return html`<div
    class="value-dialog"
    part="value-dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vd-title"
    data-id=${p.id}
    @keydown=${(e: KeyboardEvent) => handleValueDialogKeydown(p, e)}
  >
    <h2 id="vd-title">${p.title}</h2>
    ${renderValueSelects(p, mode)}
    ${renderValueInputs(p, mode)}
    ${
      p.error
        ? html`<p class="error" role="alert" aria-live="assertive">
            ${p.error}
          </p>`
        : nothing
    }
    <div class="actions">
      <button type="button" data-action="apply" @click=${() => p.onApply()}>
        Apply
      </button>
      <button type="button" data-action="cancel" @click=${() => p.onCancel()}>
        Cancel
      </button>
    </div>
  </div>`;
}
