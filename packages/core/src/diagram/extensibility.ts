/** Extension registries, plugins, dev warnings, playground state, converters (DIAG-A30). */
type Pt = { x: number; y: number };

/** F02 control definitions bound to options. */
export interface DiagramControl {
  name: string;
  type: 'number' | 'checkbox' | 'select';
  default: unknown;
  min?: number;
  max?: number;
  options?: string[];
}
export function diagramApplyControl(
  options: Record<string, unknown>,
  c: DiagramControl,
  raw: unknown,
) {
  const v =
    c.type === 'number'
      ? Math.min(c.max ?? Infinity, Math.max(c.min ?? -Infinity, Number(raw)))
      : c.type === 'checkbox'
        ? Boolean(raw)
        : c.options?.includes(String(raw))
          ? raw
          : c.default;
  return { ...options, [c.name]: v };
}
/** F03 source tabs with active-control highlighting. */
export function diagramSourceTabs(
  source: string,
  controls: Record<string, unknown>,
  tabs: readonly string[] = ['vanilla', 'react', 'angular', 'vue'],
) {
  const lines = source.split('\n');
  const highlight = lines
    .map(
      (l, i) =>
        [i + 1, Object.keys(controls).some((k) => l.includes(k))] as const,
    )
    .filter(([, h]) => h)
    .map(([n]) => n);
  return { tabs, lines: lines.length, highlight };
}
/** F04 reference entries and lookup by token. */
export interface DiagramRefEntry {
  name: string;
  kind: 'option' | 'event' | 'method';
  type: string;
  default?: string;
  since: string;
  description: string;
}
export const diagramReferenceFor = (
  source: string,
  refs: readonly DiagramRefEntry[],
) => refs.filter((r) => new RegExp(`\\b${r.name}\\b`).test(source));
/** F05 event console. */
export class DiagramEventConsole {
  lines: string[] = [];
  log(name: string, payload?: unknown) {
    this.lines.push(
      `${this.lines.length + 1}. ${name}${payload === undefined ? '' : ` ${JSON.stringify(payload)}`}`,
    );
    if (this.lines.length > 200) this.lines.shift();
  }
  clear() {
    this.lines = [];
  }
}
/** F06 generic data check, standing in for compile-time typing. */
export const diagramTypedData = <T extends Record<string, string>>(
  shape: T,
  data: Record<string, unknown>,
) =>
  Object.entries(shape)
    .filter(([k, t]) => typeof data[k] !== t)
    .map(([k, t]) => `Property '${k}' should be ${t}`);
/** F07 two-way JSON sync. */
export function diagramJsonSync(
  json: string,
):
  | { ok: true; model: { nodes: unknown[]; edges: unknown[] } }
  | { ok: false; error: string } {
  try {
    const m = JSON.parse(json) as { nodes?: unknown[]; edges?: unknown[] };
    return Array.isArray(m.nodes) && Array.isArray(m.edges)
      ? { ok: true, model: { nodes: m.nodes, edges: m.edges } }
      : { ok: false, error: 'nodes and edges must be arrays' };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
/** F08 playground state in a URL fragment. */
export const diagramEncodeState = (s: { code: string; model: unknown }) =>
  encodeURIComponent(JSON.stringify(s));
export function diagramDecodeState(
  f: string,
): { code: string; model: unknown } | null {
  try {
    const v = JSON.parse(decodeURIComponent(f)) as {
      code?: unknown;
      model?: unknown;
    };
    return typeof v.code === 'string' ? { code: v.code, model: v.model } : null;
  } catch {
    return null;
  }
}
/** F09 template gallery. */
export const DIAGRAM_GALLERY = [
  'flowchart',
  'orgchart',
  'network',
  'mindmap',
  'state',
].map((id) => ({ id, playground: `#template=${id}` }));
/** F10 scaffolding file tree. */
export function diagramScaffold(
  framework: 'vanilla' | 'react' | 'angular' | 'vue',
  template: string,
) {
  const ext = { vanilla: 'ts', react: 'tsx', angular: 'ts', vue: 'vue' }[
    framework
  ];
  return {
    command: `npm create warui-diagram@latest -- --framework ${framework} --template ${template}`,
    files: [
      'package.json',
      'index.html',
      `src/main.${ext}`,
      `src/diagram.${ext}`,
      `src/templates/${template}.json`,
    ],
  };
}
/** F11, F13, F14, F15 registries with duplicate detection. */
export class DiagramRegistry<T> {
  private items = new Map<string, T>();
  constructor(readonly kind: string) {}
  register(name: string, item: T, o: { override?: boolean } = {}) {
    if (this.items.has(name) && !o.override)
      throw new Error(`${this.kind} "${name}" is already registered`);
    this.items.set(name, item);
    return () => this.items.delete(name);
  }
  get(name: string) {
    return this.items.get(name);
  }
  get names() {
    return [...this.items.keys()];
  }
}
export interface DiagramShapeDef {
  geometry: (w: number, h: number) => Pt[];
  anchors: (w: number, h: number) => Record<string, Pt>;
}
export function diagramShapeHit(
  def: DiagramShapeDef,
  w: number,
  h: number,
  p: Pt,
) {
  const poly = def.geometry(w, h);
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!,
      b = poly[j]!;
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
}
export interface DiagramRouterDef {
  route: (a: Pt, b: Pt) => Pt[];
}
export interface DiagramToolDef {
  cursor: string;
  exclusive: boolean;
  onPointerDown?: (p: Pt) => unknown;
  onKey?: (k: string) => unknown;
}
export function diagramActivateTool(
  active: { name: string; def: DiagramToolDef } | null,
  next: { name: string; def: DiagramToolDef },
) {
  return active?.def.exclusive || next.def.exclusive
    ? { active: next, deactivated: active?.name ?? null }
    : { active: next, deactivated: null };
}
export interface DiagramLayoutDef {
  run: (
    nodes: { id: string; pinned?: boolean }[],
  ) => Record<string, Pt> | Promise<Record<string, Pt>>;
}
export async function diagramRunRegisteredLayout(
  def: DiagramLayoutDef,
  nodes: { id: string; pinned?: boolean; x?: number; y?: number }[],
) {
  const result = await def.run(nodes);
  return Object.fromEntries(
    nodes.map((n) => [
      n.id,
      n.pinned
        ? { x: n.x ?? 0, y: n.y ?? 0 }
        : (result[n.id] ?? { x: n.x ?? 0, y: n.y ?? 0 }),
    ]),
  );
}
/** F16 plugins: order, dependencies, disposal and conflicts. */
export interface DiagramPlugin {
  name: string;
  requires?: string[];
  provides?: { shapes?: string[]; tools?: string[]; layouts?: string[] };
  install?: () => (() => void) | void;
}
export class DiagramPluginHost {
  private installed = new Map<string, () => void>();
  private provided = new Map<string, string>();
  readonly order: string[] = [];
  constructor(private readonly known: Record<string, DiagramPlugin>) {}
  enable(name: string): { ok: boolean; reason?: string } {
    if (this.installed.has(name)) return { ok: true };
    const p = this.known[name];
    if (!p) return { ok: false, reason: 'unknown plugin' };
    for (const r of p.requires ?? []) {
      const res = this.enable(r);
      if (!res.ok) return { ok: false, reason: `needs ${r}` };
    }
    const keys = Object.entries(p.provides ?? {}).flatMap(([k, v]) =>
      v.map((x) => `${k}:${x}`),
    );
    const clash = keys.find((k) => this.provided.has(k));
    if (clash)
      return {
        ok: false,
        reason: `conflict on ${clash} with ${this.provided.get(clash)}`,
      };
    keys.forEach((k) => this.provided.set(k, name));
    const dispose = p.install?.() ?? (() => {});
    this.installed.set(name, dispose);
    this.order.push(name);
    return { ok: true };
  }
  disable(name: string) {
    if (
      [...this.installed.keys()].some((n) =>
        this.known[n]?.requires?.includes(name),
      )
    )
      return false;
    this.installed.get(name)?.();
    this.installed.delete(name);
    for (const [k, v] of this.provided) if (v === name) this.provided.delete(k);
    this.order.splice(this.order.indexOf(name), 1);
    return true;
  }
  get active() {
    return [...this.installed.keys()];
  }
}
/** F17 token explorer: list, edit, export as CSS. */
export function diagramTokenExplorer(
  tokens: Record<string, string>,
  edits: Record<string, string> = {},
) {
  const merged = { ...tokens, ...edits };
  return {
    entries: Object.entries(merged).map(([name, value]) => ({
      name: `--war-diagram-${name.replace(/\./g, '-')}`,
      value,
      edited: name in edits,
    })),
    css: `:root { ${Object.entries(merged)
      .map(([n, v]) => `--war-diagram-${n.replace(/\./g, '-')}: ${v};`)
      .join(' ')} }`,
  };
}
/** F18 migration: breaking changes and a codemod over pasted code. */
export const DIAGRAM_MIGRATIONS = [
  { from: 'onNodeClick', to: 'onNodeSelect', note: 'Renamed in v2' },
  { from: 'setNodes(', to: 'updateData(', note: 'Replaced in v2' },
];
export function diagramCodemod(
  code: string,
  migrations: readonly { from: string; to: string }[] = DIAGRAM_MIGRATIONS,
) {
  let out = code;
  const applied: string[] = [];
  for (const m of migrations)
    if (out.includes(m.from)) {
      out = out.split(m.from).join(m.to);
      applied.push(m.from);
    }
  return { code: out, applied };
}
/** F19 DOT and node/edge JSON to the model. */
export function diagramFromDot(dot: string) {
  const nodes = new Set<string>(),
    edges: { from: string; to: string }[] = [];
  for (const m of dot.matchAll(/"?([\w.]+)"?\s*->\s*"?([\w.]+)"?/g)) {
    nodes.add(m[1]!);
    nodes.add(m[2]!);
    edges.push({ from: m[1]!, to: m[2]! });
  }
  for (const m of dot.matchAll(/^\s*"?([\w.]+)"?\s*(?:\[[^\]]*\])?\s*;/gm))
    nodes.add(m[1]!);
  return { nodes: [...nodes].map((id) => ({ id })), edges };
}
export const diagramFromEdgeList = (json: {
  nodes?: { id: string }[];
  links?: { source: string; target: string }[];
  edges?: { from: string; to: string }[];
}) => ({
  nodes: json.nodes ?? [],
  edges: (json.links ?? [])
    .map((l) => ({ from: l.source, to: l.target }))
    .concat(json.edges ?? []),
});
/** F20 dev-mode warnings with codes and doc links. */
export function diagramDevWarnings(
  options: Record<string, unknown>,
  known: readonly string[],
) {
  const warns: { code: string; message: string; docs: string }[] = [];
  for (const k of Object.keys(options))
    if (!known.includes(k))
      warns.push({
        code: 'WD001',
        message: `Unknown option "${k}"`,
        docs: 'https://ui.warlockcode.com/diagram/options#unknown',
      });
  if (
    typeof options.zoom === 'number' &&
    (options.zoom <= 0 || options.zoom > 20)
  )
    warns.push({
      code: 'WD002',
      message: 'zoom must be between 0 and 20',
      docs: 'https://ui.warlockcode.com/diagram/options#zoom',
    });
  return warns;
}
/** F21 shortcut overlay and outline. */
export const diagramShortcutOverlay = (
  bindings: readonly { key: string; label: string }[],
) => bindings.map((b) => `${b.key}: ${b.label}`);
/** F24 size ladder and overlay metrics. */
export const diagramSizeLadder = [100, 1000, 5000, 20000];
export const diagramScaleReport = (
  n: number,
  o: { renderMs: number; layoutMs: number; visible: number; fps: number },
) => ({
  elements: n,
  ...o,
  advice:
    n > 5000
      ? ['virtualization', 'level of detail', 'canvas renderer']
      : n > 1000
        ? ['virtualization']
        : [],
});
/** F25 version badges and switcher. */
export function diagramVersionInfo(introduced: string, current: string) {
  const cmp = (a: string, b: string) => {
    const x = a.split('.').map(Number),
      y = b.split('.').map(Number);
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return {
    badge: `since ${introduced}`,
    availableIn: cmp(current, introduced) >= 0,
    changelog: `#v${introduced.replace(/\./g, '')}`,
  };
}
