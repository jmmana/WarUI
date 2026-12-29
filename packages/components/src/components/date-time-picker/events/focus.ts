import { getSource, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';

/** The part of the picker an element is. */
function computePart(ctx: PickerEvents, node: Element | undefined): string {
  if (!node) return 'input';
  if (node.matches('[data-cell]')) return 'grid';
  if (node.matches('input')) return ctx.host.activeSegment ? `segment:${ctx.host.activeSegment}` : 'input';
  if (node.matches('[part~=trigger]')) return 'trigger';
  return node.closest('[part~=popup], [part~=sheet]') ? 'popup' : (node.getAttribute('part') ?? 'input');
}

/** One `focus` on entry and one `blur` on exit of the whole picker; returns the undo. */
export function syncFocusEvents(ctx: PickerEvents): () => void {
  const { host } = ctx;
  let isInside = host.matches(':focus-within');
  let part = 'input';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const leave = (reason: 'focus-out' | 'window-blur', relatedTarget: EventTarget | null): void => {
    if (!isInside) return;
    isInside = false;
    const source = reason === 'window-blur' ? 'system' : getSource(ctx);
    emitEvent(ctx, 'blur', { reason, target: part, relatedTarget }, { source });
  };
  const enter = (event: Event): void => {
    clearTimeout(timer);
    part = computePart(ctx, event.composedPath()[0] as Element);
    if (isInside) return;
    isInside = true;
    emitEvent(ctx, 'focus', { reason: 'focus-in', target: part, relatedTarget: (event as FocusEvent).relatedTarget });
  };
  const out = (event: Event): void => {
    const next = (event as FocusEvent).relatedTarget as Node | null;
    if (next && (next === host || host.contains(next) || host.renderRoot.contains(next))) return;
    clearTimeout(timer);
    // A redrawn cell or a closing popup hands the focus back in the same task.
    timer = setTimeout(() => {
      if (host.ownerDocument.activeElement !== host && !host.matches(':focus-within')) leave('focus-out', next);
    });
  };
  const window = (): void => leave('window-blur', null);
  host.addEventListener('focusin', enter);
  host.addEventListener('focusout', out);
  globalThis.addEventListener('blur', window);
  return () => {
    clearTimeout(timer);
    host.removeEventListener('focusin', enter);
    host.removeEventListener('focusout', out);
    globalThis.removeEventListener('blur', window);
  };
}
