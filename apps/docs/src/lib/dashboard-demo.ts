/**
 * Shared helpers for the WarDashboardLayout live examples. The dashboard
 * modules are imported by path until they are exported from the
 * `@warlockcode/warui-core` entry point.
 */
export {
  normalizePlacements,
  removeTrack,
  removeTrackFromPlacements,
  resolveColumnTracks,
  spanWidth,
} from '../../../../packages/core/src/dashboard/tracks.js';
export type {
  ResolvedTracks,
  TrackDefinition,
  TrackInput,
} from '../../../../packages/core/src/dashboard/tracks.js';
export {
  forcedColorsCss,
  resolveGridOverlay,
} from '../../../../packages/core/src/dashboard/overlay.js';
export type { GridOverlay } from '../../../../packages/core/src/dashboard/overlay.js';

export interface DemoItem {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FrameLayout {
  rowHeight: number;
  gap: number;
  padding: number;
}

function control(
  doc: Document,
  label: string,
  input: HTMLElement,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  wrapper.style.cssText =
    'display:inline-flex;gap:0.35rem;align-items:center;margin-inline-end:1rem';
  wrapper.append(doc.createTextNode(label), input);
  return wrapper;
}

export function checkbox(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  return control(doc, label, input);
}

export function colorInput(
  doc: Document,
  label: string,
  value: string,
  onChange: (value: string) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'color';
  input.value = value;
  input.addEventListener('input', () => onChange(input.value));
  return control(doc, label, input);
}

export function selectInput(
  doc: Document,
  label: string,
  options: readonly { value: string; label: string }[],
  value: string,
  onChange: (value: string) => void,
): HTMLLabelElement {
  const input = doc.createElement('select');
  for (const option of options) {
    const el = doc.createElement('option');
    el.value = option.value;
    el.textContent = option.label;
    input.append(el);
  }
  input.value = value;
  input.addEventListener('change', () => onChange(input.value));
  return control(doc, label, input);
}

/** A number field. An empty field reports `undefined`. */
export function numberInput(
  doc: Document,
  label: string,
  value: number | undefined,
  onChange: (value: number | undefined) => void,
  attrs: { min?: number; max?: number; step?: number } = {},
  type: 'number' | 'range' = 'number',
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = type;
  if (attrs.min !== undefined) input.min = String(attrs.min);
  if (attrs.max !== undefined) input.max = String(attrs.max);
  if (attrs.step !== undefined) input.step = String(attrs.step);
  input.value = value === undefined ? '' : String(value);
  input.style.inlineSize = type === 'range' ? '12rem' : '5rem';
  input.addEventListener('input', () => {
    const parsed = Number(input.value);
    onChange(input.value === '' || Number.isNaN(parsed) ? undefined : parsed);
  });
  return control(doc, label, input);
}

export function actionButton(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** Calls `onWidth` now and whenever the element width changes. */
export function observeWidth(
  element: HTMLElement,
  onWidth: (width: number) => void,
  fallback = 720,
): void {
  let last = element.clientWidth > 0 ? element.clientWidth : fallback;
  onWidth(last);
  if (typeof ResizeObserver === 'undefined') return;
  new ResizeObserver((entries) => {
    const width = Math.round(entries[0]?.contentRect.width ?? 0);
    if (width > 0 && width !== last) {
      last = width;
      onWidth(width);
    }
  }).observe(element);
}

/** Number of rows occupied by the items. */
export function rowsOf(items: readonly DemoItem[]): number {
  return items.reduce((max, item) => Math.max(max, item.y + item.h), 0);
}

/** Height of the rows area for a number of rows. */
export function rowsHeight(rows: number, layout: FrameLayout): number {
  return rows <= 0 ? 0 : rows * layout.rowHeight + (rows - 1) * layout.gap;
}

/**
 * Replaces the item frames of a stage. Returns the left and right edge of
 * every drawn frame, in the same order as `items`.
 */
export function drawFrames(
  doc: Document,
  stage: HTMLElement,
  geometry: { widths: readonly number[]; offsets: readonly number[] },
  items: readonly DemoItem[],
  layout: FrameLayout,
): { left: number; right: number }[] {
  stage.querySelectorAll('[data-frame]').forEach((node) => node.remove());
  const edges: { left: number; right: number }[] = [];
  for (const item of items) {
    const last = item.x + item.w - 1;
    const left = geometry.offsets[item.x] ?? 0;
    const right = (geometry.offsets[last] ?? 0) + (geometry.widths[last] ?? 0);
    const top = layout.padding + item.y * (layout.rowHeight + layout.gap);
    const el = doc.createElement('div');
    el.dataset.frame = item.id;
    el.tabIndex = 0;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', item.label);
    el.style.cssText = `position:absolute;box-sizing:border-box;z-index:1;overflow:hidden;padding:0.25rem;border:1px solid currentColor;background:rgba(234,88,12,0.45);left:${left}px;top:${top}px;width:${right - left}px;height:${rowsHeight(item.h, layout)}px`;
    el.textContent = item.label;
    stage.append(el);
    edges.push({ left, right });
  }
  return edges;
}