import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import {
  clearSelection,
  commitSelection,
  getSelectionModel,
  type WarDataViewSelectionOptions,
} from './selection.js';

type Key = string | number;

export interface WarDataViewBulkResult {
  succeeded?: Key[];
  failed?: Key[];
}

export interface WarDataViewBulkAction {
  id: string;
  label: string;
  /** Past tense for the summary, e.g. 'archived'. */
  doneLabel?: string;
  destructive?: boolean;
  /** true, false, or a string reason shown as the tooltip. */
  isEnabled?: (keys: Key[], items: unknown[]) => boolean | string;
}

export interface WarDataViewBulkContext {
  reportProgress(value: number): void;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    bulkActions?: WarDataViewBulkAction[];
    bulkBarPosition?: 'top' | 'bottom-floating' | 'replace-header';
    overflowAfter?: number;
    confirmDestructive?: boolean;
    onBulkAction?: (
      action: WarDataViewBulkAction,
      keys: Key[],
      context: WarDataViewBulkContext,
    ) => void | WarDataViewBulkResult | Promise<void | WarDataViewBulkResult>;
    undoable?: boolean;
    undoTimeoutMs?: number;
    onUndo?: (keys: Key[], action: WarDataViewBulkAction) => void;
  }
}

interface BulkHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  getItemByKey?(key: Key): unknown;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface BulkState {
  pending?: WarDataViewBulkAction;
  running?: WarDataViewBulkAction;
  progress?: number;
  summary?: string;
  failed?: boolean;
  undo?: { keys: Key[]; action: WarDataViewBulkAction; timer: number };
}
const states = new WeakMap<object, BulkState>();
const stateOf = (host: object): BulkState => {
  let state = states.get(host);
  if (!state) states.set(host, (state = {}));
  return state;
};
export const bulkStateOf = (host: object): Readonly<BulkState> => stateOf(host);

/** The selected keys the actions apply to (loaded ones only). */
const targets = (host: BulkHost): Key[] => [...host.selectedKeys];

/** Enablement of an action: true, or the reason it is disabled. */
export function bulkEnablement(
  host: BulkHost,
  action: WarDataViewBulkAction,
): true | string {
  if (stateOf(host).running) return 'Another action is running';
  const keys = targets(host);
  const verdict = action.isEnabled?.(
    keys,
    keys.map((key) => host.getItemByKey?.(key)),
  );
  return verdict === undefined || verdict === true
    ? true
    : typeof verdict === 'string'
      ? verdict
      : 'Not available for this selection';
}

/** Starts an action; destructive ones wait for confirmBulkAction. */
export async function runBulkAction(
  host: BulkHost,
  id: string,
  confirmed = false,
): Promise<boolean> {
  const options = host.selectionOptions;
  const state = stateOf(host);
  const action = options?.bulkActions?.find((entry) => entry.id === id);
  if (!options || !action || state.running) return false;
  if (bulkEnablement(host, action) !== true) return false;
  if (
    action.destructive &&
    options.confirmDestructive !== false &&
    !confirmed
  ) {
    state.pending = action;
    host.requestUpdate();
    return false;
  }
  state.pending = undefined;
  state.summary = undefined;
  state.running = action;
  state.progress = undefined;
  const keys = targets(host);
  host.requestUpdate();
  let result: void | WarDataViewBulkResult;
  let rejected = false;
  try {
    result = await options.onBulkAction?.(action, keys, {
      reportProgress: (value) => {
        state.progress = Math.max(0, Math.min(1, value));
        host.requestUpdate();
      },
    });
  } catch {
    rejected = true;
  }
  state.running = undefined;
  const failed = rejected
    ? keys
    : (result?.failed ?? []).filter((key) => keys.includes(key));
  const succeeded = rejected
    ? []
    : (result?.succeeded ?? keys.filter((key) => !failed.includes(key)));
  commitSelection(
    host as never,
    host.selectedKeys.filter((key) => !succeeded.includes(key)),
    'api',
    'bulk-action',
  );
  state.failed = failed.length > 0;
  state.summary = `${succeeded.length} ${action.doneLabel ?? action.label.toLowerCase()}${failed.length ? `, ${failed.length} failed` : ''}`;
  host.emit('bulk-action-complete', { action: action.id, succeeded, failed });
  if (options.undoable && succeeded.length) {
    window.clearTimeout(state.undo?.timer);
    state.undo = {
      keys: succeeded,
      action,
      timer: window.setTimeout(() => {
        state.undo = undefined;
        host.requestUpdate();
      }, options.undoTimeoutMs ?? 5000),
    };
  }
  host.requestUpdate();
  return true;
}

export const confirmBulkAction = (host: BulkHost): Promise<boolean> => {
  const pending = stateOf(host).pending;
  return pending
    ? runBulkAction(host, pending.id, true)
    : Promise.resolve(false);
};

export function cancelBulkAction(host: BulkHost): void {
  stateOf(host).pending = undefined;
  host.requestUpdate();
}

/** Undo within the timeout: reports the succeeded keys and reselects them. */
export function undoBulkAction(host: BulkHost): boolean {
  const state = stateOf(host);
  const undo = state.undo;
  if (!undo) return false;
  window.clearTimeout(undo.timer);
  state.undo = undefined;
  host.selectionOptions?.onUndo?.(undo.keys, undo.action);
  commitSelection(
    host as never,
    [...new Set([...host.selectedKeys, ...undo.keys])],
    'api',
    'undo',
  );
  state.summary = undefined;
  return true;
}

/** Moves focus between the bar's buttons with the arrow keys. */
const barKeys = (event: KeyboardEvent): void => {
  const step =
    event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  const bar = event.currentTarget as HTMLElement;
  const buttons = [
    ...bar.querySelectorAll<HTMLElement>('button:not([disabled])'),
  ];
  const at = buttons.indexOf(event.target as HTMLElement);
  buttons[(at + step + buttons.length) % buttons.length]?.focus();
};

/** The contextual bulk bar; hidden when nothing is selected. */
export function renderBulkBar(host: BulkHost): TemplateResult | typeof nothing {
  const options = host.selectionOptions;
  const state = stateOf(host);
  const count = getSelectionModel(host as never).count;
  if (!options?.bulkActions?.length || (!count && !state.summary))
    return nothing;
  const limit = options.overflowAfter ?? 3;
  const button = (action: WarDataViewBulkAction): TemplateResult => {
    const enabled = bulkEnablement(host, action);
    return html`<button
      type="button"
      part="bulk-action"
      data-action=${action.id}
      aria-disabled=${String(enabled !== true)}
      title=${enabled === true ? '' : enabled}
      ?disabled=${enabled !== true}
      @click=${() => void runBulkAction(host, action.id)}
    >
      ${action.label}
    </button>`;
  };
  const direct = options.bulkActions.slice(0, limit);
  const more = options.bulkActions.slice(limit);
  return html`<div
    role="toolbar"
    part="bulk-bar"
    data-position=${options.bulkBarPosition ?? 'top'}
    aria-label=${`Bulk actions for ${count} selected items`}
    @keydown=${barKeys}
  >
    <span role="status" aria-live="polite">${count} selected</span>
    ${direct.map(button)}
    ${
      more.length
        ? html`<details part="bulk-more">
            <summary>More</summary>
            ${more.map(button)}
          </details>`
        : nothing
    }
    <button
      type="button"
      part="bulk-clear"
      @click=${() => clearSelection(host as never)}
    >
      Clear
    </button>
    ${
      state.pending
        ? html`<span
            role="alertdialog"
            part="bulk-confirm"
            aria-label="Confirm"
          >
            ${state.pending.label} ${count} items?
            <button
              type="button"
              data-confirm
              @click=${() => void confirmBulkAction(host)}
            >
              Confirm
            </button>
            <button type="button" @click=${() => cancelBulkAction(host)}>
              Cancel
            </button>
          </span>`
        : nothing
    }
    ${
      state.running
        ? html`<progress
            part="bulk-progress"
            role="progressbar"
            aria-label="Progress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${state.progress === undefined ? '' : String(Math.round(state.progress * 100))}
            max="1"
            value=${state.progress ?? ''}
          ></progress>`
        : nothing
    }
    ${
      state.summary
        ? html`<span
            role=${state.failed ? 'alert' : 'status'}
            part="bulk-summary"
            >${state.summary}</span
          >`
        : nothing
    }
    ${
      state.undo
        ? html`<button
            type="button"
            part="bulk-undo"
            @click=${() => undoBulkAction(host)}
          >
            Undo
          </button>`
        : nothing
    }
  </div>`;
}

registerDataViewFeatures({
  renderBulkBar: renderBulkBar as never,
  runBulkAction: runBulkAction as never,
  confirmBulkAction: confirmBulkAction as never,
  undoBulkAction: undoBulkAction as never,
  bulkEnablement: bulkEnablement as never,
});
