/** Mobile and responsive helpers for WarMultiSelect (pure). */

export type MultiSelectPanelMode = 'dropdown' | 'sheet' | 'fullscreen';
export type MultiSelectInputModality = 'touch' | 'mouse' | 'keyboard' | 'none';

/** True when the measured width is at or below the breakpoint. */
export function multiSelectIsMobile(
  width: number,
  breakpoint: number,
): boolean {
  return width > 0 && width <= breakpoint;
}

export interface MultiSelectPanelModeInput {
  mode: 'auto' | MultiSelectPanelMode;
  mobileMode: MultiSelectPanelMode;
  mobile: boolean;
  optionCount: number;
  fullscreenThreshold: number;
  modality?: MultiSelectInputModality;
  modalityAware?: boolean;
}

/** Panel mode the field should use right now. */
export function multiSelectResolvePanelMode(
  i: MultiSelectPanelModeInput,
): MultiSelectPanelMode {
  if (i.mode !== 'auto') return i.mode;
  const touch = i.modalityAware && i.modality === 'touch';
  if (!i.mobile && !touch) return 'dropdown';
  if (i.optionCount > i.fullscreenThreshold) return 'fullscreen';
  return i.mobileMode;
}

/** Whether the search input takes focus when the panel opens. */
export function multiSelectShouldAutofocus(
  policy: 'always' | 'never' | 'auto',
  optionCount: number,
  threshold: number,
  mobile: boolean,
): boolean {
  if (policy === 'always') return true;
  if (policy === 'never') return false;
  return !mobile || optionCount >= threshold;
}

/** Nearest snap point to a dragged sheet height (fractions of the viewport). */
export function multiSelectNearestSnap(
  points: readonly number[],
  height: number,
): number {
  if (points.length === 0) return -1;
  let best = 0;
  for (let i = 1; i < points.length; i++)
    if (
      Math.abs((points[i] ?? 0) - height) <
      Math.abs((points[best] ?? 0) - height)
    )
      best = i;
  return best;
}

/** Features a native select cannot show, given the field configuration. */
export function multiSelectNativeUnsupported(c: {
  grouped: boolean;
  hasTemplates: boolean;
  maxSelected?: number;
  virtual: boolean;
  allowCreate: boolean;
}): string[] {
  const out: string[] = [];
  if (c.hasTemplates) out.push('optionTemplate');
  if (c.maxSelected !== undefined) out.push('maxSelected');
  if (c.virtual) out.push('virtualScroll');
  if (c.allowCreate) out.push('allowCreate');
  return out;
}

/** Placeholder for the available width. */
export function multiSelectPlaceholderFor(
  width: number,
  placeholder: string,
  compact: string,
  threshold: number,
): string {
  return compact !== '' && width > 0 && width < threshold
    ? compact
    : placeholder;
}

/** Keyboard inset in px from the layout and visual viewport heights. */
export function multiSelectKeyboardInset(
  layoutHeight: number,
  visualHeight: number,
  offsetTop = 0,
): number {
  return Math.max(0, Math.round(layoutHeight - visualHeight - offsetTop));
}

/** Tap versus scroll: a tap moves less than slop px and ends before pressDelay passes. */
export function multiSelectIsTap(
  dx: number,
  dy: number,
  slop: number,
): boolean {
  return Math.hypot(dx, dy) <= slop;
}
