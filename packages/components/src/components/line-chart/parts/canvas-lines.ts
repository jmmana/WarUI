/**
 * Paints the series of the drawing on the canvas, with the looks the browser
 * computed for them, so every stroke option looks as it does in SVG.
 */

/** The number in a computed length or offset. */
const getNumber = (text: string): number => Number.parseFloat(text) || 0;

/** The element a `url(#id)` paint or clip path names. */
function getReference(el: Element, text: string | null): Element | null {
  const id = /url\(["']?#([^"')]+)/.exec(text ?? '')?.[1];
  return id ? (el.closest('svg')?.querySelector(`[id="${id}"]`) ?? null) : null;
}

/** A gradient of the drawing as a canvas gradient. */
function getGradient(
  ctx: CanvasRenderingContext2D,
  gradient: Element,
): CanvasGradient {
  const at = (name: string) => getNumber(gradient.getAttribute(name) ?? '0');
  const paint = ctx.createLinearGradient(
    at('x1'),
    at('y1'),
    at('x2'),
    at('y2'),
  );
  for (const stop of gradient.children) {
    const offset = stop.getAttribute('offset') ?? '0';
    const share = getNumber(offset) / (offset.endsWith('%') ? 100 : 1);
    paint.addColorStop(
      Math.min(1, Math.max(0, share)),
      getComputedStyle(stop).stopColor,
    );
  }
  return paint;
}

/** The outline of a path, line or dot. */
function getShape(el: Element): Path2D {
  const at = (name: string) => getNumber(el.getAttribute(name) ?? '0');
  if (el.localName === 'path') return new Path2D(el.getAttribute('d') ?? '');
  const shape = new Path2D();
  if (el.localName === 'circle')
    shape.arc(at('cx'), at('cy'), at('r'), 0, 2 * Math.PI);
  else {
    shape.moveTo(at('x1'), at('y1'));
    shape.lineTo(at('x2'), at('y2'));
  }
  return shape;
}

/** The opacity of an element times that of every group around it. */
function getOpacity(el: Element): number {
  let opacity = 1;
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node.localName === 'svg') break;
    opacity *= getNumber(getComputedStyle(node).opacity || '1');
  }
  return opacity;
}

/** Sets the pen of the canvas to the computed look of an element. */
function applyPen(
  ctx: CanvasRenderingContext2D,
  el: Element,
  style: CSSStyleDeclaration,
): void {
  ctx.lineWidth = getNumber(style.strokeWidth || '1');
  ctx.lineCap = (style.strokeLinecap || 'butt') as CanvasLineCap;
  ctx.lineJoin = (style.strokeLinejoin || 'miter') as CanvasLineJoin;
  ctx.miterLimit = getNumber(style.strokeMiterlimit) || 4;
  const dash = style.strokeDasharray;
  ctx.setLineDash(
    !dash || dash === 'none' ? [] : dash.split(/[\s,]+/).map(getNumber),
  );
  ctx.lineDashOffset = getNumber(style.strokeDashoffset);
  const gradient = getReference(el, style.stroke);
  ctx.strokeStyle = gradient ? getGradient(ctx, gradient) : style.stroke;
}

/** Keeps painting inside the clip paths of an element and of its groups. */
function applyClip(ctx: CanvasRenderingContext2D, el: Element): void {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node.localName === 'svg') break;
    const clip = getReference(el, node.getAttribute('clip-path'));
    if (!clip) continue;
    const area = new Path2D();
    for (const box of clip.querySelectorAll('rect')) {
      const at = (name: string) => getNumber(box.getAttribute(name) ?? '0');
      area.rect(at('x'), at('y'), at('width'), at('height'));
    }
    ctx.clip(area);
  }
}

/** One element of a series, stroked and, for dots, filled. */
function renderElement(ctx: CanvasRenderingContext2D, el: Element): void {
  const style = getComputedStyle(el);
  const shape = getShape(el);
  ctx.save();
  applyClip(ctx, el);
  ctx.globalAlpha = getOpacity(el);
  if (el.localName === 'circle') {
    ctx.fillStyle = style.fill;
    ctx.fill(shape);
  }
  if (style.stroke && style.stroke !== 'none') {
    ctx.globalAlpha *= getNumber(style.strokeOpacity || '1');
    applyPen(ctx, el, style);
    ctx.stroke(shape);
  }
  ctx.restore();
}

/** Paints every series the drawing keeps hidden. */
export function renderCanvasLines(
  ctx: CanvasRenderingContext2D,
  root: ParentNode,
): void {
  const shapes = '.series[visibility] :is(path, line, circle)';
  for (const el of root.querySelectorAll(shapes))
    if (!el.closest('clipPath, defs')) renderElement(ctx, el);
}
