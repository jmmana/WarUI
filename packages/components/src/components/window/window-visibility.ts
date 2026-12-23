import { windows } from './window-manager.js';
import type { WarWindowCause, WarWindowLifecycleDetail, WarWindowOpenChangeDetail, WarWindowChangeRequestDetail, WarWindowErrorDetail } from './window-types.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes show for WarWindow. */
export async function show(host: WindowHost, cause: WarWindowCause = 'programmatic'): Promise<boolean> {
  return host.request(true, cause);
}

/** Executes close for WarWindow. */
export async function close(host: WindowHost, cause: WarWindowCause = 'programmatic'): Promise<boolean> {
  return host.request(false, cause);
}

/** Executes request for WarWindow. */
export async function request(host: WindowHost, next: boolean, cause: WarWindowCause, fromProperty = false,): Promise<boolean> {
  if (next === host.shown || host.pending) return false;
  const refuse = (): boolean => {
    host.open = host.shown;
    return false;
  };
  if (!next && host.pinned && cause === 'user') return refuse();
  if (!next && cause !== 'parent' && cause !== 'limit') {
    if (host.beforeClose && !(await host.guard())) return refuse();
    if (host.dirty && !(await host.confirmDiscard())) return refuse();
  }
  if (next) {
    const twin = windows.existing(host as unknown as WarWindow);
    if (twin) {
      twin.restore();
      twin.focus();
      return refuse();
    }
  }
  const waits: Promise<unknown>[] = [];
  const allowed = host.emit<WarWindowLifecycleDetail>(
    next ? 'before-open' : 'before-close',
    { cause, waitUntil: (promise) => void waits.push(promise) },
    { cancelable: true },
  );
  if (!allowed) return refuse();
  if (waits.length) {
    host.pending = true;
    const ok = await Promise.all(waits).then(
      (values) => !values.includes(false),
      () => false,
    );
    host.pending = false;
    if (!ok) return refuse();
  }
  if (host.controlled && !fromProperty) {
    host.emit<WarWindowChangeRequestDetail>('change-request', {
      open: next,
      cause,
    });
    return false;
  }
  if (next && !windows.admit(host as unknown as WarWindow)) return refuse();
  if (next) host.present(cause);
  else host.dismiss(cause);
  return true;
}

/** Executes guard for WarWindow. */
export async function guard(host: WindowHost): Promise<boolean> {
  host.pending = true;
  try {
    return await host.beforeClose!();
  } catch (error) {
    host.fail(error);
    return false;
  } finally {
    host.pending = false;
  }
}

/** Executes confirmDiscard for WarWindow. */
export function confirmDiscard(host: WindowHost): Promise<boolean> {
  host.pending = true;
  host.asking = true;
  host.requestUpdate();
  return new Promise((resolve) => {
    host.answer = (discard) => {
      host.answer = null;
      host.asking = false;
      host.pending = false;
      if (discard) host.dirty = false;
      host.open = true;
      host.requestUpdate();
      resolve(discard);
    };
  });
}

/** Executes fail for WarWindow. */
export function fail(host: WindowHost, error: unknown): void {
  host.failure = error;
  host.requestUpdate();
  host.emit<WarWindowErrorDetail>('error', { error });
}

/** Executes flash for WarWindow. */
export function flash(host: WindowHost, times = 3): void {
  clearTimeout(host.flashTimer);
  let left = Math.min(times, 10) * 2;
  const tick = (): void => {
    host.toggleAttribute('data-flash', left % 2 === 0 && left > 0);
    windows.changed();
    if (left-- > 0) host.flashTimer = setTimeout(tick, 400);
  };
  tick();
}

/** Handles resume callback for WarWindow. */
export function resume(host: WindowHost): void {
  clearTimeout(host.timer);
  if (host.timeout > 0 && host.shown)
    host.timer = setTimeout(() => void host.close('timeout'), host.timeout);
}

/** Executes popout for WarWindow. */
export function popout(host: WindowHost): boolean {
  const view = host.ownerDocument.defaultView;
  const box = host.getBounds();
  const popup = view?.open(
    '',
    '',
    `popup,width=${box.width},height=${box.height}`,
  );
  if (!popup) {
    host.emit<WarWindowLifecycleDetail>('popup-blocked', { cause: 'user' });
    return false;
  }
  host.popup = popup;
  popup.document.title = host.heading;
  const nodes = [...host.childNodes];
  popup.document.body.append(...nodes);
  host.setAttribute('data-popped', '');
  host.style.display = 'none';
  popup.addEventListener('pagehide', () => host.popin());
  return true;
}

/** Executes popin for WarWindow. */
export function popin(host: WindowHost): void {
  const popup = host.popup;
  if (!popup) return;
  host.popup = null;
  host.append(...popup.document.body.childNodes);
  host.removeAttribute('data-popped');
  host.style.display = '';
  popup.close();
}

/** Computes safeSrc for WarWindow. */
export function safeSrc(host: WindowHost): string {
  if (!host.src) return '';
  try {
    const base = host.ownerDocument.baseURI;
    const url = new URL(host.src, base);
    if (host.src === 'about:blank') return host.src;
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    const allowed = host.allowedOrigins.split(/\s+/).filter(Boolean);
    return url.origin === new URL(base).origin || allowed.includes(url.origin)
      ? url.href
      : '';
  } catch {
    return '';
  }
}

/** Executes present for WarWindow. */
export function present(host: WindowHost, cause: WarWindowCause): void {
  host.shown = true;
  host.open = true;
  host.openedAt = host.clock();
  host.everShown = true;
  host.returnFocus = host.ownerDocument.activeElement as HTMLElement | null;
  host.bounds ??= host.initialBounds();
  host.setAttribute('data-shown', '');
  host.syncState(cause);
  host.applyBounds();
  windows.shown(host as unknown as WarWindow);
  host.syncGroup();
  host.syncModal();
  host.syncVisibility();
  host.writeUrl(true);
  host.resume();
  host.animateIn();
  if (host.dock) host.layoutDock();
  host.frameLoading = !!host.safeSrc;
  host.requestUpdate();
  void host.load(cause);
  host.emit<WarWindowOpenChangeDetail>('open-change', { open: true, cause });
  host.announce(host.describe().split('. ')[0]!);
  host.emit<WarWindowLifecycleDetail>('open', { cause });
  void host.updateComplete.then(() => {
    if (host.shown && (host.modal || cause === 'user')) host.focus();
  });
}

/** Executes dismiss for WarWindow. */
export function dismiss(host: WindowHost, cause: WarWindowCause): void {
  const had = host.contains(host.ownerDocument.activeElement);
  host.shown = false;
  host.open = false;
  host.removeAttribute('data-shown');
  host.release();
  windows.hidden(host as unknown as WarWindow);
  host.syncGroup();
  host.syncVisibility();
  if (host.unload) host.destroyContent();
  if (had) host.returnFocus?.focus();
  clearTimeout(host.timer);
  host.popin();
  if (cause !== 'route') host.writeUrl(false);
  if (cause === 'user') host.record('close');
  if (host.dock)
    (windows
      .getWindows(true)
      .find((window) => window.dock === host.dock) as unknown as WindowHost | undefined
    )?.layoutDock();
  for (const child of windows.children(host as unknown as WarWindow)) void child.close('parent');
  host.syncParent();
  host.emit<WarWindowOpenChangeDetail>('open-change', {
    open: false,
    cause,
  });
  host.emit<WarWindowLifecycleDetail>('close', { cause });
}

/** Executes animateIn for WarWindow. */
export function animateIn(host: WindowHost): void {
  if (host.animation === 'none' || host.reducedMotion) return;
  const from =
    host.animation === 'scale'
      ? { opacity: 0, transform: 'scale(0.9)' }
      : { opacity: 0 };
  // Visual only: the window already takes input while it runs.
  host.animate?.([from, { opacity: 1, transform: 'none' }], {
    duration: 180,
    easing: 'ease-out',
  });
}

/** Executes load for WarWindow. */
export async function load(host: WindowHost, cause: WarWindowCause): Promise<void> {
  if (host.loadState === 'ready' || host.loadState === 'loading') return;
  const token = ++host.loadToken;
  const template =
    host.querySelector<HTMLTemplateElement>(':scope > template');
  if (template && !host.content.length) {
    const fragment = document.importNode(template.content, true);
    host.content = [...fragment.childNodes];
    host.append(fragment);
  }
  const waits: Promise<unknown>[] = [];
  host.emit<WarWindowLifecycleDetail>('content-load', {
    cause,
    waitUntil: (promise) => void waits.push(promise),
  });
  if (!waits.length) {
    host.loadState = 'ready';
    return;
  }
  host.loadState = 'loading';
  host.requestUpdate();
  const ok = await Promise.all(waits).then(
    () => true,
    () => false,
  );
  // Closing with `unload` cancels the load; its result is ignored.
  if (token !== host.loadToken) return;
  host.loadState = ok ? 'ready' : 'error';
  host.requestUpdate();
}

/** Executes retry for WarWindow. */
export function retry(host: WindowHost): void {
  host.loadState = 'idle';
  void host.load('user');
}

/** Executes destroyContent for WarWindow. */
export function destroyContent(host: WindowHost): void {
  host.loadToken += 1;
  host.loadState = 'idle';
  for (const node of host.content.splice(0))
    node.parentNode?.removeChild(node);
}

/** Handles onFooterSlot callback for WarWindow. */
export function onFooterSlot(host: WindowHost, event: Event): void {
  const filled = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  if (filled === host.footerFilled) return;
  host.footerFilled = filled;
  host.requestUpdate();
}
