import { toMs } from './icon-button-actions.js';
import type { IconButtonHost } from './icon-button-host.js';

/** Executes focus for WarIconButton. */
export function focus(host: IconButtonHost, options?: FocusOptions): void {
  const base = host.nativeBase;
  if (base) base.focus(options);
  else host.pendingFocus = options ?? {};
}

/** Executes click for WarIconButton. */
export function click(host: IconButtonHost): void {
  if (host.hardDisabled || host.busy) return;
  const base = host.nativeBase;
  if (base) base.click();
  else host.pendingClick = true;
}

/** Handles handleClick callback for WarIconButton. */
export function handleClick(host: IconButtonHost, event: MouseEvent): void {
  if (host.hardDisabled || host.busy || host.suppressClick) {
    host.suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  const throttle = toMs(host.throttle);
  if (throttle && Date.now() - host.lastClick < throttle) {
    event.preventDefault();
    return;
  }
  if (host.menu) {
    event.preventDefault();
    host.menuOpen = !host.menuOpen;
    host.emit('icon-button-menu-toggle', { open: host.menuOpen });
    return;
  }
  const message = String(host.confirm ?? '').trim();
  if (message && !host.confirming) {
    event.preventDefault();
    host.confirming = true;
    host.emit('icon-button-confirm-request', { message });
    host.timer(
      'confirm',
      () => host.cancelConfirm(),
      toMs(host.confirmTimeout) || 4000,
    );
    return;
  }
  host.cancelConfirm();
  const debounce = toMs(host.debounce);
  if (debounce && host.href === undefined) {
    event.preventDefault();
    host.timer('debounce', () => host.perform(), debounce);
    return;
  }
  host.perform(event);
}

/** Executes cancelConfirm for WarIconButton. */
export function cancelConfirm(host: IconButtonHost): void {
  host.timer('confirm');
  if (host.confirming) {
    host.confirming = false;
    host.emit('icon-button-confirm-cancel', {});
  }
}

/** Executes timer for WarIconButton. */
export function timer(host: IconButtonHost, name: string, run?: () => void, ms = 0): void {
  clearTimeout(host.timers[name]);
  host.timers[name] = run ? setTimeout(run, ms) : undefined;
}

/** Runs what a press of the icon button does. */
export function handlePerform(host: IconButtonHost, event?: MouseEvent): void {
  host.lastClick = Date.now();
  if (
    !host.emit('icon-button-click', { type: host.type }, { cancelable: true })
  ) {
    event?.preventDefault();
    return;
  }
  if (host.toggle) {
    const next = !host.active;
    if (!host.controlled) host.active = next;
    host.emit('icon-button-toggle', { active: next });
    if (!host.controlled) host.saveToggle(next);
  }
  host.emit('icon-button-use', {
    kind: host.toggle ? 'toggle' : 'click',
    label: String(host.label ?? ''),
    icon: String(host.icon ?? ''),
    active: host.toggle ? host.active : undefined,
    at: Date.now(),
  });
  host.runAction();
  if (host.href !== undefined) return;
  const form = host.form;
  if (!form) return;
  if (host.type === 'reset') form.reset();
  if (host.type !== 'submit') return;
  const submitter = host.ownerDocument.createElement('button');
  submitter.hidden = true;
  submitter.type = 'submit';
  submitter.name = host.name;
  submitter.value = host.value;
  // Which button stands behind it, for a form that asks who submitted.
  Object.assign(submitter, { warSource: host });
  form.append(submitter);
  try {
    form.requestSubmit(submitter);
  } finally {
    submitter.remove();
  }
}

// The name this module has published.
export { handlePerform as perform };

/** Executes runAction for WarIconButton. */
export function runAction(host: IconButtonHost): void {
  const run = host.action;
  if (typeof run !== 'function') return;
  let result: unknown;
  try {
    result = run();
  } catch (error) {
    host.failAction(error);
    return;
  }
  if (result && typeof (result as Promise<unknown>).then === 'function') {
    host.pending = true;
    (result as Promise<unknown>).then(
      () => {
        host.pending = false;
        host.flash('success');
      },
      (error: unknown) => {
        host.pending = false;
        host.failAction(error);
      },
    );
  } else host.flash('success');
}

/** Executes failAction for WarIconButton. */
export function failAction(host: IconButtonHost, error: unknown): void {
  host.emit('icon-button-action-error', { error });
  host.flash('error');
}

/** Executes flash for WarIconButton. */
export function flash(host: IconButtonHost, kind: 'success' | 'error'): void {
  host.feedback = kind;
  host.emit('icon-button-feedback', { kind });
  host.timer(
    'feedback',
    () => {
      host.feedback = undefined;
    },
    toMs(host.feedbackDuration, 10_000) || 1500,
  );
}
