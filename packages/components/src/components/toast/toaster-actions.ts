import { html, nothing } from 'lit';
import { ref } from 'lit/directives/ref.js';
import type { WarToastAction, WarToastSnapshot } from './toast-store.js';
import type { ActionState } from './toaster-types.js';
import { setStyles } from './toaster-constants.js';
import type { ToasterHost } from './toaster-host.js';
import type { WarToaster } from './war-toaster.js';

/** Executes setActionState for WarToaster. */
export function setActionState(host: ToasterHost, id: string, state?: ActionState): void {
  if (state) host.actionState.set(id, state);
  else host.actionState.delete(id);
  host.requestUpdate();
}

/** Arms inline confirmation state for a toast action and focuses its cancel button. */
function requestActionConfirmation(host: ToasterHost, toastId: string, actionId: string): void {
  host.setActionState(toastId, { confirm: actionId });
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-toast-id="${CSS.escape(toastId)}"] [data-cancel]`)
      ?.focus(),
  );
}

/** Executes act for WarToaster. */
export function act(host: ToasterHost, toast: WarToastSnapshot, action: WarToastAction): void {
  const state = host.actionState.get(toast.id);
  if (state?.busy === action.id) return;
  if (!action.confirm || state?.confirm === action.id)
    host.store.notifyAction(toast.id, action.id);
  if (action.confirm && state?.confirm !== action.id) {
    requestActionConfirmation(host, toast.id, action.id);
    return;
  }
  const allowed = host.emit(
    'toast-action',
    { id: toast.id, action: action.id, data: toast.data },
    { cancelable: true },
  );
  if (!allowed) return;
  host.setActionState(toast.id);
  const policy = action.dismiss ?? host.actionDismiss;
  const done = (result?: unknown) => {
    if (result === false || policy === 'never') return;
    host.close(
      toast.id,
      typeof result === 'string' && result ? result : 'action',
      { action: action.id },
    );
  };
  const fail = () => host.setActionState(toast.id, { failed: action.id });
  let result: unknown;
  try {
    result = action.onClick?.(toast);
  } catch {
    fail();
    return;
  }
  if (!(result instanceof Promise)) return done(result);
  host.setActionState(toast.id, { busy: action.id });
  host.bound?.pause(toast.id, 'api');
  const settle = (run: () => void) => {
    host.bound?.resume(toast.id, 'api');
    host.setActionState(toast.id);
    run();
  };
  void result.then(
    (value) => settle(() => done(value)),
    () => settle(fail),
  );
  if (action.dismiss === 'always') host.close(toast.id, 'action');
}

/** Executes submit for WarToaster. */
export function submit(host: ToasterHost, toast: WarToastSnapshot, value: string): void {
  const input = toast.input!;
  const text = value.trim();
  const error = input.validate?.(text) || (text ? '' : input.label);
  if (error) {
    host.setActionState(toast.id, { failed: `input:${error}` });
    return;
  }
  input.onSubmit(text, toast);
  host.close(toast.id, 'action', { value: text });
}

/** Renders the inline confirmation/cancel buttons for a destructive toast action. */
function renderActionConfirm(host: ToasterHost, toast: WarToastSnapshot, confirming: WarToastAction) {
  return html`<div class="actions">
    <button part="action" type="button" data-variant="danger" @click=${() => host.act(toast, confirming)}>
      ${typeof confirming.confirm === 'string' ? confirming.confirm : host.text('toastConfirm')}
    </button>
    <button part="action" type="button" data-cancel @click=${() => host.setActionState(toast.id)}>
      ${host.text('toastCancel')}
    </button>
  </div>`;
}

/** Executes renderActions for WarToaster. */
export function renderActions(host: ToasterHost, toast: WarToastSnapshot) {
  const actions = [
    ...(toast.action ? [toast.action] : []),
    ...(toast.actions ?? []),
  ];
  if (toast.renderActions) {
    const custom = host.customActions(toast);
    return custom ? html`<div class="actions">${custom}</div>` : nothing;
  }
  if (!actions.length) return nothing;
  const state = host.actionState.get(toast.id);
  const confirming = actions.find((a) => a.id === state?.confirm);
  if (confirming) return renderActionConfirm(host, toast, confirming);
  return html`<div class="actions">
    ${actions.map((action) => {
      const busy = state?.busy === action.id;
      const failed = state?.failed === action.id;
      if (action.href)
        return html`<a
          part="action"
          class=${host.classNames?.action ?? ''}
          data-action=${action.id}
          data-variant=${action.variant ?? nothing}
          href=${action.href}
          rel="noopener noreferrer"
          @click=${() => host.act(toast, action)}
          >${action.label}</a
        >`;
      return html`<button
        part="action"
        class=${host.classNames?.action ?? ''}
        type="button"
        data-action=${action.id}
        data-variant=${action.variant ?? nothing}
        aria-busy=${busy ? 'true' : nothing}
        aria-disabled=${busy ? 'true' : nothing}
        aria-keyshortcuts=${action.key ?? nothing}
        @click=${() => host.act(toast, action)}
      >
        ${
          busy
            ? (action.loadingLabel ?? `${action.label}…`)
            : failed
              ? host.text('toastRetry')
              : action.label
        }
      </button>`;
    })}
  </div>`;
}

/** Executes renderInput for WarToaster. */
export function renderInput(host: ToasterHost, toast: WarToastSnapshot) {
  const input = toast.input;
  if (!input) return nothing;
  const field = (event: Event) =>
    (event.currentTarget as HTMLElement)
      .closest('form')!
      .querySelector('input')!;
  return html`<form
    @submit=${(event: SubmitEvent) => {
      event.preventDefault();
      host.submit(toast, field(event).value);
    }}
  >
    <input
      part="input"
      aria-label=${input.label}
      placeholder=${input.placeholder ?? input.label}
    />
    <button part="action" type="submit">
      ${input.submitLabel ?? host.text('toastSend')}
    </button>
    ${input.suggestions?.map(
      (suggestion) =>
        html`<button
          part="action"
          type="button"
          data-suggestion
          @click=${(event: Event) => {
            if (input.suggestionMode !== 'prefill')
              return host.submit(toast, suggestion);
            const target = field(event);
            target.value = suggestion;
            target.focus();
          }}
        >
          ${suggestion}
        </button>`,
    )}
  </form>`;
}

/** Executes renderProgress for WarToaster. */
export function renderProgress(host: ToasterHost, toast: WarToastSnapshot) {
  if (host.progress === 'none' || !Number.isFinite(toast.duration))
    return nothing;
  const remaining = host.bound?.getRemaining(toast.id) ?? 0;
  const exact = (remaining / toast.duration) * 100;
  // Reduced motion: the countdown moves in 25% steps instead of smoothly.
  const drained = host.bound?.isReducedMotion()
    ? Math.min(100, Math.ceil(exact / 25) * 25)
    : Math.round(exact);
  const left = host.progressDirection === 'fill' ? 100 - drained : drained;
  return html`<span
    part="progress"
    aria-hidden="true"
    data-progress=${host.progress}
    data-axis=${host.progressAxis === 'physical-ltr' ? 'physical' : nothing}
    ?data-paused=${toast.state === 'paused'}
    ${ref((el) =>
      el instanceof HTMLElement
        ? setStyles(
            el,
            host.progress === 'bar'
              ? `inline-size:${left}%`
              : host.progress === 'ring'
                ? `--left:${left}`
                : '',
          )
        : undefined,
    )}
    >${host.progress === 'text' ? `${Math.ceil(remaining / 1000)}s` : ''}</span
  >`;
}
