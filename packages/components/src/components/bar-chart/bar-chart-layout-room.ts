/** Plot rectangle and extra value axis placement of `war-bar-chart`. */
import type { SecondAxis, ValueDomains } from './bar-chart-layout-domain.js';
import type { BarLayoutInput } from './bar-chart-layout.js';

export type PlacedAxis = SecondAxis & {
  side: 'start' | 'end';
  distance: number;
  size: number;
};

/** Normalizes the padding option to four sides. */
function resolvePadding(input: BarLayoutInput) {
  return typeof input.padding === 'number'
    ? {
        top: input.padding,
        right: input.padding,
        bottom: input.padding,
        left: input.padding,
      }
    : (input.padding ?? {});
}

/** Computes the width of the primary value labels. */
function computeLabelWidth(input: BarLayoutInput, domains: ValueDomains) {
  const categoryAxis = input.categoryAxis ?? {};
  const levelRoom = input.levelRoom ?? 0;
  return (
    Math.min(
      input.width / 3,
      Math.min(
        input.labelLength(domains.ticks) * 7,
        input.horizontal ? (categoryAxis.maxWidth ?? Infinity) : Infinity,
      ) + 12,
    ) + (input.horizontal ? levelRoom : 0)
  );
}

/** Places the secondary axes outward from the primary axis on their side. */
function computeSecondAxes(
  input: BarLayoutInput,
  domains: ValueDomains,
  seed: { start: number; end: number },
) {
  const room = { ...seed };
  const placedAxes: PlacedAxis[] = domains.second.map((a) => {
    const side = a.spec.position ?? 'end';
    const size =
      a.spec.visible === false
        ? 0
        : Math.min(input.width / 4, input.labelLength(a.ticks) * 7 + 12) +
          (a.spec.title ? 18 : 0);
    const gapPx = room[side] ? (a.spec.gap ?? 8) : 0;
    const distance = room[side] + gapPx + (a.spec.offset ?? 0);
    room[side] = distance + size;
    return { ...a, side, distance, size };
  });
  return { placedAxes, room };
}

/** Computes the room before and after the plot taken by the value labels. */
function computeValueRooms(input: BarLayoutInput, labels: number) {
  const { horizontal } = input;
  const categoryAxis = input.categoryAxis ?? {};
  const valueAxis = input.valueAxis ?? {};
  const valueTitle = valueAxis.title ? 18 : 0;
  const categoryTitle = categoryAxis.title ? 18 : 0;
  const atEnd = valueAxis.position === 'end';
  const flip = horizontal && input.categoryEnd;
  const startRoom = horizontal
    ? flip
      ? 40
      : labels + categoryTitle
    : atEnd
      ? 8
      : labels + valueTitle;
  const endRoom = horizontal
    ? flip
      ? labels + categoryTitle
      : 40
    : atEnd
      ? labels + valueTitle
      : 8;
  return { startRoom, endRoom };
}

/** Computes the plot rectangle and the placement of the secondary axes. */
export function computePlotRoom(input: BarLayoutInput, domains: ValueDomains) {
  const { horizontal, width, height } = input;
  const categoryAxis = input.categoryAxis ?? {};
  const valueAxis = input.valueAxis ?? {};
  const pad = resolvePadding(input);
  const levelRoom = input.levelRoom ?? 0;
  const labels = computeLabelWidth(input, domains);
  const valueTitle = valueAxis.title ? 18 : 0;
  const categoryTitle = categoryAxis.title ? 18 : 0;
  const atEnd = valueAxis.position === 'end';
  const { startRoom, endRoom } = computeValueRooms(input, labels);
  const categoryRoom = horizontal ? 24 : (input.categoryRoom ?? 24) + levelRoom;
  const onTop = !horizontal && input.categoryTop;
  const bottomRoom = onTop
    ? 12
    : categoryRoom + (horizontal ? valueTitle : categoryTitle);
  // Further axes stack outward from the primary axis on their side.
  const seed = { start: 0, end: 0 };
  if (horizontal) seed.start = 16 + valueTitle;
  else seed[atEnd ? 'end' : 'start'] = labels + valueTitle;
  const { placedAxes, room } = computeSecondAxes(input, domains, seed);
  const primarySide =
    (valueAxis.position === 'end') === !horizontal ? 'end' : 'start';
  const extra = { start: room.start - seed.start, end: room.end - seed.end };
  const left = startRoom + (!horizontal ? extra.start : 0) + (pad.left ?? 0);
  const top =
    16 +
    (pad.top ?? 0) +
    (onTop ? categoryRoom + categoryTitle - 16 : 0) +
    (horizontal ? extra.end : 0);
  const rightRoom = endRoom + (!horizontal ? extra.end : 0);
  const lowerRoom = bottomRoom + (horizontal ? extra.start : 0);
  const plot = {
    x: left,
    y: top,
    width: Math.max(0, width - left - rightRoom - (pad.right ?? 0)),
    height: Math.max(0, height - top - lowerRoom - (pad.bottom ?? 0)),
  };
  return { plot, placedAxes, primarySide };
}
