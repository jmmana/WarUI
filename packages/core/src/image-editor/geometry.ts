/**
 * Coordinates of the editor. "Source" pixels belong to the original image; the
 * "frame" is that image after flip, quarter turns and fine rotation (scaled up
 * so that no empty corner shows).
 */
import type { EditRect, EditSize, ImageEditState } from './state.js';

/** Canvas matrix `[a, b, c, d, e, f]`. */
export type Matrix = [number, number, number, number, number, number];
export type Point = [number, number];

type Turned = Pick<ImageEditState, 'rotate' | 'straighten' | 'flip'>;

/** Size of the frame: the source, with its sides swapped by a quarter turn. */
export function frameSize(size: EditSize, rotate: number): EditSize {
  return rotate % 180
    ? { width: size.height, height: size.width }
    : { width: size.width, height: size.height };
}

/** How much a finely rotated image must grow to still cover its frame. */
export function coverScale(frame: EditSize, degrees: number): number {
  const angle = Math.abs((degrees * Math.PI) / 180);
  const ratio = Math.max(
    frame.width / frame.height,
    frame.height / frame.width,
  );
  return Math.cos(angle) + Math.sin(angle) * ratio;
}

/** Matrix from source pixels to frame pixels. */
export function sourceMatrix(size: EditSize, state: Turned): Matrix {
  const frame = frameSize(size, state.rotate);
  const angle = ((state.rotate + state.straighten) * Math.PI) / 180;
  const scale = coverScale(frame, state.straighten);
  const mirror = state.flip ? -1 : 1;
  const a = scale * Math.cos(angle) * mirror;
  const b = scale * Math.sin(angle) * mirror;
  const c = -scale * Math.sin(angle);
  const d = scale * Math.cos(angle);
  return [
    a,
    b,
    c,
    d,
    frame.width / 2 - (a * size.width + c * size.height) / 2,
    frame.height / 2 - (b * size.width + d * size.height) / 2,
  ];
}

/** `outer` applied after `inner`. */
export function multiply(outer: Matrix, inner: Matrix): Matrix {
  const [a, b, c, d, e, f] = outer;
  const [g, h, i, j, k, l] = inner;
  return [
    a * g + c * h,
    b * g + d * h,
    a * i + c * j,
    b * i + d * j,
    a * k + c * l + e,
    b * k + d * l + f,
  ];
}

/** Maps a point. */
export function apply([a, b, c, d, e, f]: Matrix, [x, y]: Point): Point {
  return [a * x + c * y + e, b * x + d * y + f];
}

/** The reverse mapping. */
export function invert([a, b, c, d, e, f]: Matrix): Matrix {
  const det = a * d - b * c;
  return [
    d / det,
    -b / det,
    -c / det,
    a / det,
    (c * f - d * e) / det,
    (b * e - a * f) / det,
  ];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** The smallest rectangle around some points. */
export function boundsOf(points: readonly Point[]): EditRect {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** A rectangle kept inside the frame, at least one pixel wide and tall. */
export function clampRect(rect: EditRect, frame: EditSize): EditRect {
  const width = clamp(Math.round(rect.width), 1, Math.round(frame.width));
  const height = clamp(Math.round(rect.height), 1, Math.round(frame.height));
  return {
    x: clamp(Math.round(rect.x), 0, Math.round(frame.width) - width),
    y: clamp(Math.round(rect.y), 0, Math.round(frame.height) - height),
    width,
    height,
  };
}

/** The region of the frame that the state keeps. */
export function cropRegion(size: EditSize, state: ImageEditState): EditRect {
  const frame = frameSize(size, state.rotate);
  return clampRect(state.crop ?? { x: 0, y: 0, ...frame }, frame);
}

/** The largest rectangle of a ratio (width / height) centred on another one. */
export function ratioRect(
  frame: EditSize,
  ratio: number,
  around: EditRect = { x: 0, y: 0, ...frame },
): EditRect {
  const width = Math.min(frame.width, frame.height * ratio);
  const height = width / ratio;
  return clampRect(
    {
      x: around.x + (around.width - width) / 2,
      y: around.y + (around.height - height) / 2,
      width,
      height,
    },
    frame,
  );
}

/** `free`, `original` or `W:H` as a number; 0 means free. */
export function parseRatio(value: string, frame: EditSize): number {
  if (value === 'original') return frame.width / frame.height;
  const [width, height] = value.split(':').map(Number);
  return width! > 0 && height! > 0 ? width! / height! : 0;
}

export type CropHandle = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

/** Moves a rectangle without changing its size. */
export function moveRect(
  rect: EditRect,
  dx: number,
  dy: number,
  frame: EditSize,
): EditRect {
  return clampRect({ ...rect, x: rect.x + dx, y: rect.y + dy }, frame);
}

/** Drags one handle of a free rectangle. */
function resizeFree(
  rect: EditRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  frame: EditSize,
): EditRect {
  let { x: left, y: top } = rect;
  let right = left + rect.width;
  let bottom = top + rect.height;
  if (handle.includes('w')) left = clamp(left + dx, 0, right - 1);
  if (handle.includes('e')) right = clamp(right + dx, left + 1, frame.width);
  if (handle.includes('n')) top = clamp(top + dy, 0, bottom - 1);
  if (handle.includes('s')) bottom = clamp(bottom + dy, top + 1, frame.height);
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * Drags one handle. With a ratio the opposite corner (or side) stays put and
 * the other side follows, without leaving the frame.
 */
export function resizeRect(
  rect: EditRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  frame: EditSize,
  ratio = 0,
): EditRect {
  const free = resizeFree(rect, handle, dx, dy, frame);
  if (!ratio) return clampRect(free, frame);
  const horizontal = handle.includes('w') || handle.includes('e');
  const vertical = handle.includes('n') || handle.includes('s');
  // Anchor: 0 keeps the near edge, 1 the far edge, 0.5 the centre.
  const ax = handle.includes('w') ? 1 : horizontal ? 0 : 0.5;
  const ay = handle.includes('n') ? 1 : vertical ? 0 : 0.5;
  const px = rect.x + rect.width * ax;
  const py = rect.y + rect.height * ay;
  const room = (at: number, anchor: number, length: number) =>
    anchor === 0
      ? length - at
      : anchor === 1
        ? at
        : 2 * Math.min(at, length - at);
  const wanted = horizontal ? free.width : free.height * ratio;
  const width = clamp(
    wanted,
    1,
    Math.min(room(px, ax, frame.width), room(py, ay, frame.height) * ratio),
  );
  const height = width / ratio;
  return clampRect(
    { x: px - width * ax, y: py - height * ay, width, height },
    frame,
  );
}

/** A quarter turn clockwise (`1`) or counter-clockwise (`-1`) of what is seen. */
export function turnState(
  state: ImageEditState,
  size: EditSize,
  direction: 1 | -1,
): ImageEditState {
  const frame = frameSize(size, state.rotate);
  const c = state.crop;
  const crop =
    c &&
    (direction > 0
      ? {
          x: frame.height - c.y - c.height,
          y: c.x,
          width: c.height,
          height: c.width,
        }
      : {
          x: c.y,
          y: frame.width - c.x - c.width,
          width: c.height,
          height: c.width,
        });
  const rotate = ((state.rotate + direction * 90 + 360) %
    360) as ImageEditState['rotate'];
  const resize = state.resize && {
    width: state.resize.height,
    height: state.resize.width,
  };
  return { ...state, rotate, crop, resize };
}

/** Mirrors what is seen, left to right (`x`) or top to bottom (`y`). */
export function flipState(
  state: ImageEditState,
  size: EditSize,
  axis: 'x' | 'y',
): ImageEditState {
  const frame = frameSize(size, state.rotate);
  const c = state.crop;
  const crop =
    c &&
    (axis === 'x'
      ? { ...c, x: frame.width - c.x - c.width }
      : { ...c, y: frame.height - c.y - c.height });
  const base = axis === 'x' ? 360 : 540;
  return {
    ...state,
    crop,
    rotate: ((base - state.rotate) % 360) as ImageEditState['rotate'],
    straighten: state.straighten ? -state.straighten : 0,
    flip: !state.flip,
  };
}

/** Shrinks a size, keeping its ratio, to fit side and pixel limits. */
export function fitSize(
  size: EditSize,
  maxWidth = Infinity,
  maxHeight = Infinity,
  maxPixels = Infinity,
): EditSize {
  const scale = Math.min(
    1,
    maxWidth / size.width,
    maxHeight / size.height,
    Math.sqrt(maxPixels / (size.width * size.height)),
  );
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}
