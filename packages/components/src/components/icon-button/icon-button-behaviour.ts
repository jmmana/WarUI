import type * as Shortcut from './features/shortcut.js';
import { toMs } from './icon-button-actions.js';
import type { IconButtonHost } from './icon-button-host.js';

type Listener = [EventTarget, string, EventListener, boolean?];

/** Cancels the long-press timer and the repeat interval. */
function handlePressStop(host: IconButtonHost): void {
  host.timer('press');
  clearInterval(host.timers['repeat']);
  host.timers['repeat'] = undefined;
}

/** Starts the long-press timer: on expiry emits long-press and begins the repeat interval. */
function handlePointerDown(host: IconButtonHost, event: Event): void {
  host.suppressClick = false;
  const ms = toMs(host.longPress);
  if (!ms || host.hardDisabled || host.busy) return;
  if ((event as PointerEvent).button > 0) return;
  handlePressStop(host);
  host.repeatCount = 0;
  host.timer(
    'press',
    () => {
      host.suppressClick = true;
      host.emit('icon-button-longpress', {});
      if (host.secondary && !toMs(host.repeat))
        host.emit('icon-button-secondary', { kind: 'long-press' });
      const every = toMs(host.repeat);
      if (every)
        host.timers['repeat'] = setInterval(
          () => host.emit('icon-button-repeat', { count: ++host.repeatCount }),
          Math.max(every, 20),
        );
    },
    ms,
  );
}

/** Handles keyboard secondary actions, the long-press chord and Escape dismissal. */
function handleKeyDown(host: IconButtonHost, event: KeyboardEvent): void {
  if (
    host.secondary &&
    !host.hardDisabled &&
    (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
  ) {
    event.preventDefault();
    host.emit('icon-button-secondary', { kind: 'keyboard' });
    return;
  }
  if (
    toMs(host.longPress) &&
    !host.hardDisabled &&
    event.altKey &&
    event.key === 'Enter'
  ) {
    event.preventDefault();
    host.emit('icon-button-longpress', { source: 'keyboard' });
    return;
  }
  if (event.key !== 'Escape') return;
  host.tipDismissed = true;
  host.cancelConfirm();
  if (host.menuOpen) host.menuOpen = false;
}

/** Builds the tooltip and focus listeners (enter, leave, focusin, focusout). @exception default-path */
function createHoverListeners(host: IconButtonHost): Listener[] {
  const enter = (): void => {
    host.tipOpen = true;
    host.tipDismissed = false;
  };
  const leave = (): void => {
    host.tipOpen = false;
    host.tipDismissed = false;
  };
  return [
    [host, 'mouseenter', enter],
    [host, 'mouseleave', leave],
    [
      host,
      'focusin',
      () => {
        host.hadFocus = true;
        enter();
      },
    ],
    [
      host,
      'focusout',
      () => {
        host.hadFocus = false;
        leave();
      },
    ],
  ];
}

/** Builds the press, secondary-action, outside-click and shortcut listeners. @exception default-path */
function createActionListeners(host: IconButtonHost): Listener[] {
  const stop = (): void => handlePressStop(host);
  const listeners: Listener[] = [
    [host, 'pointerdown', (event) => handlePointerDown(host, event)],
    [host, 'dblclick', () => {
      if (host.secondary && !host.hardDisabled)
        host.emit('icon-button-secondary', { kind: 'double-click' });
    }],
    [host, 'contextmenu', (event) => {
      if (!host.secondary || host.hardDisabled) return;
      event.preventDefault();
      host.emit('icon-button-secondary', { kind: 'context' });
    }],
    [host, 'keydown', (event) => handleKeyDown(host, event as KeyboardEvent)],
    [host, 'focusout', () => host.cancelConfirm()],
    [host.ownerDocument, 'click', (event) => {
      if (host.menuOpen && !event.composedPath().includes(host))
        host.menuOpen = false;
    }, true],
    [host.ownerDocument, 'keydown', (event) =>
      host.feature<typeof Shortcut>('shortcut')?.handle(
        host,
        host.shortcutHost,
        event as KeyboardEvent,
      )],
  ];
  for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
    listeners.push([host, name, stop]);
  return listeners;
}

/** Moves focus to the fallback element when the button is removed while focused. */
function focusFallbackTarget(host: IconButtonHost): void {
  if (!host.hadFocus || !host.focusFallback) return;
  try {
    host.ownerDocument.querySelector<HTMLElement>(host.focusFallback)?.focus();
  } catch {
    /* an invalid selector keeps focus where the browser puts it */
  }
}

/** Executes wireBehaviour for WarIconButton. @exception default-path */
export function applyBehaviour(host: IconButtonHost): void {
  const listeners = [...createHoverListeners(host), ...createActionListeners(host)];
  for (const [target, type, handler, capture] of listeners)
    target.addEventListener(type, handler, capture);
  host.syncShortcut(true);
  host.disposables.add(() => {
    handlePressStop(host);
    host.feature<typeof Shortcut>('shortcut')?.release(host);
    for (const name of ['press', 'confirm', 'debounce', 'feedback', 'burst'])
      host.timer(name);
    for (const [target, type, handler, capture] of listeners)
      target.removeEventListener(type, handler, capture);
    focusFallbackTarget(host);
  });
}

/** Computes shortcutHost for WarIconButton. */
export function shortcutHost(host: IconButtonHost): Shortcut.ShortcutHost {
  return {
    shortcut: host.shortcut,
    ownerDocument: host.ownerDocument,
    blocked: () => host.hardDisabled || host.busy,
    press: () =>
      host.shadowRoot?.querySelector<HTMLElement>('[part=base]')?.click(),
    report: (detail) => host.emit('icon-button-shortcut-conflict', detail),
  };
}

/** Executes syncShortcut for WarIconButton. */
export function syncShortcut(host: IconButtonHost, force = false): void {
  host.feature<typeof Shortcut>('shortcut')?.sync(
    host,
    host.shortcutHost,
    force,
  );
}

export { applyBehaviour as wireBehaviour };
