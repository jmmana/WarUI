import { html, nothing } from 'lit';
import { without, triState } from './select-multi.js';
import type { WarSelectActionName } from './select-actions.js';
import type { WarSelectMessages } from './select-messages.js';

/** What the multiple-selection controls read from the select. */
export interface ActionsViewHost {
  readonly bulkScope: unknown[];
  readonly working: unknown[];
  readonly equal: Parameters<typeof triState>[2];
  readonly selectAllControl: 'checkbox' | 'button';
  readonly selectAllScope: 'filtered' | 'all';
  readonly selectAllOverflow: 'fill' | 'disable';
  readonly maxSelected: number;
  readonly appliedQuery: string;
  readonly showClearAll: boolean;
  readonly showSelectedOnly: boolean;
  readonly selectedOnly: boolean;
  readonly showSelectedCount: boolean;
  readonly showPendingChanges: boolean;
  readonly disableApplyWhenPristine: boolean;
  readonly pendingChangeCount: number;
  text(key: keyof WarSelectMessages, data?: string | number): string;
  shortcutAria(name: WarSelectActionName): unknown;
  bulkSelect(source: 'pointer' | 'keyboard'): void;
  removable(values: readonly unknown[]): unknown[];
  clearAll(): void;
  setSelectedOnly(on: boolean): void;
  countText(): string;
  cancel(): void;
  done(): void;
}

/** Renders the select-all control of a multiple select. */
export function renderSelectAll(host: ActionsViewHost) {
  const values = host.bulkScope;
  const state = triState(host.working, values, host.equal);
  const button = host.selectAllControl === 'button';
  const missing = without(values, host.working, host.equal).length;
  const over =
    host.selectAllOverflow === 'disable' &&
    host.maxSelected > 0 &&
    missing > host.maxSelected - host.working.length;
  const reason = over ? host.text('maxReached', host.maxSelected) : '';
  const label =
    host.selectAllScope === 'all'
      ? host.text('selectAllCount', values.length)
      : host.appliedQuery
        ? host.text('selectResults', values.length)
        : host.text('selectAll');
  return html`<button
    part="select-all"
    type="button"
    role=${button ? nothing : 'checkbox'}
    aria-checked=${button ? nothing : state}
    aria-description=${reason || nothing}
    aria-keyshortcuts=${host.shortcutAria('selectAll')}
    title=${reason || nothing}
    ?disabled=${over || (button && state === 'true')}
    @mousedown=${(event: Event) => event.preventDefault()}
    @click=${() => host.bulkSelect('pointer')}
  >
    ${
      button
        ? nothing
        : html`<span class="check" aria-hidden="true"
            >${state === 'true' ? '✓' : state === 'mixed' ? '–' : '☐'}</span
          >`
    }${label}
  </button>`;
}

/** Renders the clear-all, selected-only and count bar. */
export function renderActionBar(host: ActionsViewHost) {
  const nothingToClear = !host.removable(host.working).length;
  return html`<div part="actions">
    ${
      host.showClearAll
        ? html`<button
            part="clear-all"
            type="button"
            aria-keyshortcuts=${host.shortcutAria('clearAll')}
            ?disabled=${nothingToClear}
            @click=${() => host.clearAll()}
          >
            ${host.text('clearAll')}
          </button>`
        : nothing
    }
    ${
      host.showSelectedOnly
        ? html`<button
            part="selected-only"
            type="button"
            aria-pressed=${host.selectedOnly}
            @click=${() => host.setSelectedOnly(!host.selectedOnly)}
          >
            ${host.text('selectedOnly')}
          </button>`
        : nothing
    }
    ${
      host.showSelectedCount
        ? html`<span part="count">${host.countText()}</span>`
        : nothing
    }
  </div>`;
}

/** Renders the Cancel and Done bar of a pending choice. */
export function renderCommitBar(host: ActionsViewHost) {
  const count = host.pendingChangeCount;
  return html`<div part="footer">
    <button part="cancel" type="button" @click=${() => host.cancel()}>
      ${host.text('cancel')}
    </button>
    <button
      part="apply"
      type="button"
      aria-keyshortcuts=${host.shortcutAria('apply')}
      ?disabled=${host.disableApplyWhenPristine && !count}
      @click=${() => host.done()}
    >
      ${host.text('done')}
    </button>
    ${
      host.showPendingChanges && count
        ? html`<span part="pending-count"
            >${host.text('changes', count)}</span
          >`
        : nothing
    }
  </div>`;
}
