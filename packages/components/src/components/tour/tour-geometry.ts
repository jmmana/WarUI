import { type WarTourPlacement, type WarTourShape, type WarTourBox } from './tour-step-types.js';

type CardSide = Exclude<WarTourPlacement, 'center'>;

/** Keeps a card inside the bounds along one axis. */
function clampToBounds(
  value: number,
  min: number,
  size: number,
  length: number,
): number {
  return Math.max(min, Math.min(value, min + length - size));
}

/** Picks the side of the target for the card, flipping to the opposite side when there is no room. */
function pickCardSide(
  target: WarTourBox,
  card: { width: number; height: number },
  bounds: WarTourBox,
  placement: CardSide,
  options: { flip: boolean; gap: number; left: WarTourPlacement },
): CardSide {
  const { flip, gap, left } = options;
  const room: Record<string, number> = {
    top: target.y - bounds.y - gap - card.height,
    bottom:
      bounds.y + bounds.height - target.y - target.height - gap - card.height,
    [left]: target.x - bounds.x - gap - card.width,
    [left === 'start' ? 'end' : 'start']:
      bounds.x + bounds.width - target.x - target.width - gap - card.width,
  };
  const opposite = {
    top: 'bottom',
    bottom: 'top',
    start: 'end',
    end: 'start',
  } as const;
  let side: CardSide = placement;
  if (flip && room[side]! < 0 && room[opposite[side]]! > room[side]!)
    side = opposite[side];
  return side;
}

/** Computes the card corner for a side, aligned to the start, center or end of the target. */
function alignCard(
  target: WarTourBox,
  card: { width: number; height: number },
  side: CardSide,
  options: { align: 'start' | 'center' | 'end'; gap: number; left: WarTourPlacement },
): { x: number; y: number } {
  const { align, gap, left } = options;
  const offset = (start: number, length: number, size: number) =>
    align === 'start'
      ? start
      : align === 'end'
        ? start + length - size
        : start + (length - size) / 2;
  if (side === 'top' || side === 'bottom')
    return {
      x: offset(target.x, target.width, card.width),
      y:
        side === 'top'
          ? target.y - gap - card.height
          : target.y + target.height + gap,
    };
  return {
    x:
      side === left
        ? target.x - gap - card.width
        : target.x + target.width + gap,
    y: offset(target.y, target.height, card.height),
  };
}

/** Puts the card beside a box, flipping and shifting to stay in the bounds. */
export function placeCard(
  target: WarTourBox,
  card: { width: number; height: number },
  bounds: WarTourBox,
  placement: WarTourPlacement,
  options: {
    flip?: boolean;
    align?: 'start' | 'center' | 'end';
    gap?: number;
    rtl?: boolean;
  } = {},
): { x: number; y: number; side: WarTourPlacement } {
  const { flip = true, align = 'center', gap = 12, rtl = false } = options;
  if (placement === 'center')
    return {
      x: bounds.x + (bounds.width - card.width) / 2,
      y: bounds.y + (bounds.height - card.height) / 2,
      side: 'center',
    };
  const left: WarTourPlacement = rtl ? 'end' : 'start';
  const side = pickCardSide(target, card, bounds, placement, {
    flip,
    gap,
    left,
  });
  const { x, y } = alignCard(target, card, side, { align, gap, left });
  return {
    x: clampToBounds(x, bounds.x, card.width, bounds.width),
    y: clampToBounds(y, bounds.y, card.height, bounds.height),
    side,
  };
}

/** SVG path of one highlight hole. */
export function holePath(
  box: WarTourBox,
  shape: WarTourShape,
  radius: number,
  custom = '',
): string {
  const { x, y, width: w, height: h } = box;
  if (shape === 'path' && custom)
    // The custom path is drawn in a 100 by 100 box and stretched.
    return custom.replace(
      /(-?[\d.]+)[ ,]+(-?[\d.]+)/g,
      (_, px: string, py: string) =>
        `${x + (Number(px) / 100) * w} ${y + (Number(py) / 100) * h}`,
    );
  if (shape === 'circle') {
    const r = Math.hypot(w, h) / 2;
    const cx = x + w / 2;
    const cy = y + h / 2;
    return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  }
  const r = Math.min(radius, w / 2, h / 2);
  return `M${x + r} ${y}h${w - r * 2}a${r} ${r} 0 0 1 ${r} ${r}v${h - r * 2}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - r * 2)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - r * 2)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
}
