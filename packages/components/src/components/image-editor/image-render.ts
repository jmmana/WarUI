/**
 * Draws an edit state: used on screen (scaled), for export and in the worker,
 * so that all three show the same picture.
 */
import { handlePoints } from '@warlockcode/warui-core/image-editor/annotations';
import {
  apply,
  boundsOf,
  coverScale,
  frameSize,
  multiply,
  sourceMatrix,
  type Matrix,
} from '@warlockcode/warui-core/image-editor/geometry';
import { adjustPixels } from '@warlockcode/warui-core/image-editor/pixels';
import { redactPixels } from '@warlockcode/warui-core/image-editor/redact';
import type {
  EditAnnotation,
  EditRect,
  EditSize,
  ImageEditState,
} from '@warlockcode/warui-core/image-editor/state';
import { strokePath } from '../signature-pad/signature-model.js';

export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Context = CanvasRenderingContext2D;

export interface RenderRequest {
  source: CanvasImageSource;
  /** Size of the original; `source` may be a smaller copy. */
  size: EditSize;
  state: ImageEditState;
  /** Part of the frame to draw. */
  region: EditRect;
  width: number;
  height: number;
  /** Paint behind transparent pixels. */
  background?: string;
}

export const FONT = 'system-ui, sans-serif';

/** A canvas of the given size, on or off the page. */
export function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof document === 'undefined')
    return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** The drawing context; an error when the browser cannot give one. */
export function getContext2d(canvas: AnyCanvas): Context {
  // Redaction and adjustments read pixels back: keep the canvas in memory.
  const context = canvas.getContext('2d', {
    willReadFrequently: true,
  }) as Context | null;
  if (!context) throw new Error('No 2d canvas context.');
  return context;
}

/** Source pixels to output pixels, and how many of the latter per former. */
export function getOutputMatrix(request: RenderRequest): [Matrix, number] {
  const { region, width, height, size, state } = request;
  const sx = width / region.width;
  const sy = height / region.height;
  const matrix = multiply(
    [sx, 0, 0, sy, -region.x * sx, -region.y * sy],
    sourceMatrix(size, state),
  );
  const frame = frameSize(size, state.rotate);
  return [matrix, coverScale(frame, state.straighten) * Math.max(sx, sy)];
}

/** Destroys the pixels of one redaction on the canvas. */
function applyRedaction(
  context: Context,
  a: EditAnnotation,
  request: RenderRequest,
): void {
  const [matrix, scale] = getOutputMatrix(request);
  const corners = handlePoints(a).map((p) => apply(matrix, p));
  const box = boundsOf(corners);
  const pad = Math.max(1, scale);
  const left = Math.max(0, Math.floor(box.x - pad - 1));
  const top = Math.max(0, Math.floor(box.y - pad - 1));
  const right = Math.min(request.width, Math.ceil(box.x + box.width + pad + 1));
  const bottom = Math.min(
    request.height,
    Math.ceil(box.y + box.height + pad + 1),
  );
  if (right <= left || bottom <= top) return;
  const pixels = context.getImageData(left, top, right - left, bottom - top);
  redactPixels(
    pixels.data,
    pixels.width,
    pixels.height,
    corners.map(([x, y]) => [x - left, y - top]),
    {
      mode: a.mode ?? 'solid',
      color: a.color,
      block: Math.max(Math.max(box.width, box.height) / 8, 12 * scale),
      pad,
    },
  );
  context.putImageData(pixels, left, top);
}

/** The picture without annotations: geometry, redactions, then adjustments. */
export function renderBase(canvas: AnyCanvas, request: RenderRequest): void {
  const { source, size, state, width, height } = request;
  canvas.width = width;
  canvas.height = height;
  const context = getContext2d(canvas);
  const [matrix, scale] = getOutputMatrix(request);
  context.imageSmoothingQuality = 'high';
  context.setTransform(...matrix);
  context.drawImage(source, 0, 0, size.width, size.height);
  context.setTransform(1, 0, 0, 1, 0, 0);
  // Before the filters, so that blur and sharpen never spread hidden pixels.
  for (const a of state.annotations)
    if (a.type === 'redact') applyRedaction(context, a, request);
  const adjust = state.adjust;
  if (Object.values(adjust).some(Boolean)) {
    const pixels = context.getImageData(0, 0, width, height);
    const unit = (Math.max(size.width, size.height) / 1000) * scale;
    adjustPixels(pixels.data, width, height, adjust, unit);
    context.putImageData(pixels, 0, 0);
  }
  if (request.background) {
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = request.background;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  }
}

/** A line with a filled head at its end. */
function renderArrow(context: Context, a: EditAnnotation): void {
  const angle = Math.atan2(a.y2 - a.y1, a.x2 - a.x1);
  const head = Math.min(a.width * 4, Math.hypot(a.x2 - a.x1, a.y2 - a.y1));
  const at = (turn: number, far: number): [number, number] => [
    a.x2 - far * Math.cos(angle + turn),
    a.y2 - far * Math.sin(angle + turn),
  ];
  context.beginPath();
  context.moveTo(a.x1, a.y1);
  context.lineTo(...at(0, head * 0.8));
  context.stroke();
  context.beginPath();
  context.moveTo(a.x2, a.y2);
  context.lineTo(...at(0.45, head));
  context.lineTo(...at(-0.45, head));
  context.closePath();
  context.fill();
}

/** A shape in source coordinates, under the current transform. */
function renderShape(context: Context, a: EditAnnotation): void {
  const x = Math.min(a.x1, a.x2);
  const y = Math.min(a.y1, a.y2);
  const width = Math.abs(a.x2 - a.x1);
  const height = Math.abs(a.y2 - a.y1);
  if (a.type === 'arrow') return renderArrow(context, a);
  if (a.type === 'highlight') {
    context.globalAlpha = 0.45;
    context.globalCompositeOperation = 'multiply';
    return context.fillRect(x, y, width, height);
  }
  if (a.type === 'freehand') {
    const points = (a.points ?? []).map(
      ([px, py]) => [px, py, 0.5, 0] as [number, number, number, number],
    );
    return context.stroke(new Path2D(strokePath(points, 1)));
  }
  context.beginPath();
  if (a.type === 'rect') context.rect(x, y, width, height);
  else if (a.type === 'ellipse')
    context.ellipse(
      x + width / 2,
      y + height / 2,
      width / 2,
      height / 2,
      0,
      0,
      Math.PI * 2,
    );
  else {
    context.moveTo(a.x1, a.y1);
    context.lineTo(a.x2, a.y2);
  }
  context.stroke();
}

/** Text stays upright, centred on its anchor. It is drawn, never parsed. */
function renderText(context: Context, a: EditAnnotation, matrix: Matrix): void {
  const [x, y] = apply(matrix, [a.x1, a.y1]);
  const size = (a.fontSize ?? 32) * Math.hypot(matrix[0], matrix[1]);
  const lines = (a.text ?? '').split('\n');
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.font = `600 ${size}px ${FONT}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.direction = /^[^A-Za-z]*[\u0590-\u08ff]/.test(a.text ?? '')
    ? 'rtl'
    : 'ltr';
  lines.forEach((line, i) =>
    context.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.2),
  );
}

/** Draws the annotations, in order, over the base picture. */
export function renderAnnotations(
  canvas: AnyCanvas,
  request: RenderRequest,
): void {
  const context = getContext2d(canvas);
  const [matrix] = getOutputMatrix(request);
  for (const a of request.state.annotations) {
    context.save();
    if (a.type === 'redact') applyRedaction(context, a, request);
    else {
      context.strokeStyle = context.fillStyle = a.color;
      context.lineWidth = a.width;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      if (a.type === 'text') renderText(context, a, matrix);
      else {
        context.setTransform(...matrix);
        renderShape(context, a);
      }
    }
    context.restore();
  }
}

/** The whole picture of a state. */
export function renderImage(canvas: AnyCanvas, request: RenderRequest): void {
  renderBase(canvas, request);
  renderAnnotations(canvas, request);
}
