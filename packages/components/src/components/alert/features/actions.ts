/** Action list, links, confirmation, overflow, shortcuts, undo expiry, embedded form and busy state: ALER-A04-F01 to ALER-A04-F12. */
import { html, nothing } from 'lit';
import {
  formValues,
  orderedActions,
  renderActionList,
  splitOverflow,
  type ActionView,
  type WarAlertAction,
} from '../actions.js';
import type { WarAlert } from '../war-alert.js';
import type { AlertInternals } from './internals.js';

const expiry = new WeakMap<
  object,
  Map<string, ReturnType<typeof setTimeout>>
>();

const internals = (host: WarAlert) => host as unknown as AlertInternals;

export function actionState(host: WarAlert, action: WarAlertAction): boolean {
  const h = internals(host);
  return (
    h.busy ||
    h.actionsDisabled ||
    Boolean(action.disabled) ||
    Boolean(h.actionDisabled?.includes(action.id)) ||
    h.expiredActions.includes(action.id) ||
    actionLoadingState(host, action)
  );
}

function actionLoadingState(host: WarAlert, action: WarAlertAction): boolean {
  return Boolean(action.loading || host.actionLoading?.includes(action.id));
}

function runAction(host: WarAlert, action: WarAlertAction): void {
  const h = internals(host);
  h.confirming = undefined;
  h.overflowOpen = false;
  const detail = { actionId: action.id };
  const proceed = h.emit('action', detail, { cancelable: true });
  h.actionCallback?.(action.id);
  if (action.undo) {
    h.emit('undo', detail);
    h.undoCallback?.(action.id);
  }
  if (proceed && h.updateOnAction && action.result) {
    const { severity, heading, description } = action.result;
    if (severity) h.severity = severity;
    if (heading !== undefined) h.heading = heading;
    if (description !== undefined) h.description = description;
  }
}

function view(host: WarAlert): ActionView {
  const h = internals(host);
  return {
    disabled: (action) => actionState(host, action),
    loading: (action) => actionLoadingState(host, action),
    testId: (suffix) => h.getPartTestId(suffix),
    run: (action, event) => {
      if (actionState(host, action)) {
        event.preventDefault();
        return;
      }
      if (action.destructive && h.confirmDestructive) {
        event.preventDefault();
        h.confirming = action;
        void h.updateComplete.then(() =>
          h.renderRoot
            .querySelector<HTMLElement>('[part="confirm"] button')
            ?.focus(),
        );
        return;
      }
      runAction(host, action);
    },
  };
}

/** Starts the expiry timer of every action that has one. */
export function syncExpiry(host: WarAlert): void {
  const h = internals(host);
  let timers = expiry.get(host);
  if (!timers)
    expiry.set(
      host,
      (timers = new Map<string, ReturnType<typeof setTimeout>>()),
    );
  for (const action of [
    h.undoAction,
    h.primaryAction,
    ...(h.secondaryActions ?? []),
  ]) {
    if (!action?.expiresIn || timers.has(action.id)) continue;
    timers.set(
      action.id,
      setTimeout(() => {
        h.expiredActions = [...h.expiredActions, action.id];
      }, action.expiresIn),
    );
  }
}

export function release(host: WarAlert): void {
  const timers = expiry.get(host);
  for (const timer of timers?.values() ?? []) clearTimeout(timer);
  timers?.clear();
}

/** Runs the action whose shortcut key was pressed; true when one matched. */
export function shortcut(host: WarAlert, event: KeyboardEvent): void {
  const h = internals(host);
  const action = orderedActions(host, h.getLocale).find(
    (item) => item.shortcut?.toLowerCase() === event.key.toLowerCase(),
  );
  if (!action || actionState(host, action)) return;
  event.preventDefault();
  view(host).run(action, event);
}

export function render(host: WarAlert) {
  const h = internals(host);
  const all = orderedActions(host, h.getLocale);
  if (!all.length && !h.formControls?.length) return nothing;
  const [shown, hidden] = splitOverflow(all, h.maxVisibleActions);
  const actionView = view(host);
  return html`${
    all.length
      ? html`<div part="action-list">
          ${renderActionList(shown, actionView)}${
            hidden.length
              ? html`<button
                    type="button"
                    part="more"
                    aria-expanded=${String(h.overflowOpen)}
                    @click=${() => {
                      h.overflowOpen = !h.overflowOpen;
                    }}
                  >
                    ${h.localize.message('alertActions')}</button
                  >${
                    h.overflowOpen
                      ? html`<span part="overflow"
                          >${renderActionList(hidden, actionView)}</span
                        >`
                      : nothing
                  }`
              : nothing
          }
        </div>`
      : nothing
  }${
    h.confirming
      ? html`<div part="confirm" role="group" aria-label=${h.confirming.label}>
          <span>${h.confirming.label}?</span>
          <button
            type="button"
            part="action"
            data-kind="destructive"
            data-id="confirm"
            @click=${() => runAction(host, h.confirming!)}
          >
            ${h.localize.message('alertConfirm')}
          </button>
          <button
            type="button"
            part="action"
            data-id="cancel"
            @click=${() => {
              h.confirming = undefined;
            }}
          >
            ${h.localize.message('alertCancel')}
          </button>
        </div>`
      : nothing
  }${
    h.formControls?.length
      ? html`<form
          part="form"
          @submit=${(event: Event) => {
            event.preventDefault();
            h.emit('form-submit', {
              values: formValues(event.currentTarget as HTMLFormElement),
            });
          }}
        >
          ${h.formControls.map(
            (control) =>
              html`<label
                >${control.label}
                <input
                  name=${control.name}
                  type=${control.type ?? 'text'}
                  value=${control.value ?? ''}
                  ?required=${control.required}
                  ?disabled=${h.busy || h.actionsDisabled}
              /></label>`,
          )}
          <button type="submit" part="submit" ?disabled=${h.busy}>
            ${h.localize.message('alertSubmit')}
          </button>
        </form>`
      : nothing
  }`;
}
