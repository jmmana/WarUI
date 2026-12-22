import {
  type WarTourBox,
  type WarTourStep,
  type WarTourPlacement,
  holePath,
  placeCard,
} from './tour-model.js';
import type { TourHost } from './tour-host.js';

/** Returns the card element, when rendered. */
export function getCardElement(host: TourHost): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('.card') ?? null;
}

/** Returns the box of an element with the spotlight padding. */
export function getBoundsOf(host: TourHost): WarTourBox {
  const view = host.ownerDocument.defaultView;
  const region = host.container
    ? host.ownerDocument.querySelector(host.container)
    : null;
  if (region) {
    const rect = region.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    };
  }
  return {
    x: 0,
    y: 0,
    width: view?.innerWidth ?? 1024,
    height: view?.innerHeight ?? 768,
  };
}

/** Measures the targets again and moves the overlay and card. */
export function updatePosition(host: TourHost): void {
  const card = getCardElement(host);
  const step = host.current;
  if (!card || !step || host.mode === 'inline') return;
  const bounds = getBoundsOf(host);
  measureBoxes(host, step);
  renderSpotlight(host, step, bounds);
  applyCardPlacement(host, card, step, bounds);
}

/** Measures the boxes of the highlighted targets. */
export function measureBoxes(host: TourHost, step: WarTourStep): void {
  const padding = step.padding ?? host.spotlightPadding;
  host.boxes = host.targetElements.map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      x: rect.x - padding,
      y: rect.y - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    };
  });
}

/** Draws the overlay holes around the targets. */
export function renderSpotlight(
  host: TourHost,
  step: WarTourStep,
  bounds: WarTourBox,
): void {
  const shape = step.shape ?? host.shape;
  const holes = host.boxes
    .map((box) => holePath(box, shape, host.spotlightRadius, step.path))
    .join('');
  const outer = `M${bounds.x} ${bounds.y}h${bounds.width}v${bounds.height}h${-bounds.width}Z`;
  const dim = host.renderRoot.querySelector<SVGPathElement>('.dim');
  if (dim) {
    dim.setAttribute('d', outer + holes);
    dim.style.setProperty('d', `path("${outer + holes}")`);
  }
  host.renderRoot.querySelector('.ring')?.setAttribute('d', holes);
  const blockers = host.renderRoot.querySelectorAll<HTMLElement>('.blocker');
  blockers.forEach((blocker, i) => {
    const box = host.boxes[i];
    blocker.style.cssText = box
      ? `left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px`
      : 'display:none';
  });
}

/** Places the card next to the highlighted box. */
export function applyCardPlacement(
  host: TourHost,
  card: HTMLElement,
  step: WarTourStep,
  bounds: WarTourBox,
): void {
  const size = {
    width: card.offsetWidth || 320,
    height: card.offsetHeight || 180,
  };
  const type = step.type ?? 'card';
  const first = host.boxes[0];
  const at =
    type === 'banner'
      ? { x: bounds.x + 8, y: bounds.y + 8, side: 'top' as const }
      : placeCard(
          first ?? bounds,
          size,
          bounds,
          !first || type === 'modal'
            ? 'center'
            : (step.placement ?? host.placement),
          {
            flip: host.flip,
            align: step.align,
            gap: host.arrow === 'line' ? 40 : 12,
            rtl: host.direction === 'rtl',
          },
        );
  host.side = at.side;
  card.style.left = `${at.x}px`;
  card.style.top = `${at.y}px`;
  card.dataset['side'] = at.side;
  applyArrowPosition(host, first, { x: at.x, y: at.y, ...size }, at.side);
}

/** Points the arrow at the highlighted box. */
export function applyArrowPosition(
  host: TourHost,
  target: WarTourBox | undefined,
  card: WarTourBox,
  side: WarTourPlacement,
): void {
  const arrow = host.renderRoot.querySelector<HTMLElement>('.arrow');
  const line = host.renderRoot.querySelector('.connector');
  const show = Boolean(target) && side !== 'center' && !host.isSheet;
  if (arrow) arrow.hidden = !show;
  line?.setAttribute('visibility', show ? 'visible' : 'hidden');
  if (!show || !target) return;
  const vertical = side === 'top' || side === 'bottom';
  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));
  const x = vertical
    ? clamp(target.x + target.width / 2, card.x + 12, card.x + card.width - 12)
    : card.x > target.x
      ? card.x
      : card.x + card.width;
  const y = vertical
    ? card.y > target.y
      ? card.y
      : card.y + card.height
    : clamp(
        target.y + target.height / 2,
        card.y + 12,
        card.y + card.height - 12,
      );
  if (arrow) {
    arrow.style.left = `${x - 6}px`;
    arrow.style.top = `${y - 6}px`;
  }
  line?.setAttribute('x1', String(x));
  line?.setAttribute('y1', String(y));
  line?.setAttribute('x2', String(clamp(x, target.x, target.x + target.width)));
  line?.setAttribute(
    'y2',
    String(clamp(y, target.y, target.y + target.height)),
  );
}

/** Keeps the spotlight on a target that moves. */
export function syncFollow(host: TourHost): void {
  host.later(
    'follow',
    () => {
      if (!host.opened || host.paused) return;
      host.position();
      host.syncFollow();
    },
    250,
  );
}
