import type { DiagramNode, DiagramRect, DiagramPoint } from './model.js';
import { diagramShapes, type DiagramShapeRegistry } from './shapes.js';

/** Padding of a shape's text region, in model units. */
export type DiagramContentPadding = number | { top?: number; right?: number; bottom?: number; left?: number };

/** Inner content region of a node after the shape's own region and the padding are applied. */
export function diagramContentRegion(
  node: Pick<DiagramNode, 'width' | 'height'> & { shape?: string | null },
  padding: DiagramContentPadding = 0,
  shapes: DiagramShapeRegistry = diagramShapes,
): DiagramRect {
  const info = node.shape ? shapes.get(node.shape) : undefined;
  const params: Record<string, number> = {};
  for (const [k, p] of Object.entries(info?.params ?? {})) params[k] = p.default;
  let base: DiagramRect = { x: 0, y: 0, width: node.width, height: node.height };
  if (info?.textRegion) {
    base = info.textRegion({
      width: node.width,
      height: node.height,
      params,
      cornerRadius: [0, 0, 0, 0],
      node: node as DiagramNode,
    });
  }
  const p = typeof padding === 'number' ? { top: padding, right: padding, bottom: padding, left: padding } : padding;
  const l = p.left ?? 0;
  const t = p.top ?? 0;
  return {
    x: base.x + l,
    y: base.y + t,
    width: Math.max(0, base.width - l - (p.right ?? 0)),
    height: Math.max(0, base.height - t - (p.bottom ?? 0)),
  };
}

/** Registry of locally bundled SVG icons. Nothing is fetched. */
export class DiagramIconRegistry {
  private readonly icons = new Map<string, string>();
  register(name: string, svg: string): void {
    if (/<script|\son\w+\s*=|javascript:/i.test(svg)) throw new Error(`Icon "${name}" contains unsafe markup`);
    this.icons.set(name, svg);
  }
  has(name: string): boolean {
    return this.icons.has(name);
  }
  get(name: string): string | undefined {
    return this.icons.get(name);
  }
  names(): string[] {
    return [...this.icons.keys()].sort();
  }
}
export const diagramIcons = new DiagramIconRegistry();

export interface DiagramIconLayout {
  name: string;
  svg: string | null;
  rect: DiagramRect;
}
/** Places an icon of `size` in the node: centred, or aligned to a side. */
export function diagramIconLayout(
  node: Pick<DiagramNode, 'width' | 'height'>,
  icon: { name: string; size?: number; position?: 'center' | 'left' | 'top' },
  registry: DiagramIconRegistry = diagramIcons,
): DiagramIconLayout {
  const size = icon.size ?? Math.min(node.width, node.height) * 0.5;
  const pos = icon.position ?? 'center';
  const x = pos === 'left' ? 8 : (node.width - size) / 2;
  const y = pos === 'top' ? 8 : (node.height - size) / 2;
  return { name: icon.name, svg: registry.get(icon.name) ?? null, rect: { x, y, width: size, height: size } };
}

export type DiagramImageFit = 'contain' | 'cover' | 'fill' | 'none';
/** Rect the image occupies inside its box for a fit mode, given its natural size. */
export function diagramImageFitRect(
  box: { width: number; height: number },
  natural: { width: number; height: number },
  fit: DiagramImageFit = 'contain',
): DiagramRect {
  if (fit === 'fill' || natural.width <= 0 || natural.height <= 0) return { x: 0, y: 0, width: box.width, height: box.height };
  if (fit === 'none') return { x: (box.width - natural.width) / 2, y: (box.height - natural.height) / 2, ...natural };
  const s = (fit === 'contain' ? Math.min : Math.max)(box.width / natural.width, box.height / natural.height);
  const width = natural.width * s;
  const height = natural.height * s;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

export type DiagramImageStatus = 'loading' | 'loaded' | 'error';
/** What to draw for an image state: the image, or the fallback text (initials) on error. */
export function diagramImageView(
  status: DiagramImageStatus,
  image: { alt?: string; fallback?: string },
): { kind: 'image' | 'placeholder' | 'fallback'; text: string; role: 'img'; label: string } {
  const label = image.alt ?? '';
  if (status === 'error') return { kind: 'fallback', text: image.fallback ?? '', role: 'img', label };
  return { kind: status === 'loaded' ? 'image' : 'placeholder', text: '', role: 'img', label };
}

const SAFE_TAGS = new Set(['div', 'span', 'p', 'b', 'i', 'strong', 'em', 'small', 'br', 'ul', 'ol', 'li', 'img', 'a', 'h1', 'h2', 'h3', 'h4']);
const SAFE_ATTRS = new Set(['class', 'title', 'alt', 'src', 'href', 'role', 'aria-label']);
/** Strips tags and attributes outside a small allow-list, and unsafe URL schemes. Styles are dropped (CSP). */
export function diagramSanitizeHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?([a-zA-Z][\w-]*)((?:\s+[^\s>=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/g, (m, tag: string, attrs: string) => {
      const name = tag.toLowerCase();
      if (!SAFE_TAGS.has(name)) return '';
      if (m.startsWith('</')) return `</${name}>`;
      const kept: string[] = [];
      for (const a of attrs.matchAll(/([^\s>=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        const key = a[1]!.toLowerCase();
        const value = a[2] ?? a[3] ?? a[4] ?? '';
        if (!SAFE_ATTRS.has(key)) continue;
        if ((key === 'src' || key === 'href') && !/^(https?:|\/|#|data:image\/)/i.test(value.trim())) continue;
        kept.push(`${key}="${value.replace(/"/g, '&quot;')}"`);
      }
      return `<${name}${kept.length ? ' ' + kept.join(' ') : ''}>`;
    });
}
/** Fills `{{path}}` placeholders from node data (escaped), then sanitizes. */
export function diagramRenderTemplate(template: string, data: Record<string, unknown>): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const filled = template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path: string) => {
    let v: unknown = data;
    for (const k of path.split('.')) v = (v as Record<string, unknown> | undefined)?.[k];
    return typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? esc(String(v)) : "";
  });
  return diagramSanitizeHtml(filled);
}

/** Resizes `rect` to `ratio` (width / height). `anchor` picks which dimension is kept. */
export function diagramLockAspectRatio<T extends { width: number; height: number }>(
  size: T,
  ratio: number,
  keep: 'width' | 'height' = 'width',
): T {
  if (!(ratio > 0)) return size;
  return keep === 'width' ? { ...size, height: size.width / ratio } : { ...size, width: size.height * ratio };
}

/** Size that fits `content` plus padding, kept inside the node's min and max. */
export function diagramAutoSize(
  node: Pick<DiagramNode, 'minWidth' | 'minHeight' | 'maxWidth' | 'maxHeight'>,
  content: { width: number; height: number },
  padding = 0,
): { width: number; height: number } {
  const clamp = (v: number, lo = 0, hi = Infinity) => Math.min(hi, Math.max(lo, v));
  return {
    width: clamp(content.width + padding * 2, node.minWidth, node.maxWidth),
    height: clamp(content.height + padding * 2, node.minHeight, node.maxHeight),
  };
}

export interface DiagramNodeTransformOptions {
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
}
/** Maps a node-local point to model space applying flip then rotation about the centre. */
export function diagramNodePointToModel(
  node: Pick<DiagramNode, 'x' | 'y' | 'width' | 'height'>,
  local: DiagramPoint,
  t: DiagramNodeTransformOptions,
): DiagramPoint {
  const cx = node.width / 2;
  const cy = node.height / 2;
  let dx = local.x - cx;
  let dy = local.y - cy;
  if (t.flipX) dx = -dx;
  if (t.flipY) dy = -dy;
  const a = ((t.rotation ?? 0) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return { x: node.x + cx + dx * cos - dy * sin, y: node.y + cy + dx * sin + dy * cos };
}
/** Inverse of `diagramNodePointToModel`: used for hit testing a transformed node. */
export function diagramModelPointToNode(
  node: Pick<DiagramNode, 'x' | 'y' | 'width' | 'height'>,
  point: DiagramPoint,
  t: DiagramNodeTransformOptions,
): DiagramPoint {
  const cx = node.width / 2;
  const cy = node.height / 2;
  const a = (-(t.rotation ?? 0) * Math.PI) / 180;
  const px = point.x - node.x - cx;
  const py = point.y - node.y - cy;
  let dx = px * Math.cos(a) - py * Math.sin(a);
  let dy = px * Math.sin(a) + py * Math.cos(a);
  if (t.flipX) dx = -dx;
  if (t.flipY) dy = -dy;
  return { x: cx + dx, y: cy + dy };
}
export function diagramHitTestNode(
  node: Pick<DiagramNode, 'x' | 'y' | 'width' | 'height'>,
  point: DiagramPoint,
  t: DiagramNodeTransformOptions,
): boolean {
  const p = diagramModelPointToNode(node, point, t);
  return p.x >= 0 && p.y >= 0 && p.x <= node.width && p.y <= node.height;
}
/** Label rotation in degrees: upright labels cancel the node rotation. */
export function diagramLabelRotation(rotation: number | undefined, upright: boolean): number {
  return upright ? 0 : (rotation ?? 0);
}

/** Swaps a node's shape keeping size, label, data and user style; new defaults only fill gaps. */
export function diagramChangeShape<T extends DiagramNode>(node: T, shape: string, shapes: DiagramShapeRegistry = diagramShapes): T {
  const defaults = shapes.get(shape)?.defaultStyle ?? {};
  const params: Record<string, number> = {};
  for (const [k, p] of Object.entries(shapes.get(shape)?.params ?? {})) params[k] = node.shapeParams?.[k] ?? p.default;
  return { ...node, shape, shapeParams: params, style: { ...defaults, ...(node.style ?? {}) } };
}

export interface DiagramShapeCatalogEntry {
  name: string;
  category: string;
  description: string;
  params: string[];
}
/** Searchable list of registered shapes (name, keywords, category, description). */
export function diagramShapeCatalog(query = '', shapes: DiagramShapeRegistry = diagramShapes): DiagramShapeCatalogEntry[] {
  const q = query.trim().toLowerCase();
  const out: DiagramShapeCatalogEntry[] = [];
  for (const name of shapes.list()) {
    const info = shapes.get(name);
    if (!info) continue;
    const entry = {
      name,
      category: info.meta?.category ?? 'other',
      description: info.meta?.description ?? '',
      params: Object.keys(info.params ?? {}),
    };
    const hay = [name, entry.category, entry.description, ...(info.meta?.keywords ?? [])].join(' ').toLowerCase();
    if (!q || hay.includes(q)) out.push(entry);
  }
  return out.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
}

export interface DiagramNodeContentJson {
  shape?: string | null;
  shapeParams?: Record<string, number>;
  style?: DiagramNode['style'];
  classes?: string[];
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
  icon?: { name: string; size?: number };
  image?: { src: string; fit?: DiagramImageFit; alt?: string };
}
/** Lossless JSON round trip for node visual fields (undefined keys are dropped). */
export function diagramSerializeNodeContent(node: DiagramNodeContentJson): string {
  return JSON.stringify(node);
}
export function diagramParseNodeContent(json: string): DiagramNodeContentJson {
  return JSON.parse(json) as DiagramNodeContentJson;
}
