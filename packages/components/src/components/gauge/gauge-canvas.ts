/**
 * Canvas 2D painter for the gauge. The element builds the same shapes it would
 * draw as SVG (paths from the geometry, tick lines, labels, needle) and this
 * module paints them, scaled by `devicePixelRatio`, so a gauge with hundreds of
 * ticks costs one `<canvas>` instead of hundreds of nodes.
 */
export type WarGaugePrimitive =
  | { k: 'path'; part: string; d: string; color?: string }
  | { k: 'line'; part: string; x1: number; y1: number; x2: number; y2: number }
  | { k: 'text'; x: number; y: number; text: string; rotate: number }
  | {
      k: 'circle';
      part: string;
      x: number;
      y: number;
      r: number;
      fill?: string;
    }
  | { k: 'needle'; d: string; angle: number };

export interface WarGaugePaintColors {
  track: string;
  fill: string;
  needle: string;
  tick: string;
  tickLabel: string;
  guide: string;
  thumb: string;
  tickFontSize: number;
}

export interface WarGaugeView {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Resolves the theme custom properties the SVG parts use, from the host. */
export function resolveGaugeColors(host: HTMLElement): WarGaugePaintColors {
  const style = host.ownerDocument.defaultView?.getComputedStyle(host);
  const read = (name: string, fallback: string) =>
    style?.getPropertyValue(name).trim() || fallback;
  const onSurface = read('--war-color-on-surface', style?.color ?? '');
  return {
    track: read(
      '--war-gauge-track-color',
      `color-mix(in srgb, ${onSurface} 14%, transparent)`,
    ),
    fill: read('--war-gauge-fill-color', read('--_tone', onSurface)),
    needle: read('--war-gauge-needle-color', onSurface),
    tick: read('--war-gauge-tick-color', onSurface),
    tickLabel: read('--war-gauge-subtext-color', onSurface),
    guide: `color-mix(in srgb, ${onSurface} 14%, transparent)`,
    thumb: read(
      '--war-gauge-thumb-color',
      read('--war-color-surface', style?.backgroundColor ?? ''),
    ),
    tickFontSize:
      Number.parseFloat(read('--war-gauge-tick-font-size', '9')) || 9,
  };
}

/** Returns the 2D context with the backing store sized and mapped like the SVG viewBox. */
function getGaugeContext(
  canvas: HTMLCanvasElement,
  view: WarGaugeView,
  ratio: number,
): CanvasRenderingContext2D | undefined {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return undefined;
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Same mapping as the SVG viewBox: uniform scale, centred.
  const scale = Math.min(pixelWidth / view.width, pixelHeight / view.height);
  ctx.setTransform(
    scale,
    0,
    0,
    scale,
    (pixelWidth - view.width * scale) / 2 - view.x * scale,
    (pixelHeight - view.height * scale) / 2 - view.y * scale,
  );
  return ctx;
}

/** Fills with one style and restores the previous fill style. */
function applyGaugeFill(
  ctx: CanvasRenderingContext2D,
  style: string,
  apply: () => void,
) {
  const before = ctx.fillStyle;
  ctx.fillStyle = style;
  apply();
  ctx.fillStyle = before;
}

/** Draws one circle primitive: a ring guide, a thumb or the needle cap. */
function renderGaugeCircle(
  ctx: CanvasRenderingContext2D,
  item: Extract<WarGaugePrimitive, { k: 'circle' }>,
  colors: WarGaugePaintColors,
) {
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
  if (item.part === 'ring-guide') {
    ctx.strokeStyle = colors.guide;
    ctx.setLineDash([2, 3]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle =
      item.part === 'thumb' ? (item.fill ?? colors.thumb) : colors.needle;
    ctx.fill();
    if (item.part === 'thumb') {
      ctx.strokeStyle = colors.fill;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

/** Draws one tick label primitive, rotated around its anchor. */
function renderGaugeText(
  ctx: CanvasRenderingContext2D,
  item: Extract<WarGaugePrimitive, { k: 'text' }>,
  colors: WarGaugePaintColors,
) {
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.rotate) ctx.rotate((item.rotate * Math.PI) / 180);
  ctx.fillStyle = colors.tickLabel;
  ctx.font = `${colors.tickFontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.text, 0, 0);
  ctx.restore();
}

/** Draws one primitive with the colours of the gauge. */
function renderGaugePrimitive(
  ctx: CanvasRenderingContext2D,
  item: WarGaugePrimitive,
  colors: WarGaugePaintColors,
) {
  switch (item.k) {
    case 'path': {
      const base =
        item.part.includes('track') && !item.color
          ? colors.track
          : item.part.includes('needle')
            ? colors.needle
            : (item.color ?? colors.fill);
      applyGaugeFill(ctx, base, () => ctx.fill(new Path2D(item.d)));
      break;
    }
    case 'line':
      ctx.strokeStyle = colors.tick;
      ctx.lineWidth = item.part.includes('major') ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(item.x1, item.y1);
      ctx.lineTo(item.x2, item.y2);
      ctx.stroke();
      break;
    case 'text':
      renderGaugeText(ctx, item, colors);
      break;
    case 'circle':
      renderGaugeCircle(ctx, item, colors);
      break;
    case 'needle':
      ctx.save();
      ctx.rotate((item.angle * Math.PI) / 180);
      applyGaugeFill(ctx, colors.needle, () => ctx.fill(new Path2D(item.d)));
      ctx.restore();
      break;
  }
}

/** Paints the primitives into a canvas whose backing store is `css size * ratio`. */
export function paintGauge(
  canvas: HTMLCanvasElement,
  view: WarGaugeView,
  primitives: readonly WarGaugePrimitive[],
  colors: WarGaugePaintColors,
  ratio: number,
): void {
  const ctx = getGaugeContext(canvas, view, ratio);
  if (!ctx) return;
  for (const item of primitives) renderGaugePrimitive(ctx, item, colors);
}
