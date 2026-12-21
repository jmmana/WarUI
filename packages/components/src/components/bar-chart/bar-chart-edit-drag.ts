import { limitsOf } from './bar-chart-edit-rules.js';
import type { BarShape } from './bar-chart-layout.js';

import type { WarBarChartEditing } from './bar-chart-edit-types.js';

import type { EditController } from './bar-chart-edit.js';

import { computeConstrainedValue } from './bar-chart-edit-draft.js';

import { canEditTarget } from './bar-chart-edit-draft.js';

/** Computes the data value under a pixel offset. */
export function computeValueFromPixel(
  c: EditController,
  pixel: number,
): number {
  const { scale, low, high } = c.host.geometry;
  const a = scale(low);
  return low + ((pixel - a) / (scale(high) - a || 1)) * (high - low);
}

/** Computes the data value under a pointer while dragging a bar. */
function computeDragValue(
  c: EditController,
  shape: BarShape,
  event: PointerEvent,
  box: DOMRect,
  options: WarBarChartEditing,
): number {
  const { horizontal, stacked, low, high } = c.host.geometry;
  const pixel = horizontal ? event.clientX - box.left : event.clientY - box.top;
  let value = c.invert(pixel);
  if (stacked) {
    // The value of a segment is measured from where it starts.
    const base = c.invert(horizontal ? shape.x : shape.y + shape.height);
    value -= base;
  }
  const mode = options.dragAxisMode ?? 'fixed';
  if (mode === 'fixed') value = Math.min(high, Math.max(low, value));
  else if (mode === 'expandLive') updateDomainGrowth(c, value);
  return value;
}

/** Commits the dragged value, or cancels when it did not change. */
function handleDrag(c: EditController): void {
  const draft = c.draft;
  if (!draft) return;
  if (draft.value === draft.previous) c.cancel();
  else void c.commit();
}

/** Tells whether a touch must be held before the drag starts. */
function isLongPressStart(
  options: WarBarChartEditing,
  start: PointerEvent,
): boolean {
  return (
    options.touchActivation === 'longPress' && start.pointerType === 'touch'
  );
}

/** Follows the pointer from a handle until it is released. */
export function handleBarDrag(
  c: EditController,
  shape: BarShape,
  category: string,
  start: PointerEvent,
): void {
  const target = { category, series: shape.series };
  if (!canEditTarget(c, target)) return;
  const options = c.options;
  const box = (start.target as Element).closest('svg')!.getBoundingClientRect();
  let isActive = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const activate = () => {
    isActive = c.begin(category, shape.series);
  };
  if (isLongPressStart(options, start))
    timer = setTimeout(activate, options.longPressDelay ?? 400);
  else {
    start.preventDefault();
    activate();
  }
  const move = (event: PointerEvent) => {
    if (!isActive) {
      // Moving before the long press ends means the page is scrolling.
      if (Math.abs(event.clientY - start.clientY) > 10) stop();
      return;
    }
    const value = computeDragValue(c, shape, event, box, options);
    const modifier = options.snapModifierKey ?? 'alt';
    c.move(value, !event[`${modifier}Key`]);
  };
  const stop = () => {
    clearTimeout(timer);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('keydown', escape);
  };
  const up = () => {
    stop();
    handleDrag(c);
  };
  const escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    stop();
    c.cancel();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('keydown', escape);
}

/** Grows the value domain to fit a dragged value. */
export function updateDomainGrowth(c: EditController, value: number): void {
  const { low, high } = c.host.geometry;
  const step = c.options.axisExpandStep ?? (high - low) / 5;
  if (value <= high && value >= low) return;
  c.expand = {
    min: value < low ? Math.floor(value / step) * step : low,
    max: value > high ? Math.ceil(value / step) * step : high,
  };
}

/** Opens the typed value editor of a bar. */
export function openValueEditor(
  c: EditController,
  category: string,
  series: number,
  from: 'enter' | 'dblclick',
) {
  const trigger = c.options.inlineEditorTrigger ?? 'both';
  if (!c.options.inlineEditor) return false;
  if (trigger !== 'both' && trigger !== from) return false;
  if (!c.begin(category, series)) return false;
  c.typing = true;
  void c.host.updateComplete.then(() =>
    c.host.renderRoot
      .querySelector<HTMLInputElement>('.value-editor')
      ?.select(),
  );
  return true;
}

/** Applies the value typed in the editor. */
export async function applyTypedValue(
  c: EditController,
  text: string,
): Promise<void> {
  const value = (c.options.parseValue ?? Number)(text);
  if (!c.draft || !text.trim() || !Number.isFinite(value)) {
    c.cancel();
    return;
  }
  await c.commit(computeConstrainedValue(c, c.draft, value, false));
}

/** Keys of a focused bar. Returns true when the key was used. */
export function handleBarKey(
  c: EditController,
  event: KeyboardEvent,
  category: string,
  series: number,
): boolean {
  const target = { category, series };
  if (!canEditTarget(c, target) || c.options.keyboard === false) return false;
  if (event.key === 'Enter') return c.openEditor(category, series, 'enter');
  const up = c.host.geometry.horizontal ? 'ArrowRight' : 'ArrowUp';
  const down = c.host.geometry.horizontal ? 'ArrowLeft' : 'ArrowDown';
  const options = c.options;
  const step = options.step ?? 1;
  const large = options.largeStep ?? step * 10;
  const { min, max } = limitsOf(
    options,
    c.rows()[c.rowOf(category)],
    c.host.seriesNames[series]!,
  );
  const now = c.valueOf(target);
  const value = {
    [up]: now + step,
    [down]: now - step,
    PageUp: now + large,
    PageDown: now - large,
    Home: Number.isFinite(min) ? min : undefined,
    End: Number.isFinite(max) ? max : undefined,
  }[event.key];
  if (value === undefined) return false;
  event.preventDefault();
  event.stopPropagation();
  const repeat = event.repeat && options.keyRepeatGrouping !== false;
  void c.setValue(category, series, value, { recordHistory: !repeat });
  return true;
}

/** Undo and redo shortcuts while the chart has focus. */
export function handleEditShortcut(
  c: EditController,
  event: KeyboardEvent,
): boolean {
  if (!c.enabled || c.options.historyShortcuts === false) return false;
  if (!event.ctrlKey && !event.metaKey) return false;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return false;
  event.preventDefault();
  if (key === 'y' || event.shiftKey) c.redo();
  else c.undo();
  return true;
}
