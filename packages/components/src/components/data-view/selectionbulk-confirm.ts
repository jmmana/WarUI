import { commitSelection, getSelectionModel, clearSelection, type WarDataViewSelectionOptions } from './selection.js';
import { type TemplateResult, nothing, html } from 'lit';
import { registerDataViewFeatures } from './features.js';
import { type BulkHost, stateOf, runBulkAction, type WarDataViewBulkAction, bulkEnablement } from './selectionbulk-run.js';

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


/** The confirmation prompt for a pending bulk action. */
function bulkConfirm(host: BulkHost, pending: { label: string }, count: number): TemplateResult {
  return html`<span role="alertdialog" part="bulk-confirm" aria-label="Confirm">
    ${pending.label} ${count} items?
    <button type="button" data-confirm @click=${() => void confirmBulkAction(host)}>
      Confirm
    </button>
    <button type="button" @click=${() => cancelBulkAction(host)}>
      Cancel
    </button>
  </span>`;
}

/** The progress bar of a running bulk action. */
function bulkProgress(progress: number | undefined): TemplateResult {
  return html`<progress
    part="bulk-progress"
    role="progressbar"
    aria-label="Progress"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow=${progress === undefined ? '' : String(Math.round(progress * 100))}
    max="1"
    value=${progress ?? ''}
  ></progress>`;
}

/** The result summary of a finished bulk action. */
function bulkSummary(summary: string, failed: unknown): TemplateResult {
  return html`<span role=${failed ? 'alert' : 'status'} part="bulk-summary"
    >${summary}</span
  >`;
}

/** The app's own bar, with the confirm, progress and result of an action after it. */
function renderCustomBulkBar(host: BulkHost, count: number): TemplateResult {
  const options = host.selectionOptions!;
  const state = stateOf(host);
  const context = {
    count,
    keys: [...host.selectedKeys],
    actions: options.bulkActions ?? [],
    run: (id: string) => void runBulkAction(host, id),
    clear: () => void clearSelection(host as never),
  };
  return html`<div
    role="toolbar"
    part="bulk-bar"
    data-position=${options.bulkBarPosition ?? 'top'}
    aria-label=${`Bulk actions for ${count} selected items`}
    @keydown=${barKeys}
  >
    ${options.renderBulkBar!(context)}
    ${state.pending ? bulkConfirm(host, state.pending, count) : nothing}
    ${state.running ? bulkProgress(state.progress) : nothing}
    ${state.summary ? bulkSummary(state.summary, state.failed) : nothing}
    ${state.undo ? applyRenderBulkBarOfRenderBulkBarExtraPart(host) : nothing}
  </div>`;
}

/** The contextual bulk bar; hidden when nothing is selected. */
export function renderBulkBar(host: BulkHost): TemplateResult | typeof nothing {
  const options = host.selectionOptions;
  const state = stateOf(host);
  const count = getSelectionModel(host as never).count;
  if (!options?.bulkActions?.length || (!count && !state.summary))
    return nothing;
  const { limit, button } = computeLimitOfRenderBulkBarEarly(options, host);
  const direct = options.bulkActions.slice(0, limit);
  const more = options.bulkActions.slice(limit);
  if (options.renderBulkBar && count) return renderCustomBulkBar(host, count);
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
    ${state.pending ? bulkConfirm(host, state.pending, count) : nothing}
    ${state.running ? bulkProgress(state.progress) : nothing}
    ${state.summary ? bulkSummary(state.summary, state.failed) : nothing}
    ${
      state.undo
        ? applyRenderBulkBarOfRenderBulkBarExtraPart(host)
        : nothing
    }
  </div>`;
}


registerDataViewFeatures({
  renderBulkBar: renderBulkBar,
  runBulkAction: runBulkAction,
  confirmBulkAction: confirmBulkAction,
  undoBulkAction: undoBulkAction,
  bulkEnablement: bulkEnablement,
});

/** Applies render bulk bar of render bulk bar extra part for renderBulkBar. */
function applyRenderBulkBarOfRenderBulkBarExtraPart(host: BulkHost) {
  return html`<button
            type="button"
            part="bulk-undo"
            @click=${() => undoBulkAction(host)}
          >
            Undo
          </button>`;
}

/** Computes limit of render bulk bar early for renderBulkBar. */
function computeLimitOfRenderBulkBarEarly(options: WarDataViewSelectionOptions, host: BulkHost) {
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
  return { limit, button };
}
