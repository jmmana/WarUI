import type * as Shortcut from './features/shortcut.js';
import { toMs } from './icon-button-actions.js';
import type { IconButtonHost } from './icon-button-host.js';
import type { WarIconButton } from './war-icon-button.js';

/** Executes wireBehaviour for WarIconButton. */
export function wireBehaviour(host: IconButtonHost): void {
  const stopPress = (): void => {
    host.timer('press');
    clearInterval(host.timers['repeat']);
    host.timers['repeat'] = undefined;
  };
  const down = (event: Event): void => {
    host.suppressClick = false;
    const ms = toMs(host.longPress);
    if (!ms || host.hardDisabled || host.busy) return;
    if ((event as PointerEvent).button > 0) return;
    stopPress();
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
            () =>
              host.emit('icon-button-repeat', { count: ++host.repeatCount }),
            Math.max(every, 20),
          );
      },
      ms,
    );
  };
  const dbl = (): void => {
    if (host.secondary && !host.hardDisabled)
      host.emit('icon-button-secondary', { kind: 'double-click' });
  };
  const ctx = (event: Event): void => {
    if (!host.secondary || host.hardDisabled) return;
    event.preventDefault();
    host.emit('icon-button-secondary', { kind: 'context' });
  };
  const key = (event: KeyboardEvent): void => {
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
  };
  const enter = (): void => {
    host.tipOpen = true;
    host.tipDismissed = false;
  };
  const leave = (): void => {
    host.tipOpen = false;
    host.tipDismissed = false;
  };
  const focusIn = (): void => {
    host.hadFocus = true;
    enter();
  };
  const focusOut = (): void => {
    host.hadFocus = false;
    leave();
  };
  host.addEventListener('mouseenter', enter);
  host.addEventListener('mouseleave', leave);
  host.addEventListener('focusin', focusIn);
  host.addEventListener('focusout', focusOut);
  const out = (): void => host.cancelConfirm();
  const doc = host.ownerDocument;
  const outside = (event: Event): void => {
    if (host.menuOpen && !event.composedPath().includes(host))
      host.menuOpen = false;
  };
  const onShortcut = (event: KeyboardEvent): void =>
    host.feature<typeof Shortcut>('shortcut')?.handle(
      host,
      host.shortcutHost,
      event,
    );
  host.addEventListener('pointerdown', down);
  for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
    host.addEventListener(name, stopPress);
  host.addEventListener('dblclick', dbl);
  host.addEventListener('contextmenu', ctx);
  host.addEventListener('keydown', key);
  host.addEventListener('focusout', out);
  doc.addEventListener('click', outside, true);
  doc.addEventListener('keydown', onShortcut);
  host.syncShortcut(true);
  host.disposables.add(() => {
    stopPress();
    host.feature<typeof Shortcut>('shortcut')?.release(host);
    for (const name of ['press', 'confirm', 'debounce', 'feedback'])
      host.timer(name);
    host.removeEventListener('pointerdown', down);
    for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
      host.removeEventListener(name, stopPress);
    host.removeEventListener('dblclick', dbl);
    host.removeEventListener('contextmenu', ctx);
    host.removeEventListener('keydown', key);
    host.removeEventListener('mouseenter', enter);
    host.removeEventListener('mouseleave', leave);
    host.removeEventListener('focusin', focusIn);
    host.removeEventListener('focusout', focusOut);
    host.timer('burst');
    if (host.hadFocus && host.focusFallback) {
      try {
        doc.querySelector<HTMLElement>(host.focusFallback)?.focus();
      } catch {
        /* an invalid selector keeps focus where the browser puts it */
      }
    }
    host.removeEventListener('focusout', out);
    doc.removeEventListener('click', outside, true);
    doc.removeEventListener('keydown', onShortcut);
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
