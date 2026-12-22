import { create } from './multi-select-creation.js';
import type { MultiSelectTagMove } from './ms-keys.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectFocusInIframe, multiSelectIsInsidePress } from './ms-pointer.js';
import { chipElements } from './multi-select-accessibility.js';
import { setOpen } from './multi-select-open-state.js';

/** Executes focus for WarMultiSelect. */
export function focus(host: MultiSelectHost, options?: FocusOptions): void {
  host.input?.focus(options);
}

/** Handles onFocusout callback for WarMultiSelect. */
export function handleFocusout(host: MultiSelectHost, event: FocusEvent): void {
  if (host.renderRoot.contains(event.relatedTarget as Node | null)) return;
  if (host.keepOpen) {
    host.keepOpen = false;
    return;
  }
  host.focused = false;
  host.machine?.send('BLUR');
  host.emit('blur', { relatedTarget: event.relatedTarget });
  host.markAsTouched();
  if (host.commitOnBlur && host.allowCreate && host.query.trim() !== '')
    create(host, host.query);
  setOpen(host, false);
}

/** Executes getActiveOption for WarMultiSelect. */
export function getActiveOption(host: MultiSelectHost): string | undefined {
  return host.results[host.tracker.index]?.label;
}

/** Executes setActiveOption for WarMultiSelect. */
export function setActiveOption(host: MultiSelectHost, value: unknown): boolean {
  const i = host.results.findIndex((o) =>
    Object.is(host.optionModel.committedOf(o), value),
  );
  if (i < 0) return false;
  host.tracker.setActiveIndex(i);
  host.requestUpdate();
  return true;
}

/** Executes moveActive for WarMultiSelect. */
export function moveActive(host: MultiSelectHost, step: number): number {
  const n = host.results.length;
  if (n === 0 || step === 0) return host.tracker.index;
  const dir = step > 0 ? 1 : -1;
  let i = host.tracker.index;
  for (let tries = 0; tries < n; tries++) {
    let next = i + dir;
    if (next < 0 || next >= n) {
      if (!host.loop) break;
      next = (next + n) % n;
    }
    i = next;
    if (!host.results[i]?.disabled) {
      host.tracker.setActiveIndex(i);
      host.requestUpdate();
      return i;
    }
  }
  return host.tracker.index;
}

/** Handles onWindowBlur callback for WarMultiSelect. */
export function handleWindowBlur(host: MultiSelectHost): void {
  if (!host.open || !multiSelectFocusInIframe(document)) return;
  const frame = document.activeElement;
  if (frame && multiSelectIsInsidePress([frame], host, host.outsideIgnore))
    return;
  setOpen(host, false);
}

/** Executes focusTag for WarMultiSelect. */
export function focusTag(host: MultiSelectHost, move: MultiSelectTagMove): void {
  if (move.to === 'input') host.input?.focus();
  else if (move.to === 'tag') chipElements(host)[move.index]?.focus();
}

/** Computes nativeActive for WarMultiSelect. */
export function nativeActive(host: MultiSelectHost): boolean {
  return (
    host.nativeFallback === 'always' ||
    (host.nativeFallback === 'mobile' && host.mobileNow)
  );
}

/** Executes getFocusedPart for WarMultiSelect. */
export function getFocusedPart(host: MultiSelectHost): string | undefined {
  const active = (host.renderRoot as ShadowRoot).activeElement;
  return active?.getAttribute('part')?.split(' ')[0];
}
