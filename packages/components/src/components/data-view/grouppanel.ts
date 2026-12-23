import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import { msg } from './paging-state.js';
import type { WarDataViewGroupOptions } from './grouping.js';
import type { WarDataViewGroupBy, WarDataViewGroupSpec } from './types.js';

export interface WarDataViewGroupableField {
  field: string;
  label?: string;
}
export interface WarDataViewGroupPanelConfig {
  position?: 'top' | 'bottom';
  /** Restricts the offered fields; defaults to groupableFields. */
  fields?: string[];
}
export interface WarDataViewGroupByChange {
  groupBy: WarDataViewGroupSpec[];
  source: 'panel';
}

interface PanelHost {
  groupBy?: WarDataViewGroupBy;
  groupOptions?: WarDataViewGroupOptions;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

type GetText = (key: string, fallback: string, params?: Record<string, string>) => string;

const listOf = (by: WarDataViewGroupBy | undefined): WarDataViewGroupSpec[] =>
  by == null || by === '' ? [] : Array.isArray(by) ? [...by] : [by];

/** Chips for the active grouping plus a menu of the remaining groupable fields. */
export function renderGroupPanel(
  host: PanelHost,
): TemplateResult | typeof nothing {
  const options = host.groupOptions;
  const panel = options?.groupPanel;
  if (!panel) return nothing;
  const config = panel === true ? {} : panel;
  const all = options?.groupableFields ?? [];
  const allowed = config.fields
    ? all.filter((f) => config.fields!.includes(f.field))
    : all;
  const active = listOf(host.groupBy);
  // Attributes carry no direction marks: a label reads as it did before translation.
  const getText: GetText = (key, fallback, params) =>
    msg(host as never, key, fallback, params).replace(/[\u2066-\u2069]/g, '');
  const labelOf = (spec: WarDataViewGroupSpec): string =>
    typeof spec === 'function'
      ? getText('group.custom', 'Custom')
      : (all.find((f) => f.field === spec)?.label ?? spec);
  const commit = (next: WarDataViewGroupSpec[]): void => {
    host.groupBy = next.length ? next : undefined;
    host.emit('group-by-change', { groupBy: next, source: 'panel' });
    host.requestUpdate();
  };
  const move = (index: number, delta: number): void => {
    const next = [...active];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    commit(next);
  };
  return applyRenderGroupPanelForRenderGroupPanel(config, active, move, labelOf, commit, allowed, getText);
}

registerDataViewFeatures({ renderGroupPanel });

/** Applies render group panel for render group panel for renderGroupPanel. */
function applyRenderGroupPanelForRenderGroupPanel(config: WarDataViewGroupPanelConfig, active: WarDataViewGroupSpec[], move: (index: number, delta: number) => void, labelOf: (spec: WarDataViewGroupSpec) => string, commit: (next: WarDataViewGroupSpec[]) => void, allowed: WarDataViewGroupableField[], getText: GetText) {
  return html`<div
    part="group-panel"
    role="group"
    aria-label=${getText('group.by', 'Group by')}
    data-position=${config.position ?? 'top'}
  >
    <ul part="group-chips">
      ${applyRenderGroupPanel(active, move, labelOf, commit, getText)}
    </ul>
    <select
      part="group-add"
      aria-label=${getText('group.addField', 'Add group field')}
      @change=${(event: Event) => {
      const select = event.target as HTMLSelectElement;
      if (select.value) commit([...active, select.value]);
      select.value = '';
    } }
    >
      <option value="">${getText('group.addOption', 'Add field')}</option>
      ${allowed.map(
      (f) => html`<option value=${f.field} ?disabled=${active.includes(f.field)}>
            ${f.label ?? f.field}
          </option>`
    )}
    </select>
  </div>`;
}

/** Applies render group panel for renderGroupPanel. */
function applyRenderGroupPanel(active: WarDataViewGroupSpec[], move: (index: number, delta: number) => void, labelOf: (spec: WarDataViewGroupSpec) => string, commit: (next: WarDataViewGroupSpec[]) => void, getText: GetText) {
  return active.map(
    (spec, index) => html`<li
            part="group-chip"
            tabindex="0"
            @keydown=${(event: KeyboardEvent) => {
        if (!event.altKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(index, event.key === 'ArrowLeft' ? -1 : 1);
        }
      } }
          >
            <span>${labelOf(spec)}</span>
            <button
              type="button"
              aria-label=${getText('group.moveEarlier', `Move ${labelOf(spec)} earlier`, { label: labelOf(spec) })}
              ?disabled=${index === 0}
              @click=${() => move(index, -1)}
            >
              &lsaquo;
            </button>
            <button
              type="button"
              aria-label=${getText('group.moveLater', `Move ${labelOf(spec)} later`, { label: labelOf(spec) })}
              ?disabled=${index === active.length - 1}
              @click=${() => move(index, 1)}
            >
              &rsaquo;
            </button>
            <button
              type="button"
              aria-label=${getText('group.remove', `Remove ${labelOf(spec)}`, { label: labelOf(spec) })}
              @click=${() => commit(active.filter((_, i) => i !== index))}
            >
              &times;
            </button>
          </li>`
  );
}
