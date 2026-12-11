import {
  computeGeometry,
  containerHeight,
  itemPixelRect,
  type GridGeometry,
  type LayoutItem,
  type PanelRecord,
} from '@warlockcode/warui-core';
import type { Control, Example } from './examples.js';

const SVG = 'http://www.w3.org/2000/svg';

export type DemoValues = Readonly<Record<string, string | boolean | number>>;

export interface DashboardExampleSpec {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  status?: Example['status'];
  controls: readonly Control[];
  api: NonNullable<Example['api']>;
  /** Source shown for every framework (the engine is framework-free). */
  code: string;
  render(target: HTMLElement, values: DemoValues, doc: Document): void | Promise<void>;
}

export function dashboardExample(spec: DashboardExampleSpec): Example {
  return {
    featureId: spec.featureId,
    title: spec.title,
    description: spec.description,
    expectedBehavior: spec.expectedBehavior,
    status: spec.status ?? 'experimental',
    controls: spec.controls,
    api: spec.api,
    sources: {
      html: spec.code,
      react: spec.code,
      angular: spec.code,
      vue: spec.code,
      blazor: '// JavaScript interop module\n' + spec.code,
    },
    render: (target, values) => spec.render(target, values, target.ownerDocument),
  };
}

export const num = (
  name: string,
  label: string,
  value: number,
  min: number,
  max: number,
): Control => ({ name, label, type: 'number', default: value, min, max });

export const sel = (
  name: string,
  label: string,
  options: readonly string[],
  value = options[0] ?? '',
): Control => ({
  name,
  label,
  type: 'select',
  default: value,
  options: options.map((o) => ({ value: o, label: o })),
});

export const toggle = (name: string, label: string, value = false): Control => ({
  name,
  label,
  type: 'checkbox',
  default: value,
});

export function svgEl(
  doc: Document,
  name: string,
  attrs: Record<string, string | number>,
  text?: string,
): SVGElement {
  const el = doc.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Items drawn from a geometry. No inline styles: SVG presentation attributes only. */
export function geometryMap(
  doc: Document,
  geometry: GridGeometry,
  items: readonly LayoutItem[],
  label: string,
  options: { overlay?: boolean; rowLines?: boolean; opacity?: number } = {},
): HTMLElement {
  const figure = doc.createElement('figure');
  const caption = doc.createElement('figcaption');
  caption.textContent = label;
  const width = Math.max(1, Math.round(geometry.contentWidth));
  const height = Math.max(
    Math.round(containerHeight(geometry, items)),
    geometry.padding.top + geometry.padding.bottom + 1,
  );
  const svg = svgEl(doc, 'svg', {
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    role: 'img',
    'aria-label': `${label}: ${items
      .map((i) => `${i.id} at column ${i.x + 1}, row ${i.y + 1}, ${i.w} by ${i.h}`)
      .join('; ')}`,
  });
  if (options.overlay) {
    const guide = svgEl(doc, 'g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    geometry.columnWidths.forEach((w, i) =>
      guide.append(
        svgEl(doc, 'rect', {
          x: geometry.columnOffsets[i] as number,
          y: 0,
          width: w,
          height,
          fill: 'currentColor',
          'fill-opacity': 0.06,
        }),
      ),
    );
    if (options.rowLines) {
      const stride = geometry.rowHeight + geometry.gapY;
      for (let y = geometry.padding.top; y <= height; y += Math.max(1, stride))
        guide.append(
          svgEl(doc, 'line', {
            x1: 0,
            x2: width,
            y1: y,
            y2: y,
            stroke: 'currentColor',
            'stroke-opacity': 0.2,
          }),
        );
    }
    svg.append(guide);
  }
  for (const item of [...items].sort((a, b) => (a.z ?? 0) - (b.z ?? 0))) {
    const r = itemPixelRect(geometry, item);
    svg.append(
      svgEl(doc, 'rect', {
        x: r.left,
        y: r.top,
        width: r.width,
        height: r.height,
        fill: 'currentColor',
        'fill-opacity': options.opacity ?? 0.15,
        stroke: 'currentColor',
        'stroke-dasharray': item.static ? '4 3' : '0',
      }),
      svgEl(
        doc,
        'text',
        {
          x: r.left + 6,
          y: r.top + 16,
          fill: 'currentColor',
          'font-size': 12,
        },
        String(item.label ?? item.id),
      ),
    );
  }
  figure.append(caption, svg);
  return figure;
}

export function lines(doc: Document, label: string, rows: readonly string[]): HTMLElement {
  const list = doc.createElement('ul');
  list.setAttribute('aria-label', label);
  for (const row of rows) {
    const li = doc.createElement('li');
    li.textContent = row;
    list.append(li);
  }
  return list;
}

export function statusLine(doc: Document, text: string): HTMLElement {
  const p = doc.createElement('p');
  p.setAttribute('role', 'status');
  p.textContent = text;
  return p;
}

export const rectText = (i: { x: number; y: number; w: number; h: number }): string =>
  `(x ${i.x}, y ${i.y}, ${i.w}x${i.h})`;

/** Sample layout used by many demos. */
export const sampleItems: readonly LayoutItem[] = [
  { id: 'A', x: 0, y: 0, w: 6, h: 2 },
  { id: 'B', x: 6, y: 0, w: 2, h: 1 },
  { id: 'C', x: 8, y: 0, w: 4, h: 3 },
  { id: 'D', x: 0, y: 2, w: 4, h: 2 },
  { id: 'E', x: 4, y: 2, w: 4, h: 1 },
];

/** 12-column geometry sized for the small maps. */
export const miniGeometry = (): GridGeometry =>
  computeGeometry({ width: 600, columns: 12, gap: 6, rowHeight: 28 });

export const dense: readonly LayoutItem[] = [
  { id: 'A', x: 0, y: 0, w: 4, h: 2 },
  { id: 'B', x: 4, y: 0, w: 4, h: 1 },
  { id: 'C', x: 8, y: 0, w: 4, h: 2 },
  { id: 'D', x: 0, y: 2, w: 6, h: 1 },
  { id: 'E', x: 6, y: 2, w: 3, h: 2 },
  { id: 'F', x: 9, y: 2, w: 3, h: 1 },
];

export function pre(doc: Document, label: string, text: string): HTMLElement {
  const el = doc.createElement('pre');
  el.setAttribute('aria-label', label);
  el.textContent = text;
  return el;
}

export const docPanels: PanelRecord[] = [
  { id: 'revenue', x: 0, y: 0, w: 6, h: 2 },
  { id: 'orders', x: 6, y: 0, w: 3, h: 1 },
  { id: 'traffic', x: 9, y: 0, w: 3, h: 2 },
  { id: 'alerts', x: 6, y: 1, w: 3, h: 1 },
  { id: 'log', x: 0, y: 2, w: 12, h: 2 },
];

export const docItems: readonly PanelRecord[] = docPanels;

/** Layout moved around from docPanels, used as "current" in many demos. */
export const editedPanels: PanelRecord[] = [
  { id: 'revenue', x: 0, y: 0, w: 8, h: 2 },
  { id: 'orders', x: 8, y: 0, w: 4, h: 1 },
  { id: 'traffic', x: 9, y: 1, w: 3, h: 2 },
  { id: 'log', x: 0, y: 2, w: 9, h: 2 },
  { id: 'notes', x: 0, y: 4, w: 4, h: 2 },
];
