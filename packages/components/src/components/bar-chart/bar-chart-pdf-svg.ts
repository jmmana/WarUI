/** SVG to PDF content-stream conversion of the `war-bar-chart` PDF writer. */
import { parseColor } from './bar-chart-pdf-color.js';
import type { Rgb } from './bar-chart-pdf-color.js';
import { getTransformOps, pathOps } from './bar-chart-pdf-path.js';
import {
  escapePdfText,
  formatNumber,
  textWidth,
  winAnsi,
} from './bar-chart-pdf-text.js';

type Paint = {
  fill?: ReturnType<typeof parseColor>;
  stroke?: ReturnType<typeof parseColor>;
  width: number;
  opacity: number;
};

const SKIPPED_TAGS = ['defs', 'title', 'desc', 'style', 'clippath', 'pattern'];

/** Reads the inline style declarations of a node. */
const readStyle = (node: Element): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const part of (node.getAttribute('style') ?? '').split(';')) {
    const at = part.indexOf(':');
    if (at > 0) out[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return out;
};

/** Reads a presentation value from the style or the attribute of a node. */
const readValue = (node: Element, name: string): string | undefined =>
  readStyle(node)[name] ?? node.getAttribute(name) ?? undefined;

/** Font size in points from a CSS length (`px`, `pt`, `rem`, `em`); 12 when unknown. */
export function fontSize(value: string | undefined): number {
  const found = /^([\d.]+)(px|pt|rem|em)?$/.exec(value ?? '');
  if (!found) return 12;
  const n = Number(found[1]);
  const unit = found[2];
  return (
    (unit === 'rem' || unit === 'em'
      ? n * 16
      : unit === 'pt'
        ? n * (4 / 3)
        : n) * 0.75
  );
}

/** Reads the fill, stroke and opacity of a node. */
function readPaint(node: Element, fillDefault = 'color(srgb 0 0 0)'): Paint {
  const fillRaw = readValue(node, 'fill') ?? fillDefault;
  const opacity = Number(readValue(node, 'opacity') ?? 1);
  return {
    fill: parseColor(fillRaw),
    stroke: parseColor(readValue(node, 'stroke')),
    width: Number(readValue(node, 'stroke-width') ?? 1) || 1,
    opacity: Number.isFinite(opacity) ? opacity : 1,
  };
}

/** Creates the colour operators of a paint. */
function createPaintOps(p: Paint): string {
  const ops: string[] = [];
  if (p.fill) ops.push(`${p.fill.rgb.map(formatNumber).join(' ')} rg`);
  if (p.stroke)
    ops.push(
      `${p.stroke.rgb.map(formatNumber).join(' ')} RG ${formatNumber(p.width)} w`,
    );
  return ops.join(' ');
}

/** Picks the fill, stroke or no-paint operator of a paint. */
const createFinishOp = (p: Paint) =>
  p.fill && p.stroke ? 'B' : p.fill ? 'f' : p.stroke ? 'S' : 'n';

/** Creates the operators that draw a rectangle. */
function createRectOps(node: Element): string | undefined {
  const p = readPaint(node);
  const w = Number(node.getAttribute('width'));
  const h = Number(node.getAttribute('height'));
  if (!(w > 0 && h > 0 && (p.fill || p.stroke))) return undefined;
  const n = formatNumber;
  return `${createPaintOps(p)} ${n(Number(node.getAttribute('x') ?? 0))} ${n(Number(node.getAttribute('y') ?? 0))} ${n(w)} ${n(h)} re ${createFinishOp(p)}`;
}

/** Creates the operators that draw a path. */
function createPathOps(node: Element): string | undefined {
  const p = readPaint(node);
  const d = node.getAttribute('d');
  if (!(d && (p.fill || p.stroke))) return undefined;
  return `${createPaintOps(p)} ${pathOps(d)} ${createFinishOp(p)}`;
}

/** Creates the operators that draw a line. */
function createLineOps(node: Element): string | undefined {
  const p = readPaint(node, 'none');
  if (!p.stroke) return undefined;
  const n = (name: string) => formatNumber(Number(node.getAttribute(name)));
  return `${createPaintOps(p)} ${n('x1')} ${n('y1')} m ${n('x2')} ${n('y2')} l S`;
}

/** Creates the operators that draw a text node. */
function createTextOps(node: Element): string | undefined {
  const content = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (!content) return undefined;
  const size = fontSize(readValue(node, 'font-size'));
  const color = parseColor(readValue(node, 'fill')) ?? {
    rgb: [0, 0, 0] as Rgb,
    alpha: 1,
  };
  const anchor = readValue(node, 'text-anchor') ?? 'start';
  const width = textWidth(winAnsi(content), size);
  const x =
    Number(node.getAttribute('x') ?? 0) -
    (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  const baseline = readValue(node, 'dominant-baseline');
  const y =
    Number(node.getAttribute('y') ?? 0) +
    (baseline === 'middle'
      ? size * 0.35
      : baseline === 'hanging'
        ? size * 0.8
        : 0);
  const n = formatNumber;
  return `${color.rgb.map(n).join(' ')} rg BT /F1 ${n(size)} Tf 1 0 0 -1 ${n(x)} ${n(y)} Tm (${escapePdfText(content)}) Tj ET`;
}

/** Creates the operators of one shape tag. */
function createShapeOps(node: Element): string | undefined {
  const tag = node.localName;
  if (tag === 'rect') return createRectOps(node);
  if (tag === 'path') return createPathOps(node);
  if (tag === 'line') return createLineOps(node);
  if (tag === 'text') return createTextOps(node);
  return undefined;
}

/** Appends the operators of a node and its children. */
function appendNodeOps(node: Element, out: string[]): void {
  if (SKIPPED_TAGS.includes(node.localName.toLowerCase())) return;
  const display = readValue(node, 'display');
  if (display === 'none' || readValue(node, 'visibility') === 'hidden') return;
  out.push(`q ${getTransformOps(node.getAttribute('transform'))}`);
  const shape = createShapeOps(node);
  if (shape !== undefined) out.push(shape);
  if (node.localName !== 'text')
    for (const child of node.children) appendNodeOps(child, out);
  out.push('Q');
}

/** Content-stream operators that draw an SVG document in its own coordinates (y down). */
export function svgOps(svg: Element): string {
  const out: string[] = [];
  for (const child of svg.children) appendNodeOps(child, out);
  return out.join('\n');
}
