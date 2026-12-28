import { html, nothing } from 'lit';

/*
 * The composer's input is a native textarea with auto-grow and a resize handle
 * that also works from the keyboard, so that `war-text-area` and its features
 * stay out of the composer's bundle.
 */

/**
 * Fires one of the `war-text-area-*` events that reached apps through the
 * composer; false when a listener cancelled it.
 */
export function emitInputEvent(
  host: EventTarget,
  name: 'focus' | 'blur' | 'input',
  detail: Record<string, unknown>,
): boolean {
  return host.dispatchEvent(
    new CustomEvent(`war-text-area-${name}`, {
      bubbles: true,
      composed: true,
      cancelable: name === 'input',
      detail,
    }),
  );
}

/** Heights the user chose with the handle, by textarea. */
const chosen = new WeakMap<HTMLTextAreaElement, number>();

/** In pixels; 24 where the style gives no length (`normal`, or no layout). */
const getLineHeight = (area: HTMLTextAreaElement) => {
  const value = getComputedStyle(area).lineHeight;
  return (value.endsWith('px') && parseFloat(value)) || 24;
};

/** Fits the height to the text, up to `maxRows`, or to the chosen height. */
export function applyInputHeight(
  area: HTMLTextAreaElement,
  maxRows: number,
): void {
  const style = getComputedStyle(area);
  const padding =
    (parseFloat(style.paddingTop) || 0) +
    (parseFloat(style.paddingBottom) || 0);
  const limit = maxRows * getLineHeight(area) + padding;
  area.style.height = 'auto';
  const content = area.scrollHeight;
  const height = chosen.get(area) ?? Math.min(content, limit);
  if (height > 0) area.style.height = `${height}px`;
  area.style.overflowY = height > 0 && content > height ? 'auto' : 'hidden';
}

function setChosenHeight(
  area: HTMLTextAreaElement,
  height: number | undefined,
  maxRows: number,
): void {
  if (height === undefined) chosen.delete(area);
  else chosen.set(area, Math.max(getLineHeight(area), height));
  applyInputHeight(area, maxRows);
}

const getArea = (event: Event) =>
  (event.currentTarget as HTMLElement).parentElement!.querySelector(
    'textarea',
  )!;

/** The handle: arrow keys resize, Home restores auto-grow, a drag follows the pointer. */
export function renderResizeHandle(
  label: string,
  maxRows: number,
  disabled: boolean,
) {
  if (disabled) return nothing;
  const handleKey = (event: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1, Home: 0 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const area = getArea(event);
    const height = step
      ? area.offsetHeight + step * getLineHeight(area)
      : undefined;
    setChosenHeight(area, height, maxRows);
  };
  const handlePointer = (down: PointerEvent) => {
    const handle = down.currentTarget as HTMLElement;
    const area = getArea(down);
    const from = area.offsetHeight - down.clientY;
    const handleMove = (move: PointerEvent) =>
      setChosenHeight(area, from + move.clientY, maxRows);
    handle.setPointerCapture?.(down.pointerId);
    handle.addEventListener('pointermove', handleMove);
    handle.addEventListener(
      'lostpointercapture',
      () => handle.removeEventListener('pointermove', handleMove),
      { once: true },
    );
  };
  return html`<button
    type="button"
    aria-label=${label}
    @keydown=${handleKey}
    @pointerdown=${handlePointer}
  >
    <span aria-hidden="true"></span>
  </button>`;
}

/** Keeps the height right when a narrower box wraps the same text over more lines. */
export function createWidthWatcher(
  area: HTMLTextAreaElement,
  getMaxRows: () => number,
): ResizeObserver | undefined {
  if (typeof ResizeObserver !== 'function') return undefined;
  let width = 0;
  const watcher = new ResizeObserver(() => {
    if (area.offsetWidth === width) return;
    width = area.offsetWidth;
    applyInputHeight(area, getMaxRows());
  });
  watcher.observe(area);
  return watcher;
}

/**
 * The text an edit leaves in the draft, with the event that could refuse it:
 * nothing when a listener did, after putting the previous text back.
 */
export function getEditDetail(
  host: EventTarget,
  area: HTMLTextAreaElement,
  previousValue: string,
) {
  const detail = {
    value: area.value,
    previousValue,
    programmatic: false,
    source: 'user',
  };
  if (emitInputEvent(host, 'input', detail)) return detail;
  area.value = previousValue;
  return undefined;
}

/** Whether this key sends the draft: Enter, or Ctrl/Cmd+Enter in `mod+enter` mode, outside an IME. */
export function isSubmitKey(event: KeyboardEvent, submitKey: string): boolean {
  if (event.key !== 'Enter') return false;
  if (event.isComposing || event.keyCode === 229) return false;
  const mod = event.ctrlKey || event.metaKey;
  return submitKey === 'mod+enter'
    ? mod
    : !event.shiftKey && !event.altKey && !mod;
}

/** Sends `war-change` with the detail that reached apps from `war-text-area`. */
export function emitChange(
  host: EventTarget,
  detail: Record<string, unknown>,
): void {
  host.dispatchEvent(
    new CustomEvent('war-change', { bubbles: true, composed: true, detail }),
  );
}

/** Why the composer is disabled; nothing without a reason. */
export function renderDisabledReason(reason: string) {
  if (!reason) return nothing;
  return html`<p part="disabled-reason" id="reason" role="note">${reason}</p>`;
}
