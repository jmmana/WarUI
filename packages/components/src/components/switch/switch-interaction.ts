import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import type { WarSwitch } from './war-switch.js';

/** Executes focus for WarSwitch. */
export function focus(host: SwitchHost, options?: FocusOptions): void {
  (host.button ?? host).focus(options);
}

/** Executes blur for WarSwitch. */
export function blur(host: SwitchHost): void {
  host.button?.blur();
}

/** Handles onKeydown callback for WarSwitch. */
export function onKeydown(host: SwitchHost, event: KeyboardEvent): void {
  if (event.isComposing) return;
  if (event.key === 'Escape') host.tooltipOpen = false;
  const name = event.key === ' ' ? 'Space' : event.key;
  const mapped = host.keyMap().find((k) => k.key === name);
  if (mapped && !event.repeat) host.emit('key', { ...mapped });
  if (event.repeat && (name === 'Space' || name === 'Enter')) {
    event.preventDefault();
    return;
  }
  const keys = host.keymap.split(',').map((k) => k.trim().toLowerCase());
  if (event.key === 'Enter' && (!host.enterToggles || !keys.includes('enter')))
    event.preventDefault();
  else if (event.key === ' ' && !keys.includes('space'))
    event.preventDefault();
  else if (
    keys.includes('arrows') &&
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
  ) {
    event.preventDefault();
    const on = (event.key === 'ArrowRight') !== host.rtl;
    void host.request('keyboard', { checked: on, indeterminate: false });
  }
}

/** Handles onKeyup callback for WarSwitch. */
export function onKeyup(host: SwitchHost, event: KeyboardEvent): void {
  const keys = host.keymap.split(',').map((k) => k.trim().toLowerCase());
  if (event.key === ' ' && !keys.includes('space')) event.preventDefault();
}

/** Handles onShortcut callback for WarSwitch. */
export function onShortcut(host: SwitchHost, event: KeyboardEvent): void {
  if (!host.shortcut || !host.isConnected) return;
  const parts = host.shortcut.toLowerCase().split('+').map((x) => x.trim());
  const key = parts.pop();
  const want = (m: string) => parts.includes(m);
  if (
    event.key.toLowerCase() !== key ||
    event.altKey !== want('alt') ||
    event.ctrlKey !== want('ctrl') ||
    event.shiftKey !== want('shift') ||
    event.metaKey !== want('meta')
  )
    return;
  event.preventDefault();
  void host.request('keyboard');
}

/** Handles onPointerdown callback for WarSwitch. */
export function onPointerdown(host: SwitchHost, event: PointerEvent): void {
  const internals = getSwitchInternals(host);
  if (host.effectivelyDisabled || host.readOnly) return;
  if (host.states) host.toggleAttribute('data-pressed', true);
  internals.dragStart = { x: event.clientX, t: event.timeStamp, moved: false };
  if (host.holdToToggle) {
    host.toggleAttribute('data-holding', true);
    host.style.setProperty('--war-switch-hold', `${host.holdDuration}ms`);
    internals.holdTimer = setTimeout(() => {
      internals.holdTimer = undefined;
      internals.suppressClick = true;
      host.toggleAttribute('data-holding', false);
      void host.request('pointer');
    }, host.holdDuration);
  }
}

/** Handles onPointermove callback for WarSwitch. */
export function onPointermove(host: SwitchHost, event: PointerEvent): void {
  const internals = getSwitchInternals(host);
  const start = internals.dragStart;
  if (!start || !(host.draggable || host.flickVelocity > 0)) return;
  if (Math.abs(event.clientX - start.x) > 4) start.moved = true;
}

/** Handles onPointerend callback for WarSwitch. */
export function onPointerend(host: SwitchHost, event: PointerEvent): void {
  const internals = getSwitchInternals(host);
  host.toggleAttribute('data-pressed', false);
  host.toggleAttribute('data-holding', false);
  if (internals.holdTimer) {
    clearTimeout(internals.holdTimer);
    internals.holdTimer = undefined;
  }
  const start = internals.dragStart;
  internals.dragStart = undefined;
  if (!start || !start.moved || event.type === 'pointercancel') return;
  const dx = event.clientX - start.x;
  const dt = Math.max(1, event.timeStamp - start.t);
  const rect = host.button?.getBoundingClientRect();
  const half = (rect?.width ?? 40) / 4;
  const flick = host.flickVelocity > 0 && Math.abs(dx) / dt >= host.flickVelocity;
  if (!flick && !(host.draggable && Math.abs(dx) >= half)) return;
  internals.suppressClick = true;
  const on = (dx > 0) !== host.rtl;
  void host.request('pointer', { checked: on, indeterminate: false });
}

/** Handles onClick callback for WarSwitch. */
export function onClick(host: SwitchHost, event: MouseEvent): void {
  const internals = getSwitchInternals(host);
  if (internals.suppressClick) {
    internals.suppressClick = false;
    return;
  }
  if (host.holdToToggle && event.detail !== 0) return;
  void host.request(event.detail === 0 ? 'keyboard' : 'pointer');
}

/** Handles onBlur callback for WarSwitch. */
export function onBlur(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  host.tooltipOpen = false;
  if (host.pending) return;
  internals.touched = true;
  if (host.validateOn === 'blur') host.shown = true;
  host.requestUpdate();
}

/** Handles onPromptKey callback for WarSwitch. */
export function onPromptKey(host: SwitchHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    host.answer(false);
  }
}
