/** Copy, cut, paste, duplicate and clipboard interop (DIAG-A13). */
export interface ClipNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  parentId?: string | null;
  text?: string;
  type?: string;
  style?: Record<string, unknown>;
  copyable?: boolean;
  deletable?: boolean;
  [k: string]: unknown;
}
export interface ClipEdge {
  id: string;
  from: string;
  to: string;
  [k: string]: unknown;
}
export interface DiagramClipEnvelope {
  format: 'warui-diagram';
  version: number;
  nodes: ClipNode[];
  edges: ClipEdge[];
}
export const DIAGRAM_CLIP_VERSION = 1;

export interface DiagramCopyOptions {
  /** F07 edges to elements outside the selection: drop or keep (they stay attached to the original). */
  danglingEdges?: 'drop' | 'keep';
  /** F09 copying a child alone: keep the parent link or detach. */
  childAlone?: 'detach' | 'keep-parent';
  /** F13 veto or rewrite the payload. */
  onBeforeCopy?: (e: DiagramClipEnvelope) => DiagramClipEnvelope | false;
  /** F14 */
  readOnly?: boolean;
}
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** F01, F07, F09, F13, F14 */
export function diagramCopy(
  nodes: readonly ClipNode[],
  edges: readonly ClipEdge[],
  selected: readonly string[],
  o: DiagramCopyOptions = {},
): DiagramClipEnvelope | null {
  const want = new Set(selected);
  // F09 containers bring their children along.
  for (let grew = true; grew;) {
    grew = false;
    for (const n of nodes)
      if (n.parentId && want.has(n.parentId) && !want.has(n.id)) {
        want.add(n.id);
        grew = true;
      }
  }
  const picked = nodes.filter((n) => want.has(n.id) && n.copyable !== false);
  const ids = new Set(picked.map((n) => n.id));
  let out = picked.map((n) => clone(n));
  if (o.childAlone !== 'keep-parent')
    out = out.map((n) =>
      n.parentId && !ids.has(n.parentId) ? { ...n, parentId: null } : n,
    );
  const es = edges
    .filter(
      (e) =>
        (ids.has(e.from) && ids.has(e.to)) ||
        (o.danglingEdges === 'keep' && (ids.has(e.from) || ids.has(e.to))),
    )
    .map((e) => clone(e));
  if (!out.length) return null;
  const env: DiagramClipEnvelope = {
    format: 'warui-diagram',
    version: DIAGRAM_CLIP_VERSION,
    nodes: out,
    edges: es,
  };
  const r = o.onBeforeCopy ? o.onBeforeCopy(env) : env;
  return r === false ? null : r;
}
export interface DiagramPasteOptions {
  offset?: number;
  /** F05 how many times the same buffer was pasted. */
  cascade?: number;
  /** F06 anchor the group's top-left to a pointer location. */
  pointer?: { x: number; y: number };
  grid?: number;
  idFactory?: (old: string, i: number) => string;
  select?: 'new' | 'keep' | 'none';
  previousSelection?: readonly string[];
  /** F22 containers that accept children. */
  containers?: readonly {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    accepts?: boolean;
  }[];
  /** F23 existing elements to avoid. */
  avoid?: readonly { x: number; y: number; width: number; height: number }[];
  avoidStep?: number;
  /** F14 */
  readOnly?: boolean;
  onBeforePaste?: (e: DiagramClipEnvelope) => DiagramClipEnvelope | false;
}
export interface DiagramPasteResult {
  nodes: ClipNode[];
  edges: ClipEdge[];
  idMap: Record<string, string>;
  selection: string[];
}

const overlaps = (
  a: { x: number; y: number; width: number; height: number },
  b: typeof a,
) =>
  a.x < b.x + b.width &&
  a.x + a.width > b.x &&
  a.y < b.y + b.height &&
  a.y + a.height > b.y;

/** F02, F05, F06, F08, F10, F11, F13, F22, F23 */
export function diagramPaste(
  env: DiagramClipEnvelope,
  existing: readonly string[],
  o: DiagramPasteOptions = {},
): DiagramPasteResult | null {
  if (o.readOnly) return null;
  const src = o.onBeforePaste ? o.onBeforePaste(env) : env;
  if (src === false || !src.nodes.length) return null;
  const taken = new Set(existing);
  const idMap: Record<string, string> = {};
  const make = o.idFactory ?? ((old: string, i: number) => `${old}-copy${i}`);
  src.nodes.forEach((n, i) => {
    let id = make(n.id, i + 1),
      k = 1;
    while (taken.has(id)) id = `${make(n.id, i + 1)}-${k++}`;
    taken.add(id);
    idMap[n.id] = id;
  });
  const snap = (v: number) => (o.grid ? Math.round(v / o.grid) * o.grid : v);
  const off = (o.offset ?? 20) * ((o.cascade ?? 0) + 1);
  const minX = Math.min(...src.nodes.map((n) => n.x)),
    minY = Math.min(...src.nodes.map((n) => n.y));
  let dx = o.pointer ? o.pointer.x - minX : off,
    dy = o.pointer ? o.pointer.y - minY : off;
  const place = (ddx: number, ddy: number) =>
    src.nodes.map((n) => ({
      x: snap(n.x + ddx),
      y: snap(n.y + ddy),
      width: n.width,
      height: n.height,
    }));
  if (o.avoid?.length) {
    const step = o.avoidStep ?? 20;
    for (
      let tries = 0;
      tries < 200 &&
      place(dx, dy).some((b) => o.avoid!.some((a) => overlaps(a, b)));
      tries++
    ) {
      dx += step;
      dy += step;
    }
  }
  const nodes = src.nodes.map((n) => {
    const c = clone(n);
    c.id = idMap[n.id]!;
    c.x = snap(n.x + dx);
    c.y = snap(n.y + dy);
    if (n.parentId && idMap[n.parentId]) c.parentId = idMap[n.parentId];
    else {
      c.parentId = null;
      const cx = c.x + c.width / 2,
        cy = c.y + c.height / 2;
      const host = o.containers
        ?.filter(
          (g) =>
            g.accepts !== false &&
            cx >= g.x &&
            cx <= g.x + g.width &&
            cy >= g.y &&
            cy <= g.y + g.height,
        )
        .sort((a, b) => a.width * a.height - b.width * b.height)[0];
      if (host) c.parentId = host.id;
    }
    return c;
  });
  const edges = src.edges.map((e, i) => ({
    ...clone(e),
    id: make(e.id, 1000 + i),
    from: idMap[e.from] ?? e.from,
    to: idMap[e.to] ?? e.to,
  }));
  const sel =
    o.select === 'none'
      ? []
      : o.select === 'keep'
        ? [...(o.previousSelection ?? [])]
        : nodes.map((n) => n.id);
  return { nodes, edges, idMap, selection: sel };
}
/** F03 cut = copy + removal of nodes and their attached edges. */
export function diagramCut(
  nodes: readonly ClipNode[],
  edges: readonly ClipEdge[],
  selected: readonly string[],
  o: DiagramCopyOptions = {},
) {
  if (o.readOnly) return null;
  const env = diagramCopy(nodes, edges, selected, o);
  if (!env) return null;
  const removable = new Set(
    env.nodes
      .filter((n) => nodes.find((m) => m.id === n.id)?.deletable !== false)
      .map((n) => n.id),
  );
  return {
    envelope: env,
    removeNodes: [...removable],
    removeEdges: edges
      .filter((e) => removable.has(e.from) || removable.has(e.to))
      .map((e) => e.id),
  };
}
/** F04 duplicate in place; does not touch the clipboard buffer. */
export function diagramDuplicate(
  nodes: readonly ClipNode[],
  edges: readonly ClipEdge[],
  selected: readonly string[],
  existing: readonly string[],
  o: DiagramPasteOptions = {},
) {
  const env = diagramCopy(nodes, edges, selected);
  return env ? diagramPaste(env, existing, o) : null;
}
/** F12 apply a paste result to a mutable model and return an undoable command. */
export function diagramPasteCommand(
  model: { nodes: ClipNode[]; edges: ClipEdge[]; selection: string[] },
  r: DiagramPasteResult,
  label = 'Paste',
) {
  const before = [...model.selection];
  return {
    label,
    execute() {
      model.nodes.push(...r.nodes);
      model.edges.push(...r.edges);
      model.selection = [...r.selection];
    },
    undo() {
      const n = new Set(r.nodes.map((x) => x.id)),
        e = new Set(r.edges.map((x) => x.id));
      model.nodes = model.nodes.filter((x) => !n.has(x.id));
      model.edges = model.edges.filter((x) => !e.has(x.id));
      model.selection = before;
    },
  };
}

/** F15 write JSON plus readable text to the OS clipboard. */
export function diagramClipboardText(env: DiagramClipEnvelope): string {
  return env.nodes.map((n) => n.text ?? n.id).join('\n');
}
export async function diagramClipboardWrite(
  env: DiagramClipEnvelope,
  clip: { writeText(s: string): Promise<void> } | undefined,
  mode: 'internal' | 'readWrite' = 'readWrite',
): Promise<'written' | 'fallback'> {
  if (mode === 'internal' || !clip) return 'fallback';
  try {
    await clip.writeText(JSON.stringify(env));
    return 'written';
  } catch {
    return 'fallback';
  }
}
/** F16, F20 read and validate the envelope; reject newer major versions. */
export function diagramClipboardParse(
  text: string,
): { ok: true; envelope: DiagramClipEnvelope } | { ok: false; reason: string } {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-json' };
  }
  const e = v as Partial<DiagramClipEnvelope> | null;
  if (!e || e.format !== 'warui-diagram')
    return { ok: false, reason: 'wrong-format' };
  if (typeof e.version !== 'number' || e.version > DIAGRAM_CLIP_VERSION)
    return { ok: false, reason: 'unsupported-version' };
  if (!Array.isArray(e.nodes) || !Array.isArray(e.edges))
    return { ok: false, reason: 'bad-shape' };
  if (
    e.nodes.some(
      (n) =>
        !n ||
        typeof n.id !== 'string' ||
        typeof n.x !== 'number' ||
        typeof n.y !== 'number',
    )
  )
    return { ok: false, reason: 'bad-node' };
  return { ok: true, envelope: e as DiagramClipEnvelope };
}
/** F17 sanitize external content. */
export function diagramSanitizeEnvelope(
  env: DiagramClipEnvelope,
  limits: { maxNodes?: number; maxText?: number } = {},
): DiagramClipEnvelope {
  const bad = new Set(['__proto__', 'constructor', 'prototype']);
  const clean = (v: unknown, depth = 0): unknown => {
    if (typeof v === 'string')
      return v.replace(/<[^>]*>/g, '').slice(0, limits.maxText ?? 500);
    if (Array.isArray(v))
      return depth > 6 ? [] : v.map((x) => clean(x, depth + 1));
    if (v && typeof v === 'object')
      return depth > 6
        ? {}
        : Object.fromEntries(
            Object.entries(v)
              .filter(([k]) => !bad.has(k))
              .map(([k, x]) => [k, clean(x, depth + 1)]),
          );
    return v;
  };
  const nodes = (
    clean(env.nodes.slice(0, limits.maxNodes ?? 5000)) as ClipNode[]
  ).filter((n) => Number.isFinite(n.x) && Number.isFinite(n.y));
  const ids = new Set(nodes.map((n) => n.id));
  return {
    ...env,
    nodes,
    edges: (clean(env.edges) as ClipEdge[]).filter(
      (e) => ids.has(e.from) && ids.has(e.to),
    ),
  };
}
/** F18 plain text to nodes: one per line, per paragraph, or a single node. */
export function diagramTextToNodes(
  text: string,
  mode: 'whole' | 'line' | 'paragraph' = 'line',
  at = { x: 0, y: 0 },
  size = { width: 140, height: 50 },
): ClipNode[] {
  const parts =
    mode === 'whole'
      ? [text.trim()]
      : text
          .split(mode === 'line' ? /\r?\n/ : /\r?\n\s*\r?\n/)
          .map((s) => s.trim());
  return parts
    .filter(Boolean)
    .map((t, i) => ({
      id: `text-${i + 1}`,
      x: at.x,
      y: at.y + i * (size.height + 20),
      width: size.width,
      height: size.height,
      text: t,
    }));
}
/** F19 shared channel between instances with node-type mapping. */
export class DiagramClipboardChannel {
  private static channels = new Map<string, DiagramClipEnvelope>();
  constructor(
    private readonly name: string,
    private readonly typeMap: Record<string, string> = {},
  ) {}
  put(env: DiagramClipEnvelope) {
    DiagramClipboardChannel.channels.set(this.name, clone(env));
  }
  take(): DiagramClipEnvelope | null {
    const e = DiagramClipboardChannel.channels.get(this.name);
    return e
      ? {
          ...clone(e),
          nodes: e.nodes.map((n) => ({
            ...clone(n),
            type: n.type ? (this.typeMap[n.type] ?? n.type) : n.type,
          })),
        }
      : null;
  }
  static reset() {
    DiagramClipboardChannel.channels.clear();
  }
}
/** F21 choose the strategy from the capabilities. */
export function diagramClipboardStrategy(env: {
  asyncApi: boolean;
  permission?: 'granted' | 'denied' | 'prompt';
}): 'async' | 'dom-events' {
  return env.asyncApi && env.permission !== 'denied' ? 'async' : 'dom-events';
}
/** F24 Alt-drag duplicate: originals stay, the copy lands at the drop delta. */
export function diagramAltDragDuplicate(
  nodes: readonly ClipNode[],
  edges: readonly ClipEdge[],
  selected: readonly string[],
  delta: { dx: number; dy: number },
  existing: readonly string[],
) {
  const env = diagramCopy(nodes, edges, selected);
  if (!env) return null;
  const minX = Math.min(...env.nodes.map((n) => n.x)),
    minY = Math.min(...env.nodes.map((n) => n.y));
  return diagramPaste(env, existing, {
    pointer: { x: minX + delta.dx, y: minY + delta.dy },
  });
}
/** F25 copy visual style only. */
export function diagramCopyStyle(source: ClipNode): Record<string, unknown> {
  return clone(source.style ?? {});
}
export function diagramApplyStyle(
  targets: readonly ClipNode[],
  style: Record<string, unknown>,
): ClipNode[] {
  return targets.map((n) => ({ ...n, style: { ...n.style, ...clone(style) } }));
}
/** F26 batched application with a progress callback. */
export function diagramBatches<T>(
  items: readonly T[],
  size: number,
  apply: (batch: T[]) => void,
  onProgress?: (done: number, total: number) => void,
): number {
  let batches = 0;
  for (let i = 0; i < items.length; i += size) {
    apply(items.slice(i, i + size));
    batches++;
    onProgress?.(Math.min(items.length, i + size), items.length);
  }
  return batches;
}
/** F27 screen-reader messages for the keyboard path. */
export function diagramClipboardAnnounce(
  action: 'copy' | 'cut' | 'paste' | 'duplicate',
  count: number,
  messages: Partial<Record<typeof action, (n: number) => string>> = {},
): string {
  const def = {
    copy: (n: number) => `Copied ${n} element${n === 1 ? '' : 's'}`,
    cut: (n: number) => `Cut ${n} element${n === 1 ? '' : 's'}`,
    paste: (n: number) => `Pasted ${n} element${n === 1 ? '' : 's'}`,
    duplicate: (n: number) => `Duplicated ${n} element${n === 1 ? '' : 's'}`,
  };
  return (messages[action] ?? def[action])(count);
}
