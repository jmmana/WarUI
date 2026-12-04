/** Layout helpers for WarCopyButton: tooltip flipping, hover reveal and input padding. */

export const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'start', 'end'] as const;
export type WarCopyTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const OPPOSITE: Record<WarCopyTooltipPlacement, WarCopyTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  start: 'end',
  end: 'start',
};

export const oppositePlacement = (
  placement: WarCopyTooltipPlacement,
): WarCopyTooltipPlacement => OPPOSITE[placement];

/**
 * Returns the placement to use: the requested one, or its opposite when the
 * tooltip box (measured at the requested placement) leaves the viewport on
 * that side. `start`/`end` follow the writing direction.
 */
export function flipPlacement(
  placement: WarCopyTooltipPlacement,
  box: Box,
  viewport: { width: number; height: number },
  rtl: boolean,
): WarCopyTooltipPlacement {
  const physicalStart = rtl ? box.right > viewport.width : box.left < 0;
  const physicalEnd = rtl ? box.left < 0 : box.right > viewport.width;
  const overflow =
    placement === 'top'
      ? box.top < 0
      : placement === 'bottom'
        ? box.bottom > viewport.height
        : placement === 'start'
          ? physicalStart
          : physicalEnd;
  return overflow ? OPPOSITE[placement] : placement;
}

/** The element whose hover/focus reveals `host`: its parent, or the shadow host above it. */
function revealParent(host: Element): Element | null {
  if (host.parentElement) return host.parentElement;
  const root = host.getRootNode();
  return root instanceof ShadowRoot ? root.host : null;
}

/**
 * Reports whether the parent of `host` is hovered or has focus inside it.
 * Returns a function that stops listening.
 */
export function watchParentActivity(
  host: Element,
  onChange: (active: boolean) => void,
): () => void {
  const parent = revealParent(host);
  if (!parent) return () => {};
  let hovered = false;
  let focused = false;
  const report = (): void => onChange(hovered || focused);
  const listeners: [string, (event: Event) => void][] = [
    [
      'pointerenter',
      () => {
        hovered = true;
        report();
      },
    ],
    [
      'pointerleave',
      () => {
        hovered = false;
        report();
      },
    ],
    [
      'focusin',
      () => {
        focused = true;
        report();
      },
    ],
    [
      'focusout',
      (event) => {
        const next = (event as FocusEvent).relatedTarget;
        focused = next instanceof Node && parent.contains(next);
        report();
      },
    ],
  ];
  for (const [name, listener] of listeners)
    parent.addEventListener(name, listener);
  return () => {
    for (const [name, listener] of listeners)
      parent.removeEventListener(name, listener);
  };
}

/** Space kept between the typed text and the adornment, in px. */
export const ADORNMENT_GAP = 8;

/**
 * Keeps the end padding of `field` as wide as `host`, so text never runs under
 * the adornment. Restores the previous inline value when disposed.
 */
export function adaptFieldPadding(
  host: HTMLElement,
  field: HTMLElement,
): () => void {
  const previous = field.style.paddingInlineEnd;
  const apply = (): void => {
    const width = Math.ceil(host.getBoundingClientRect().width);
    field.style.paddingInlineEnd = `${width + ADORNMENT_GAP}px`;
  };
  apply();
  const observer =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(apply);
  observer?.observe(host);
  return () => {
    observer?.disconnect();
    field.style.paddingInlineEnd = previous;
  };
}
