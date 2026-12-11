/** Persistence, export planning, print tiling and import adapters (DIAG-A15). */
import {
  diagramCopy,
  diagramPaste,
  type ClipEdge,
  type ClipNode,
  type DiagramClipEnvelope,
} from './clipboard.js';

/** F03 save, load, save again and compare. */
export function diagramRoundTrip<T>(
  doc: T,
  load: (d: T) => T,
): { identical: boolean; first: string; second: string } {
  const first = JSON.stringify(doc);
  const second = JSON.stringify(load(JSON.parse(first) as T));
  return { identical: first === second, first, second };
}
/** F04 chain of migrations from the document's formatVersion to the target. */
export function diagramMigrate(
  doc: { formatVersion: number; [k: string]: unknown },
  migrations: Record<
    number,
    (d: Record<string, unknown>) => Record<string, unknown>
  >,
  target: number,
) {
  let d: Record<string, unknown> = { ...doc };
  const applied: number[] = [];
  for (let v = doc.formatVersion; v < target; v++) {
    const m = migrations[v];
    if (!m)
      return {
        ok: false as const,
        error: `no migration from ${v}`,
        doc: d,
        applied,
      };
    d = { ...m(d), formatVersion: v + 1 };
    applied.push(v);
  }
  if (doc.formatVersion > target)
    return {
      ok: false as const,
      error: 'newer-than-supported',
      doc: d,
      applied,
    };
  return { ok: true as const, doc: d, applied };
}
/** F05 serializers for Date, Map and custom types. */
export class DiagramSerializerRegistry {
  private readonly types = new Map<
    string,
    {
      test: (v: unknown) => boolean;
      write: (v: never) => unknown;
      read: (j: unknown) => unknown;
    }
  >();
  constructor() {
    this.register(
      'Date',
      (v) => v instanceof Date,
      (v: Date) => v.toISOString(),
      (j) => new Date(j as string),
    );
    this.register(
      'Map',
      (v) => v instanceof Map,
      (v: Map<unknown, unknown>) => [...v],
      (j) => new Map(j as [unknown, unknown][]),
    );
  }
  register<T>(
    name: string,
    test: (v: unknown) => boolean,
    write: (v: T) => unknown,
    read: (j: unknown) => unknown,
  ) {
    this.types.set(name, { test, write: write, read });
  }
  stringify(v: unknown): string {
    const walk = (x: unknown): unknown => {
      for (const [name, t] of this.types)
        if (t.test(x)) return { $type: name, value: walk(t.write(x as never)) };
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === 'object')
        return Object.fromEntries(
          Object.entries(x).map(([k, y]) => [k, walk(y)]),
        );
      return x;
    };
    return JSON.stringify(walk(v));
  }
  parse(s: string): unknown {
    const walk = (x: unknown): unknown => {
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === 'object') {
        const o = x as { $type?: string; value?: unknown };
        const t = o.$type ? this.types.get(o.$type) : undefined;
        if (t) return t.read(walk(o.value));
        return Object.fromEntries(
          Object.entries(x).map(([k, y]) => [k, walk(y)]),
        );
      }
      return x;
    };
    return walk(JSON.parse(s));
  }
}
/** F06 selection fragment: serialize and paste with fresh ids. */
export function diagramFragment(
  nodes: readonly ClipNode[],
  edges: readonly ClipEdge[],
  selected: readonly string[],
): string | null {
  const env = diagramCopy(nodes, edges, selected);
  return env ? JSON.stringify(env) : null;
}
export function diagramPasteFragment(
  json: string,
  existing: readonly string[],
) {
  return diagramPaste(JSON.parse(json) as DiagramClipEnvelope, existing);
}
/** F07 debounced autosave with recovery. */
export class DiagramAutosave {
  private timer: unknown = null;
  constructor(
    private readonly o: {
      storage: {
        getItem(k: string): string | null;
        setItem(k: string, v: string): void;
        removeItem(k: string): void;
      };
      key?: string;
      delay?: number;
      set?: (fn: () => void, ms: number) => unknown;
      clear?: (t: unknown) => void;
      now?: () => number;
    },
  ) {}
  private get key() {
    return this.o.key ?? 'warui-diagram-autosave';
  }
  schedule(snapshot: () => string) {
    const clear = this.o.clear ?? ((t) => clearTimeout(t as number));
    if (this.timer !== null) clear(this.timer);
    this.timer = (this.o.set ?? ((f, ms) => setTimeout(f, ms)))(() => {
      this.o.storage.setItem(
        this.key,
        JSON.stringify({ at: (this.o.now ?? Date.now)(), data: snapshot() }),
      );
      this.timer = null;
    }, this.o.delay ?? 1000);
  }
  /** A saved snapshot newer than the last explicit save is offered for recovery. */
  recover(lastSavedAt: number): { at: number; data: string } | null {
    const raw = this.o.storage.getItem(this.key);
    if (!raw) return null;
    try {
      const s = JSON.parse(raw) as { at: number; data: string };
      return s.at > lastSavedAt ? s : null;
    } catch {
      return null;
    }
  }
  discard() {
    this.o.storage.removeItem(this.key);
  }
}
/** F10 JPEG needs a background; quality is clamped. */
export function diagramJpegOptions(o: {
  quality?: number;
  background?: string;
}) {
  if (!o.background)
    return { ok: false as const, error: 'background-required' };
  return {
    ok: true as const,
    quality: Math.min(1, Math.max(0.01, o.quality ?? 0.92)),
    background: o.background,
    mime: 'image/jpeg',
  };
}
/** F09 raster size from scale or DPI (96 dpi base). */
export function diagramRasterSize(
  w: number,
  h: number,
  o: { scale?: number; dpi?: number } = {},
) {
  const s = o.dpi ? o.dpi / 96 : (o.scale ?? 1);
  return {
    width: Math.round(w * s),
    height: Math.round(h * s),
    dpi: Math.round(96 * s),
  };
}
/** F11 region to export. */
export function diagramExportRegion(
  kind: 'all' | 'viewport' | 'selection' | 'rect',
  ctx: { all: Box; viewport: Box; selection?: Box; rect?: Box },
): Box {
  return (
    (kind === 'all'
      ? ctx.all
      : kind === 'viewport'
        ? ctx.viewport
        : kind === 'selection'
          ? ctx.selection
          : ctx.rect) ?? ctx.all
  );
}
type Box = { x: number; y: number; width: number; height: number };
/** F12 PDF page placement (points). */
export const DIAGRAM_PAGE_SIZES: Record<string, [number, number]> = {
  A4: [595, 842],
  A3: [842, 1191],
  Letter: [612, 792],
};
export function diagramPdfPlacement(
  content: { width: number; height: number },
  size = 'A4',
  orientation: 'portrait' | 'landscape' = 'portrait',
  fit: 'fit' | 'fixed' = 'fit',
  margin = 24,
  scale = 1,
) {
  const [pw, ph] = DIAGRAM_PAGE_SIZES[size] ?? DIAGRAM_PAGE_SIZES.A4!;
  const page =
    orientation === 'landscape'
      ? { width: ph, height: pw }
      : { width: pw, height: ph };
  const s =
    fit === 'fit'
      ? Math.min(
          (page.width - margin * 2) / content.width,
          (page.height - margin * 2) / content.height,
        )
      : scale;
  const w = content.width * s,
    h = content.height * s;
  return {
    page,
    scale: s,
    x: (page.width - w) / 2,
    y: (page.height - h) / 2,
    overflow: w > page.width - margin * 2 || h > page.height - margin * 2,
  };
}
/** F13 glyph subset per font family. */
export function diagramFontSubset(
  items: readonly { fontFamily: string; text: string }[],
): Record<string, string> {
  const m: Record<string, Set<string>> = {};
  for (const i of items) {
    m[i.fontFamily] ??= new Set();
    for (const ch of i.text) m[i.fontFamily]!.add(ch);
  }
  return Object.fromEntries(
    Object.entries(m).map(([k, v]) => [k, [...v].sort().join('')]),
  );
}
/** F14 print stylesheet: hide editor chrome, fit the diagram to one page. */
export function diagramPrintCss(
  o: { hide?: string[]; pageSize?: string; margin?: string } = {},
): string {
  const hide = (o.hide ?? ['.toolbar', '.palette', '.minimap']).join(', ');
  return `@page { size: ${o.pageSize ?? 'A4'}; margin: ${o.margin ?? '10mm'}; }\n@media print { ${hide} { display: none !important; } war-diagram { width: 100%; height: auto; break-inside: avoid; } }`;
}
/** F15 tile a large diagram over pages. */
export function diagramPrintTiles(
  content: Box,
  page: { width: number; height: number },
  o: { overlap?: number; order?: 'rows' | 'columns'; scale?: number } = {},
) {
  const scale = o.scale ?? 1,
    ov = o.overlap ?? 0;
  const tw = page.width / scale - ov,
    th = page.height / scale - ov;
  const cols = Math.max(1, Math.ceil(content.width / tw)),
    rows = Math.max(1, Math.ceil(content.height / th));
  const tiles: { page: number; col: number; row: number; box: Box }[] = [];
  const cells: [number, number][] = [];
  if ((o.order ?? 'rows') === 'rows')
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) cells.push([c, r]);
  else
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) cells.push([c, r]);
  cells.forEach(([c, r], i) =>
    tiles.push({
      page: i + 1,
      col: c + 1,
      row: r + 1,
      box: {
        x: content.x + c * tw,
        y: content.y + r * th,
        width: page.width / scale,
        height: page.height / scale,
      },
    }),
  );
  return { cols, rows, tiles };
}
/** F16 header and footer tokens. */
export function diagramPageTemplate(
  t: string,
  v: {
    page: number;
    pages: number;
    tile?: string;
    title?: string;
    date?: string;
  },
): string {
  return t.replace(
    /\{(page|pages|tile|title|date)\}/g,
    (_m, k: keyof typeof v) => String(v[k] ?? ''),
  );
}
/** F17 preview model for a page. */
export function diagramPrintPreview(
  tiles: readonly { page: number }[],
  current: number,
  zoom = 1,
) {
  const total = tiles.length;
  const page = Math.min(total, Math.max(1, current));
  return { page, total, zoom, hasPrev: page > 1, hasNext: page < total };
}
/** F18 export lifecycle with progress, abort and cancelable before-event. */
export async function diagramRunExport<T>(
  task: (ctx: { signal: AbortSignal; progress: (p: number) => void }) => Promise<T>,
  o: {
    signal?: AbortSignal;
    beforeExport?: () => boolean | void;
    onProgress?: (p: number) => void;
    afterExport?: (r: { ok: boolean; error?: unknown }) => void;
  } = {},
): Promise<T | null> {
  if (o.beforeExport?.() === false) return null;
  const ctl = new AbortController();
  o.signal?.addEventListener('abort', () => ctl.abort());
  try {
    const r = await task({
      signal: ctl.signal,
      progress: (p) => o.onProgress?.(p),
    });
    if (ctl.signal.aborted) {
      o.afterExport?.({ ok: false, error: 'aborted' });
      return null;
    }
    o.afterExport?.({ ok: true });
    return r;
  } catch (error) {
    o.afterExport?.({ ok: false, error });
    return null;
  }
}
/** F19 process items in chunks, yielding between chunks; worker support is reported to the caller. */
export async function diagramChunked<T>(
  items: readonly T[],
  size: number,
  step: (chunk: T[]) => void,
  o: {
    yieldFn?: () => Promise<void>;
    signal?: AbortSignal;
    worker?: boolean;
  } = {},
) {
  let chunks = 0;
  for (let i = 0; i < items.length; i += size) {
    if (o.signal?.aborted) break;
    step(items.slice(i, i + size));
    chunks++;
    await (o.yieldFn ?? (() => Promise.resolve()))();
  }
  return { chunks, mode: o.worker ? 'worker' : 'main-thread' };
}
/** F20 accessible SVG metadata. */
export function diagramSvgAccessibility(
  title: string,
  desc: string,
  items: readonly { id: string; label: string }[],
) {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  return {
    root: `role="img" aria-labelledby="title desc"`,
    head: `<title id="title">${esc(title)}</title><desc id="desc">${esc(desc)}</desc>`,
    labels: items.map(
      (i) => `<g id="${esc(i.id)}" aria-label="${esc(i.label)}"/>`,
    ),
  };
}
/** F21, F25 format adapters, detection by extension, MIME or content. */
export interface DiagramFormatAdapter {
  id: string;
  mimes: string[];
  extensions: string[];
  sniff?: (text: string) => boolean;
  canImport?: boolean;
  canExport?: boolean;
}
export class DiagramFormatRegistry {
  private readonly list: DiagramFormatAdapter[] = [];
  register(a: DiagramFormatAdapter) {
    this.list.splice(
      0,
      this.list.length,
      ...this.list.filter((x) => x.id !== a.id),
      a,
    );
  }
  get ids() {
    return this.list.map((a) => a.id);
  }
  detect(file: { name?: string; type?: string; text?: string }): string | null {
    const ext = file.name?.split('.').pop()?.toLowerCase();
    return (
      (
        this.list.find((a) => ext && a.extensions.includes(ext)) ??
        this.list.find((a) => file.type && a.mimes.includes(file.type)) ??
        this.list.find((a) => file.text && a.sniff?.(file.text))
      )?.id ?? null
    );
  }
}
/** F26 import diagnostics. */
export interface DiagramImportIssue {
  level: 'error' | 'warning' | 'repair';
  message: string;
  at?: string;
}
export class DiagramImportReport {
  readonly issues: DiagramImportIssue[] = [];
  add(level: DiagramImportIssue['level'], message: string, at?: string) {
    this.issues.push({ level, message, at });
    return this;
  }
  get ok() {
    return !this.issues.some((i) => i.level === 'error');
  }
  get summary() {
    return {
      errors: this.issues.filter((i) => i.level === 'error').length,
      warnings: this.issues.filter((i) => i.level === 'warning').length,
      repairs: this.issues.filter((i) => i.level === 'repair').length,
    };
  }
  filter(level: DiagramImportIssue['level']) {
    return this.issues.filter((i) => i.level === level);
  }
}

/** Minimal XML reader for the BPMN and GraphML adapters. */
export interface XmlNode {
  name: string;
  attrs: Record<string, string>;
  children: XmlNode[];
  text: string;
}
export function diagramParseXml(xml: string): XmlNode | null {
  const root: XmlNode = { name: '#root', attrs: {}, children: [], text: '' };
  const stack = [root];
  const re =
    /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(\/)?([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/)?>|([^<]+)/g;
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    if (m[2] === undefined) {
      if (m[5] && stack.length) stack[stack.length - 1]!.text += m[5].trim();
      continue;
    }
    const name = m[2].includes(':') ? m[2].split(':')[1]! : m[2];
    if (m[1]) {
      if (stack.length < 2) return null;
      stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
      attrs[a[1]!.split(':').pop()!] = a[2] ?? a[3] ?? '';
    const node: XmlNode = { name, attrs, children: [], text: '' };
    stack[stack.length - 1]!.children.push(node);
    if (!m[4]) stack.push(node);
  }
  return stack.length === 1 ? (root.children[0] ?? null) : null;
}
const walkXml = (n: XmlNode, f: (n: XmlNode) => void) => {
  f(n);
  n.children.forEach((c) => walkXml(c, f));
};
const xmlEsc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
/** F22 BPMN 2.0 import: flow nodes, sequence flows and DI bounds, with a report. */
export function diagramImportBpmn(xml: string) {
  const report = new DiagramImportReport();
  const root = diagramParseXml(xml);
  if (!root || root.name !== 'definitions')
    return {
      nodes: [],
      edges: [],
      report: report.add('error', 'not a BPMN definitions document'),
    };
  const kinds = new Set([
    'task',
    'userTask',
    'serviceTask',
    'startEvent',
    'endEvent',
    'exclusiveGateway',
    'parallelGateway',
    'subProcess',
  ]);
  const semantic: XmlNode[] = [],
    flows: XmlNode[] = [],
    bounds = new Map<
      string,
      { x: number; y: number; width: number; height: number }
    >();
  walkXml(root, (n) => {
    if (kinds.has(n.name)) semantic.push(n);
    else if (n.name === 'sequenceFlow') flows.push(n);
    else if (n.name === 'BPMNShape') {
      const b = n.children.find((c) => c.name === 'Bounds');
      if (b)
        bounds.set(n.attrs.bpmnElement ?? '', {
          x: +b.attrs.x!,
          y: +b.attrs.y!,
          width: +b.attrs.width!,
          height: +b.attrs.height!,
        });
    }
  });
  const nodes = semantic.map((n) => {
    const b = bounds.get(n.attrs.id ?? '');
    if (!b)
      report.add('warning', `no diagram bounds for ${n.attrs.id}`, n.attrs.id);
    return {
      id: n.attrs.id ?? '',
      type: n.name,
      text: n.attrs.name ?? '',
      ...(b ?? { x: 0, y: 0, width: 100, height: 80 }),
    };
  });
  const ids = new Set(nodes.map((n) => n.id));
  const edges = flows
    .filter((f) => {
      const ok =
        ids.has(f.attrs.sourceRef ?? '') && ids.has(f.attrs.targetRef ?? '');
      if (!ok)
        report.add(
          'repair',
          `dropped flow ${f.attrs.id} with a missing end`,
          f.attrs.id,
        );
      return ok;
    })
    .map((f) => ({
      id: f.attrs.id ?? '',
      from: f.attrs.sourceRef!,
      to: f.attrs.targetRef!,
    }));
  return { nodes, edges, report };
}
/** F23 BPMN export with DI. */
export function diagramExportBpmn(
  nodes: readonly {
    id: string;
    type: string;
    text?: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[],
  edges: readonly { id: string; from: string; to: string }[],
): string {
  const sem = nodes
    .map(
      (n) =>
        `    <${n.type} id="${xmlEsc(n.id)}" name="${xmlEsc(n.text ?? '')}"/>`,
    )
    .join('\n');
  const fl = edges
    .map(
      (e) =>
        `    <sequenceFlow id="${xmlEsc(e.id)}" sourceRef="${xmlEsc(e.from)}" targetRef="${xmlEsc(e.to)}"/>`,
    )
    .join('\n');
  const di = nodes
    .map(
      (n) =>
        `      <bpmndi:BPMNShape bpmnElement="${xmlEsc(n.id)}"><dc:Bounds x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}"/></bpmndi:BPMNShape>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC">\n  <process id="p1">\n${sem}\n${fl}\n  </process>\n  <bpmndi:BPMNDiagram id="d1"><bpmndi:BPMNPlane id="pl1" bpmnElement="p1">\n${di}\n  </bpmndi:BPMNPlane></bpmndi:BPMNDiagram>\n</definitions>`;
}
/** F24 GraphML import with nested graphs mapped to groups and data keys to node fields. */
export function diagramImportGraphml(xml: string) {
  const report = new DiagramImportReport();
  const root = diagramParseXml(xml);
  if (!root || root.name !== 'graphml')
    return {
      nodes: [],
      edges: [],
      report: report.add('error', 'not a GraphML document'),
    };
  const keys = new Map<string, string>();
  const nodes: {
    id: string;
    parentId: string | null;
    data: Record<string, string>;
  }[] = [];
  const edges: { id: string; from: string; to: string }[] = [];
  walkXml(root, (n) => {
    if (n.name === 'key')
      keys.set(n.attrs.id ?? '', n.attrs['attr.name'] ?? n.attrs.id ?? '');
  });
  const visit = (g: XmlNode, parent: string | null) => {
    for (const c of g.children) {
      if (c.name === 'node') {
        const data: Record<string, string> = {};
        c.children
          .filter((d) => d.name === 'data')
          .forEach((d) => {
            data[keys.get(d.attrs.key ?? '') ?? d.attrs.key ?? ''] = d.text;
          });
        nodes.push({ id: c.attrs.id ?? '', parentId: parent, data });
        c.children
          .filter((d) => d.name === 'graph')
          .forEach((sub) => visit(sub, c.attrs.id ?? ''));
      } else if (c.name === 'edge')
        edges.push({
          id: c.attrs.id ?? `${c.attrs.source}->${c.attrs.target}`,
          from: c.attrs.source ?? '',
          to: c.attrs.target ?? '',
        });
      else if (c.name === 'hyperedge')
        report.add(
          'warning',
          'hyperedges are not supported and were skipped',
          c.attrs.id,
        );
    }
  };
  const g = root.children.find((c) => c.name === 'graph');
  if (g) visit(g, null);
  else report.add('error', 'no graph element');
  return { nodes, edges, report };
}
