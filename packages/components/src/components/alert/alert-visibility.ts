import type { AlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';
import type { WarAlert } from './war-alert.js';
import { rules } from './alert-rules-api.js';
import { focusOnClose } from './alert-accessibility.js';
import { effectiveSeverity } from './alert-theming.js';

/** Computes state for WarAlert. */
export function state(host: AlertHost): 'closed' | 'entering' | 'open' | 'exiting' {
  return host.lifecycle;
}

/** Executes close for WarAlert. */
export function close(host: AlertHost): boolean {
  return host.dismiss();
}

/** Executes hide for WarAlert. */
export function hide(host: AlertHost): boolean {
  return host.dismiss();
}

/** Executes show for WarAlert. */
export function show(host: AlertHost): void {
  if (host.persistent && host.id) {
    try {
      localStorage.removeItem(`war-alert:dismissed:${host.id}`);
    } catch {
      /* storage may be unavailable */
    }
  }
  host.open = true;
}

/** Executes toggle for WarAlert. */
export function toggle(host: AlertHost): void {
  if (host.open) host.dismiss();
  else host.show();
}

/** Executes setLifecycle for WarAlert. */
export function setLifecycle(host: AlertHost, next: 'closed' | 'entering' | 'open' | 'exiting'): void {
  const internals = getAlertInternals(host);
  if (next === host.lifecycle) return;
  const from = host.lifecycle;
  host.lifecycle = next;
  if (internals.ready) host.emit('state-change', { from, to: next });
}

/** Executes dismiss for WarAlert. */
export function dismiss(host: AlertHost): boolean {
  const internals = getAlertInternals(host);
  if (host.composing) {
    host.pendingClose = true;
    return false;
  }
  if (
    !host.open ||
    !host.emit(
      'dismiss',
      { severity: host.effectiveSeverity },
      { cancelable: true },
    )
  )
    return false;
  host.emit('exit-start', {});
  host.focusOnClose();
  if (host.syncAcrossTabs) host.rules?.broadcast('dismiss');
  if (host.transitionDuration > 0 && !host.testMode) {
    host.setLifecycle('exiting');
    internals.exitTimer = setTimeout(() => {
      host.open = false;
    }, host.transitionDuration);
  } else host.open = false;
  return true;
}

/** Handles onDismiss callback for WarAlert. */
export function onDismiss(host: AlertHost): void {
  host.dismiss();
}

/** Computes target for WarAlert. */
export function target(host: AlertHost): Element | null {
  const target = host.indicatorTarget;
  let found: Element | null | undefined;
  if (typeof target === 'string' && target.trim()) {
    try {
      const root = host.getRootNode();
      found =
        root instanceof Document || root instanceof ShadowRoot
          ? root.querySelector(target)
          : null;
      found ??= host.ownerDocument.querySelector(target);
    } catch {
      return null;
    }
  } else if (target instanceof Element) {
    found = target;
  }
  return found && found !== host && !host.contains(found) ? found : null;
}
