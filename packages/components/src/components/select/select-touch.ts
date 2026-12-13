export type WarSelectDensity = 'compact' | 'comfortable';

/** Comfortable density for a coarse primary pointer; an override wins. */
export function densityForPointer(
  coarse: boolean,
  override?: WarSelectDensity,
): WarSelectDensity {
  return override ?? (coarse ? 'comfortable' : 'compact');
}

export interface TouchSample {
  x: number;
  y: number;
  time: number;
}

/** A tap moves less than `slop` pixels and lasts less than `maxMs`. */
export function isTap(
  start: TouchSample,
  end: TouchSample,
  slop = 10,
  maxMs = 500,
): boolean {
  return (
    Math.hypot(end.x - start.x, end.y - start.y) < slop &&
    end.time - start.time < maxMs
  );
}

/** Native `<select>` model for a flat or grouped option list. */
export interface NativeOption {
  label: string;
  value: string;
  group?: string;
}

/** Builds a native `<select>` that mirrors options, groups and multi-select. */
export function toNativeSelect(
  options: readonly NativeOption[],
  selected: readonly string[],
  multiple: boolean,
): HTMLSelectElement {
  const select = document.createElement('select');
  select.multiple = multiple;
  const groups = new Map<string, HTMLElement>();
  for (const option of options) {
    const node = document.createElement('option');
    node.value = option.value;
    node.textContent = option.label;
    node.selected = selected.includes(option.value);
    let parent: HTMLElement = select;
    if (option.group) {
      let group = groups.get(option.group);
      if (!group) {
        group = document.createElement('optgroup');
        group.setAttribute('label', option.group);
        groups.set(option.group, group);
        select.append(group);
      }
      parent = group;
    }
    parent.append(node);
  }
  return select;
}

/** Normalises a native select back to the WarSelect value format. */
export function fromNativeSelect(select: HTMLSelectElement): string | string[] {
  const values = Array.from(select.selectedOptions, (o) => o.value);
  return select.multiple ? values : (values[0] ?? '');
}

/** Pixels the on-screen keyboard covers, from the visual viewport. */
export function keyboardInset(
  viewport: Pick<VisualViewport, 'height' | 'offsetTop'>,
  windowHeight: number,
): number {
  return Math.max(0, windowHeight - viewport.height - viewport.offsetTop);
}

/** Whether a drag on a sheet should dismiss it, by distance or velocity. */
export function shouldDismissSwipe(
  distance: number,
  durationMs: number,
  sheetHeight: number,
): boolean {
  const velocity = distance / Math.max(1, durationMs);
  return distance > sheetHeight * 0.3 || velocity > 0.5;
}

/** Whether leaving would drop uncommitted multi-select changes. */
export const needsDismissConfirm = (
  pending: readonly unknown[],
  committed: readonly unknown[],
): boolean =>
  pending.length !== committed.length ||
  pending.some((v, i) => v !== committed[i]);

/** Closest snap point (fractions of full height) to the current height. */
export function nearestSnap(
  height: number,
  full: number,
  snaps: readonly number[] = [0.5, 1],
): number {
  const ratio = height / full;
  return snaps.reduce((a, b) =>
    Math.abs(b - ratio) < Math.abs(a - ratio) ? b : a,
  );
}

/** Pushes a history entry while a picker is open so Back closes it; returns the cleanup. */
export function closeOnBack(close: () => void): () => void {
  history.pushState({ warSelect: true }, '');
  const listener = () => close();
  addEventListener('popstate', listener, { once: true });
  return () => {
    removeEventListener('popstate', listener);
    if ((history.state as { warSelect?: boolean } | null)?.warSelect)
      history.back();
  };
}

/** Whether a touch starts inside the OS edge-gesture zone and should be ignored. */
export const inEdgeZone = (x: number, width: number, zone = 20): boolean =>
  x < zone || x > width - zone;

/** Light haptic tap where the Vibration API exists; returns whether it fired. */
export function haptic(ms = 10): boolean {
  return typeof navigator.vibrate === 'function' && navigator.vibrate(ms);
}
