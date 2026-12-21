/** Tooltip placement, templates, selection rules and chart links. */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Side = 'top' | 'bottom' | 'left' | 'right';

/** Places a tooltip box on one side of its anchor. */
function computeTooltip(
  anchor: Rect,
  size: { width: number; height: number },
  gap: number,
  side: Side,
) {
  return {
    placement: side,
    x:
      side === 'left'
        ? anchor.x - size.width - gap
        : side === 'right'
          ? anchor.x + anchor.width + gap
          : anchor.x + anchor.width / 2 - size.width / 2,
    y:
      side === 'top'
        ? anchor.y - size.height - gap
        : side === 'bottom'
          ? anchor.y + anchor.height + gap
          : anchor.y + anchor.height / 2 - size.height / 2,
  };
}

/** Top-left of a tooltip next to `anchor`, flipped and shifted into `bounds`. */
export function computeTooltipPosition(
  anchor: Rect,
  size: { width: number; height: number },
  bounds: Rect,
  options: {
    placement?: Side | 'auto';
    offset?: number;
    collision?: 'shift' | 'none';
    negative?: boolean;
  } = {},
): { x: number; y: number; placement: Side } {
  const gap = options.offset ?? 8;
  const at = (side: Side) => computeTooltip(anchor, size, gap, side);
  // Only the main axis decides a flip; the other one is shifted into place.
  const fits = (p: { x: number; y: number; placement: Side }) =>
    p.placement === 'left' || p.placement === 'right'
      ? p.x >= bounds.x && p.x + size.width <= bounds.x + bounds.width
      : p.y >= bounds.y && p.y + size.height <= bounds.y + bounds.height;
  const wanted =
    !options.placement || options.placement === 'auto'
      ? options.negative
        ? 'bottom'
        : 'top'
      : options.placement;
  if (options.collision === 'none') return at(wanted);
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
  } as const;
  const found = [wanted, opposite[wanted]].map(at).find(fits) ?? at(wanted);
  const clamp = (v: number, low: number, high: number) =>
    Math.max(low, Math.min(v, high));
  return {
    placement: found.placement,
    x: clamp(found.x, bounds.x, bounds.x + bounds.width - size.width),
    y: clamp(found.y, bounds.y, bounds.y + bounds.height - size.height),
  };
}

/** Fills `{placeholders}` of an HTML template and drops anything scriptable. */
export function fillTemplate(
  template: string,
  values: Record<string, string>,
): DocumentFragment {
  const escape = (text: string) =>
    text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const filled = template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key === 'rows'
      ? values.rows!
      : key in values
        ? escape(values[key]!)
        : match,
  );
  const body = new DOMParser().parseFromString(filled, 'text/html').body;
  body
    .querySelectorAll('script,iframe,object,embed,link,meta,form,style')
    .forEach((node) => node.remove());
  for (const node of body.querySelectorAll('*'))
    for (const { name, value } of [...node.attributes])
      if (
        name.startsWith('on') ||
        /^\s*(javascript|data|vbscript):/i.test(value)
      )
        node.removeAttribute(name);
  const fragment = document.createDocumentFragment();
  fragment.append(...body.childNodes);
  return fragment;
}

/** Applies `isSelectable`, the limit and the `before` hook to a selection. */
export function constrainSelection(
  next: string[],
  current: readonly string[],
  options: {
    isSelectable?: (key: string) => boolean;
    maxSelection?: number;
    onLimit?: 'block' | 'replaceOldest';
    beforeChange?: (next: string[]) => boolean | string[] | void;
  },
): string[] | undefined {
  let keys = options.isSelectable
    ? next.filter((key) => options.isSelectable!(key))
    : next;
  const max = options.maxSelection;
  if (max !== undefined && keys.length > max) {
    if (options.onLimit === 'replaceOldest') keys = keys.slice(-max);
    else if (keys.length > current.length) return undefined;
  }
  const answer = options.beforeChange?.(keys);
  if (answer === false) return undefined;
  return Array.isArray(answer) ? answer : keys;
}

export interface Linked {
  linkGroup: string | undefined;
  /** Group of `sync`; wins over `linkGroup`. */
  syncGroup?: string;
  receiveLink(kind: 'hover' | 'selection' | 'hidden', value: unknown): void;
}

const groups = new Set<Linked>();

export const joinLinks = (chart: Linked): void => {
  groups.add(chart);
};
export const leaveLinks = (chart: Linked): void => {
  groups.delete(chart);
};

/** Tells the other charts of the same `linkGroup`. */
export function shareLink(
  from: Linked,
  kind: 'hover' | 'selection' | 'hidden',
  value: unknown,
): void {
  const name = from.syncGroup ?? from.linkGroup;
  if (!name) return;
  for (const chart of groups)
    if (chart !== from && (chart.syncGroup ?? chart.linkGroup) === name)
      chart.receiveLink(kind, value);
}

export { computeTooltipPosition as tooltipPosition };
