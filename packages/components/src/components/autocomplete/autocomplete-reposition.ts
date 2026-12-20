import type { AutocompleteHost } from './autocomplete-host.js';
import { getAutoCompletePosition } from './autocomplete-position.js';

/** Computes the popup placement against its anchor and boundary. */
export function computePopupPlacement(
  host: AutocompleteHost,
  list: HTMLElement,
  base: HTMLElement,
) {
  const anchorEl =
    host.anchorElement === 'input'
      ? (host.input ?? base)
      : host.anchorElement === 'wrapper'
        ? base
        : host.anchorElement;
  const a = anchorEl.getBoundingClientRect();
  const boundary = host.collisionBoundary?.getBoundingClientRect() ?? {
    top: 0,
    left: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  };
  const cap =
    host.listMaxHeight ??
    parseFloat(
      getComputedStyle(host).getPropertyValue(
        '--war-autocomplete-max-height',
      ),
    ) ??
    256;
  const legacy = host.popupPlacement === 'top' ? 'top-start' : undefined;
  const result = getAutoCompletePosition({
    anchor: a,
    popup: { width: list.offsetWidth, height: list.scrollHeight },
    boundary,
    placement: legacy ?? host.listPlacement,
    flip: host.flip,
    minSpace: host.flipMinSpace,
    shift: host.shift,
    padding: host.collisionPadding,
    gap: host.popupGap ?? 4,
    ...(Number.isFinite(cap) ? { maxHeight: cap } : {}),
    fitToAvailableSpace: host.fitToAvailableSpace,
    minHeight: host.minPopupHeight,
    rtl: getComputedStyle(host).direction === 'rtl',
  });
  return { a, boundary, result };
}

/** Pins the popup with fixed positioning, or releases it. */
export function applyFixedPosition(
  host: AutocompleteHost,
  list: HTMLElement,
  a: DOMRect,
  result: ReturnType<typeof getAutoCompletePosition>,
  fixed: boolean,
): void {
  if (fixed) {
    const above = result.placement.startsWith('top');
    const gap = host.popupGap ?? 4;
    list.style.position = 'fixed';
    list.style.insetInlineStart = `${a.left + result.shiftX}px`;
    list.style.insetInlineEnd = 'auto';
    list.style.inlineSize = `${a.width}px`;
    list.style.insetBlockStart = above
      ? `${Math.max(0, a.top - gap - Math.min(list.scrollHeight, result.maxHeight))}px`
      : `${a.bottom + gap}px`;
    list.style.insetBlockEnd = 'auto';
    list.style.translate = 'none';
    list.style.margin = '0';
  } else if (list.style.position === 'fixed') {
    for (const p of [
      'position',
      'inset-inline-start',
      'inset-inline-end',
      'inline-size',
      'inset-block-start',
      'inset-block-end',
      'translate',
      'margin',
    ])
      list.style.removeProperty(p);
  }
}

/** Sets the placement attributes, variables and events. */
export function applyPlacementState(
  host: AutocompleteHost,
  a: DOMRect,
  boundary: { top: number; bottom: number },
  result: ReturnType<typeof getAutoCompletePosition>,
): void {
  host.setAttribute(
    'data-placement',
    result.placement.split('-')[0] ?? 'bottom',
  );
  host.toggleAttribute('data-flipped', result.flipped);
  host.toggleAttribute('data-shifted', result.shifted);
  host.toggleAttribute(
    'data-anchor-hidden',
    host.hideWhenDetached &&
      (a.bottom < boundary.top || a.top > boundary.bottom),
  );
  host.style.setProperty('--war-autocomplete-shift', `${result.shiftX}px`);
  if (host.fitToAvailableSpace)
    host.style.setProperty(
      '--war-autocomplete-max-height',
      `${result.maxHeight}px`,
    );
  if (result.placement !== host.lastPlacement) {
    host.lastPlacement = result.placement;
    host.emit('placement-change', {
      placement: result.placement,
      flipped: result.flipped,
    });
  }
  host.emit('position-update', result);
}
