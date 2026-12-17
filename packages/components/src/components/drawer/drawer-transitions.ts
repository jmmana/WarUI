import type * as Swipe from './features/swipe.js';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import type { WarDrawerState, WarDrawerReason, WarDrawerOutcome, WarDrawerResult, WarDrawerLifecycleDetail, WarDrawerOpenChangeDetail, WarDrawerStateDetail, Source } from './drawer-types.js';
import { outcome } from './drawer-constants.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Executes show for WarDrawer. */
export function show(host: DrawerHost, reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
  return host.request(true, reason, 'method');
}

/** Executes hide for WarDrawer. */
export function hide(host: DrawerHost, reason: WarDrawerReason = 'programmatic', result?: unknown,): Promise<WarDrawerOutcome> {
  return host.request(false, reason, 'method', result);
}

/** Executes toggle for WarDrawer. */
export function toggle(host: DrawerHost, reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
  const next = !(host.pending ? host.pending.next : host.target);
  return host.request(next, reason, 'method');
}

/** Executes closed for WarDrawer. */
export function closed(host: DrawerHost): Promise<WarDrawerResult> {
  if (host.phase === 'closed') return Promise.resolve(host.last);
  return new Promise((resolve) => host.waiters.push(resolve));
}

/** Executes syncDialog for WarDrawer. */
export function syncDialog(host: DrawerHost): void {
  const dialog = host.renderRoot.querySelector('dialog');
  if (!dialog || !host.isConnected) return;
  const wanted = host.phase !== 'closed';
  if (wanted && !dialog.open) {
    // A contained drawer must not make the rest of the page inert.
    if (host.contained) dialog.show();
    else dialog.showModal();
  } else if (!wanted && dialog.open) dialog.close();
}

/** Executes setPhase for WarDrawer. */
export function setPhase(host: DrawerHost, current: WarDrawerState): void {
  const previous = host.phase;
  if (previous === current) return;
  host.phase = current;
  host.setAttribute('data-state', current);
  host.requestUpdate();
  host.emit<WarDrawerStateDetail>('state-change', { previous, current });
}

/** Races before-open/before-close waitUntil hooks against hookTimeout and abort. */
function awaitDrawerHooks(host: DrawerHost, waits: Promise<unknown>[], next: boolean, reason: WarDrawerReason, source: Source, result: unknown, cancel: () => WarDrawerOutcome): Promise<WarDrawerOutcome> {
  let abort = (): void => {};
  const aborted = new Promise<'aborted'>((resolve) => { abort = () => resolve('aborted'); });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const settled = Promise.all(waits).then((values) => !values.includes(false), () => false);
  const limit = new Promise<boolean>((resolve) => {
    if (host.hookTimeout > 0) timer = setTimeout(() => resolve(false), host.hookTimeout);
  });
  host.setAttribute('data-pending', '');
  const promise = Promise.race([settled, limit, aborted]).then((value) => {
    clearTimeout(timer);
    if (value === 'aborted') return outcome(reason, { interrupted: true });
    host.pending = null;
    host.removeAttribute('data-pending');
    return value ? host.commit(next, reason, source, result) : cancel();
  });
  host.pending = { next, promise, abort };
  return promise;
}

/** Executes request for WarDrawer. */
export function request(host: DrawerHost, next: boolean, reason: WarDrawerReason, source: Source, result?: unknown,): Promise<WarDrawerOutcome> {
  if (host.mode === 'permanent') return Promise.resolve(outcome(reason));
  if (host.pending?.next === next) return host.pending.promise;
  if (host.pending) {
    host.pending.abort();
    host.pending = null;
    host.removeAttribute('data-pending');
  }
  if (next === host.target)
    return host.current ?? Promise.resolve(outcome(reason));

  const waits: Promise<unknown>[] = [];
  const allowed = host.emit<WarDrawerLifecycleDetail>(
    next ? 'before-open' : 'before-close',
    {
      reason,
      result,
      waitUntil: (promise) => void waits.push(promise),
    },
    { cancelable: true },
  );
  const cancel = (): WarDrawerOutcome => {
    if (source === 'prop') {
      host.open = host.target;
      if (host.controlled)
        host.emit<WarDrawerOpenChangeDetail>('open-change', {
          open: host.target,
          reason,
        });
    }
    return outcome(reason, { cancelled: true });
  };
  if (!allowed) return Promise.resolve(cancel());
  if (waits.length === 0) return host.commit(next, reason, source, result);

  return awaitDrawerHooks(host, waits, next, reason, source, result, cancel);
}

/** Executes commit for WarDrawer. */
export function commit(host: DrawerHost, next: boolean, reason: WarDrawerReason, source: Source, result: unknown,): Promise<WarDrawerOutcome> {
  // The initial open and external property changes are not reported back.
  if (source !== 'prop') {
    host.emit<WarDrawerOpenChangeDetail>('open-change', {
      open: next,
      reason,
    });
    // Controlled: only the owner's `open` value moves the drawer.
    if (host.controlled && host.open !== next) {
      host.asked = { next, reason, result };
      return new Promise((resolve) =>
        setTimeout(() => {
          if (host.target !== next) resolve(outcome(reason));
          else resolve(host.current ?? outcome(reason, { completed: true }));
        }),
      );
    }
  }
  host.asked = null;
  host.settleCurrent?.({ interrupted: true });
  host.writeHash(next);
  host.syncBack(next);
  host.target = next;
  host.open = next;
  if (next && host.phase === 'closed')
    host.returnFocus = document.activeElement as HTMLElement | null;
  if (!next) host.last = { reason, result };
  const token = ++host.token;
  const promise = new Promise<WarDrawerOutcome>((resolve) => {
    host.settleCurrent = (part) => {
      host.settleCurrent = null;
      host.current = null;
      resolve(outcome(reason, part));
    };
  });
  host.current = promise;
  void host.transition(next, reason, result, token);
  return promise;
}

/** Waits for the drawer panel CSS transition to end or resolves immediately when instant. */
async function waitForPanelTransition(panel: HTMLElement | null, instant: boolean): Promise<void> {
  const authored = instant || !panel ? '' : getComputedStyle(panel).transitionDuration;
  const first = authored.split(',')[0]!.trim();
  const duration = (parseFloat(first) || 0) * (first.endsWith('ms') ? 1 : 1000);
  if (duration > 0 && panel) {
    await new Promise<void>((resolve) => {
      const done = (event?: Event): void => {
        if (event && event.target !== panel) return;
        clearTimeout(fallback);
        panel.removeEventListener('transitionend', done);
        resolve();
      };
      const fallback = setTimeout(done, duration + 100);
      panel.addEventListener('transitionend', done);
    });
  } else await Promise.resolve();
}

/** Executes transition for WarDrawer. */
export async function transition(host: DrawerHost, next: boolean, reason: WarDrawerReason, result: unknown, token: number,): Promise<void> {
  const instant =
    WarUITestMode.instantTransitions ||
    (reason === 'initial' && !host.animateOnMount);
  host.toggleAttribute('data-instant', instant);
  if (!next) host.savedScroll = host.bodyScroll;
  host.feature<typeof Swipe>('swipe')?.cancel(host as unknown as WarDrawer);
  host.setPhase(next ? 'opening' : 'closing');
  if (next) host.mountContent(reason);
  await host.updateComplete;
  if (token !== host.token) return;
  host.syncDialog();
  if (next && host.restoreScroll) host.bodyScroll = host.savedScroll;
  const root = host.renderRoot.querySelector<HTMLElement>('.root');
  const panel = host.renderRoot.querySelector<HTMLElement>('.panel');
  // Force a style flush so the transition starts from the off-screen position.
  void panel?.offsetWidth;
  root?.toggleAttribute('data-visible', next);
  await waitForPanelTransition(panel, instant);
  if (token !== host.token) return;
  host.setPhase(next ? 'open' : 'closed');
  if (host.announce)
    host.announcement = `${host.heading || host.label || host.i18n.message('drawerLabel')}: ${host.i18n.message(next ? 'drawerOpened' : 'drawerClosed')}`;
  if (next) {
    if (!host.heading && !host.label && !host.hasAttribute('aria-label'))
      devWarn(
        'war-drawer',
        'no accessible name: set `heading` or `label`; a generic one is used.',
      );
    if (host.initialFocus)
      host.querySelector<HTMLElement>(host.initialFocus)?.focus();
  }
  await host.updateComplete;
  if (token !== host.token) return;
  host.syncDialog();
  if (!next) {
    const active = document.activeElement;
    if (!active || active === document.body || host.contains(active))
      host.returnFocus?.focus();
  }
  host.emit<WarDrawerLifecycleDetail>(next ? 'after-open' : 'after-close', {
    reason,
    result,
  });
  // A listener may have reopened the drawer from `war-after-close`.
  if (!next && token === host.token) host.destroyContent(reason);
  if (!next) for (const resolve of host.waiters.splice(0)) resolve(host.last);
  host.settleCurrent?.({ completed: true });
}
