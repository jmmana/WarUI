/** Keyboard operation and assistive-technology helpers (DIAG-A23). */
type Box = { x: number; y: number; width: number; height: number };
export interface DiagramA11yNode extends Box {
  id: string;
  text?: string;
  parentId?: string | null;
  ports?: {
    id: string;
    name: string;
    type?: string;
    direction?: 'in' | 'out';
  }[];
}
export interface DiagramA11yEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

/** F02 sequential order: document, spatial reading order, topological or custom. */
export function diagramFocusOrder(
  nodes: readonly DiagramA11yNode[],
  edges: readonly DiagramA11yEdge[],
  order:
    | 'document'
    | 'spatial'
    | 'topological'
    | ((a: DiagramA11yNode, b: DiagramA11yNode) => number),
): string[] {
  if (order === 'document') return nodes.map((n) => n.id);
  if (typeof order === 'function')
    return [...nodes].sort(order).map((n) => n.id);
  if (order === 'spatial')
    return [...nodes]
      .sort((a, b) => Math.round(a.y / 20) - Math.round(b.y / 20) || a.x - b.x)
      .map((n) => n.id);
  const deg = new Map(nodes.map((n) => [n.id, 0]));
  edges.forEach((e) => deg.set(e.to, (deg.get(e.to) ?? 0) + 1));
  const q = nodes.filter((n) => !deg.get(n.id)).map((n) => n.id),
    out: string[] = [];
  while (q.length) {
    const c = q.shift()!;
    out.push(c);
    for (const e of edges.filter((x) => x.from === c)) {
      deg.set(e.to, deg.get(e.to)! - 1);
      if (!deg.get(e.to)) q.push(e.to);
    }
  }
  return [...out, ...nodes.map((n) => n.id).filter((id) => !out.includes(id))];
}
/** F04 move along edges: cycle outgoing or incoming edges, jump to the other end. */
export function diagramEdgeFocusStep(
  edges: readonly DiagramA11yEdge[],
  node: string,
  dir: 'out' | 'in',
  index = 0,
): { edge: string; target: string } | null {
  const list = edges.filter((e) => (dir === 'out' ? e.from : e.to) === node);
  const e = list.length
    ? list[((index % list.length) + list.length) % list.length]!
    : null;
  return e ? { edge: e.id, target: dir === 'out' ? e.to : e.from } : null;
}
/** F05 pan just enough to keep the focused item visible with padding. */
export function diagramFocusReveal(
  view: Box,
  item: Box,
  padding = 24,
): { dx: number; dy: number } {
  const dx =
    item.x - padding < view.x
      ? item.x - padding - view.x
      : item.x + item.width + padding > view.x + view.width
        ? item.x + item.width + padding - (view.x + view.width)
        : 0;
  const dy =
    item.y - padding < view.y
      ? item.y - padding - view.y
      : item.y + item.height + padding > view.y + view.height
        ? item.y + item.height + padding - (view.y + view.height)
        : 0;
  return { dx, dy };
}
/** F07 place a new node at a free spot near the focused node. */
export function diagramKeyboardNewNodePosition(
  existing: readonly Box[],
  near: Box | null,
  viewport: Box,
  size = { width: 120, height: 60 },
  gap = 40,
) {
  const start = near
    ? { x: near.x + near.width + gap, y: near.y }
    : {
        x: viewport.x + viewport.width / 2 - size.width / 2,
        y: viewport.y + viewport.height / 2 - size.height / 2,
      };
  const hit = (p: { x: number; y: number }) =>
    existing.some(
      (b) =>
        p.x < b.x + b.width &&
        p.x + size.width > b.x &&
        p.y < b.y + b.height &&
        p.y + size.height > b.y,
    );
  const p = { ...start };
  for (let i = 0; i < 100 && hit(p); i++) p.y += size.height + gap;
  return p;
}
/** F09 move or resize with fine, normal and coarse steps and optional snap. */
export function diagramKeyboardMove(
  key: string,
  o: {
    shift?: boolean;
    alt?: boolean;
    resize?: boolean;
    grid?: number;
    snap?: boolean;
  } = {},
) {
  const step = o.alt
    ? 1
    : o.shift
      ? (o.grid ?? 10) * 5
      : o.snap
        ? (o.grid ?? 10)
        : 10;
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const [x, y] = d[key] ?? [0, 0];
  return o.resize
    ? { dw: x, dh: y, dx: 0, dy: 0 }
    : { dx: x, dy: y, dw: 0, dh: 0 };
}
/** F10 selection keys, separate from focus. */
export function diagramSelectionKey(
  selected: readonly string[],
  focus: string,
  key: string,
  all: readonly string[],
  shift = false,
  ctrl = false,
): string[] {
  if (key === ' ')
    return selected.includes(focus)
      ? selected.filter((s) => s !== focus)
      : [...selected, focus];
  if (key === 'a' && ctrl) return [...all];
  if (key === 'Escape') return [];
  if (shift && key.startsWith('Arrow'))
    return selected.includes(focus) ? [...selected] : [...selected, focus];
  return [...selected];
}
/** F11 edit and delete keys. */
export const diagramEditKey = (key: string): 'edit' | 'delete' | null =>
  key === 'F2' || key === 'Enter'
    ? 'edit'
    : key === 'Delete' || key === 'Backspace'
      ? 'delete'
      : null;
/** F12 announcer with politeness, templates, debounce and verbosity. */
export class DiagramAnnouncer {
  polite: string[] = [];
  assertive: string[] = [];
  private last = new Map<string, number>();
  constructor(
    private readonly o: {
      verbosity?: 'off' | 'low' | 'high';
      debounceMs?: number;
      templates?: Record<string, string>;
      now?: () => number;
    } = {},
  ) {}
  say(
    key: string,
    vars: Record<string, string | number> = {},
    o: { assertive?: boolean; level?: 'low' | 'high' } = {},
  ) {
    const v = this.o.verbosity ?? 'high';
    if (v === 'off' || (v === 'low' && o.level === 'high')) return false;
    const t = (this.o.now ?? Date.now)();
    if (t - (this.last.get(key) ?? -Infinity) < (this.o.debounceMs ?? 0))
      return false;
    this.last.set(key, t);
    const text = (this.o.templates?.[key] ?? key).replace(
      /\{(\w+)\}/g,
      (_m, k: string) => String(vars[k] ?? ''),
    );
    (o.assertive ? this.assertive : this.polite).push(text);
    return true;
  }
}
/** F13 shortcut help; single-character shortcuts can be disabled or limited to focus. */
export function diagramShortcutHelp(
  bindings: readonly { command: string; key: string; label?: string }[],
  o: { singleCharacter?: 'on' | 'off' | 'focus'; hasFocus?: boolean } = {},
) {
  return bindings
    .filter((b) => {
      const single = !b.key.includes('+') && b.key.length === 1;
      return (
        !single ||
        o.singleCharacter === 'on' ||
        (o.singleCharacter === 'focus' && !!o.hasFocus) ||
        o.singleCharacter === undefined
      );
    })
    .map((b) => ({ keys: b.key, label: b.label ?? b.command }));
}
/** F14 ARIA tree: groups contain nodes, nodes list their connections. */
export interface AriaTreeItem {
  id: string;
  label: string;
  level: number;
  children: AriaTreeItem[];
}
export function diagramAriaTree(
  nodes: readonly DiagramA11yNode[],
  edges: readonly DiagramA11yEdge[],
): AriaTreeItem[] {
  const label = (id: string) => nodes.find((n) => n.id === id)?.text ?? id;
  const build = (parent: string | null, level: number): AriaTreeItem[] =>
    nodes
      .filter((n) => (n.parentId ?? null) === parent)
      .map((n) => ({
        id: n.id,
        label: label(n.id),
        level,
        children: [
          ...build(n.id, level + 1),
          ...edges
            .filter((e) => e.from === n.id)
            .map((e) => ({
              id: e.id,
              label: `to ${label(e.to)}${e.label ? ` (${e.label})` : ''}`,
              level: level + 1,
              children: [],
            })),
        ],
      }));
  return build(null, 1);
}
/** F15 linked node and connection tables. */
export function diagramDataTables(
  nodes: readonly DiagramA11yNode[],
  edges: readonly DiagramA11yEdge[],
) {
  const label = (id: string) => nodes.find((n) => n.id === id)?.text ?? id;
  return {
    nodes: {
      head: ['Name', 'Incoming', 'Outgoing'],
      rows: nodes.map((n) => [
        label(n.id),
        String(edges.filter((e) => e.to === n.id).length),
        String(edges.filter((e) => e.from === n.id).length),
      ]),
    },
    connections: {
      head: ['Source', 'Target', 'Label'],
      rows: edges.map((e) => [label(e.from), label(e.to), e.label ?? '']),
    },
  };
}
/** F16 text summary. */
export function diagramDescribe(
  nodes: readonly DiagramA11yNode[],
  edges: readonly DiagramA11yEdge[],
): string {
  const roots = nodes.filter((n) => !edges.some((e) => e.to === n.id)),
    leaves = nodes.filter((n) => !edges.some((e) => e.from === n.id));
  const branches = nodes.filter(
    (n) => edges.filter((e) => e.from === n.id).length > 1,
  );
  const groups = nodes.filter((n) => nodes.some((c) => c.parentId === n.id));
  const parts = [`${nodes.length} nodes and ${edges.length} connections.`];
  if (roots.length)
    parts.push(`Entry points: ${roots.map((n) => n.text ?? n.id).join(', ')}.`);
  if (leaves.length)
    parts.push(`Exit points: ${leaves.map((n) => n.text ?? n.id).join(', ')}.`);
  if (branches.length)
    parts.push(
      `Branches at: ${branches.map((n) => n.text ?? n.id).join(', ')}.`,
    );
  if (groups.length)
    parts.push(`${groups.length} group${groups.length === 1 ? '' : 's'}.`);
  return parts.join(' ');
}
/** F17 hierarchical level: Enter goes in, Escape goes out; arrows stay on the level. */
export function diagramLevelNavigate(
  nodes: readonly DiagramA11yNode[],
  level: string | null,
  current: string,
  key: 'Enter' | 'Escape' | 'ArrowRight' | 'ArrowLeft',
) {
  if (key === 'Enter') {
    const child = nodes.find((n) => n.parentId === current);
    return child
      ? { level: current, focus: child.id }
      : { level, focus: current };
  }
  if (key === 'Escape')
    return level
      ? {
          level: nodes.find((n) => n.id === level)?.parentId ?? null,
          focus: level,
        }
      : { level, focus: current };
  const sibs = nodes.filter((n) => (n.parentId ?? null) === level),
    i = sibs.findIndex((n) => n.id === current);
  return {
    level,
    focus:
      sibs[(i + (key === 'ArrowRight' ? 1 : sibs.length - 1)) % sibs.length]
        ?.id ?? current,
  };
}
/** F18 ports as a sub-level. */
export function diagramPortStep(node: DiagramA11yNode, index: number) {
  const ports = node.ports ?? [];
  if (!ports.length) return null;
  const p = ports[((index % ports.length) + ports.length) % ports.length]!;
  return {
    port: p.id,
    announce: `${p.name}, ${p.type ?? 'any'} ${p.direction === 'out' ? 'output' : 'input'}`,
    index: ports.indexOf(p),
  };
}
/** F19 forced-colors mapping to system roles (no custom colours). */
export function diagramForcedColors(mode: {
  forcedColors: boolean;
  contrast?: 'more' | 'less' | 'no-preference';
}) {
  const on = mode.forcedColors || mode.contrast === 'more';
  return {
    remap: on,
    roles: on
      ? {
          stroke: 'system.text',
          fill: 'system.background',
          text: 'system.text',
          focus: 'system.highlight',
          selection: 'system.highlight',
          link: 'system.link',
        }
      : null,
    strokeWidthBoost: on ? 1 : 0,
  };
}
/** F20 non-colour cues for states. */
export function diagramNonColorCue(
  state: 'selected' | 'error' | 'warning' | 'disabled' | 'ok',
) {
  const m = {
    selected: { dash: 'solid', icon: 'check', pattern: 'thick-outline' },
    error: { dash: '6 3', icon: 'cross', pattern: 'hatch' },
    warning: { dash: '2 2', icon: 'alert', pattern: 'dots' },
    disabled: { dash: '1 3', icon: 'lock', pattern: 'none' },
    ok: { dash: 'solid', icon: 'check', pattern: 'none' },
  } as const;
  return m[state];
}
/** F21 reduced-motion replacements. */
export const diagramReducedMotionPlan = (reduced: boolean) =>
  reduced
    ? {
        pan: 'jump',
        layout: 'instant',
        edgeFlow: 'static-arrows',
        pulse: 'steady-ring',
        durationMs: 0,
      }
    : {
        pan: 'animate',
        layout: 'morph',
        edgeFlow: 'dashes',
        pulse: 'ring',
        durationMs: 300,
      };
/** F22 keyboard zoom and pan; zoom buttons keep a 24px minimum target. */
export function diagramZoomKey(
  v: { x: number; y: number; zoom: number },
  key: string,
  step = 40,
) {
  const z = (f: number) => ({
    ...v,
    zoom: Math.min(8, Math.max(0.1, v.zoom * f)),
  });
  if (key === '+' || key === '=') return z(1.2);
  if (key === '-') return z(1 / 1.2);
  if (key === '0') return { ...v, zoom: 1 };
  const d: Record<string, [number, number]> = {
    ArrowLeft: [step, 0],
    ArrowRight: [-step, 0],
    ArrowUp: [0, step],
    ArrowDown: [0, -step],
  };
  return d[key] ? { ...v, x: v.x + d[key][0], y: v.y + d[key][1] } : v;
}
export const diagramTargetSize = (size: number, min = 24) =>
  Math.max(size, min);
/** F23 context menu anchor at the focused item. */
export const diagramMenuAnchor = (item: Box) => ({
  x: item.x + item.width / 2,
  y: item.y + item.height,
  source: 'keyboard' as const,
});
/** F24 type-ahead on the canvas. */
export class DiagramTypeAhead {
  private buf = '';
  private at = 0;
  constructor(
    private readonly timeoutMs = 700,
    private readonly now: () => number = Date.now,
  ) {}
  press(
    ch: string,
    labels: readonly { id: string; text: string }[],
    from?: string,
  ): string | null {
    const t = this.now();
    this.buf =
      t - this.at > this.timeoutMs
        ? ch.toLowerCase()
        : this.buf + ch.toLowerCase();
    this.at = t;
    const start = from
      ? labels.findIndex((l) => l.id === from) + (this.buf.length === 1 ? 1 : 0)
      : 0;
    const ordered = [...labels.slice(start), ...labels.slice(0, start)];
    return (
      ordered.find((l) => l.text.toLowerCase().startsWith(this.buf))?.id ?? null
    );
  }
}
/** F25 deterministic focus restoration. */
export function diagramRestoreFocus(ev: {
  kind: 'delete' | 'undo' | 'redo' | 'remote' | 'view';
  order: readonly string[];
  focus: string | null;
  removed?: string;
  restored?: string[];
}): string | null {
  if (ev.kind === 'delete' && ev.removed) {
    const i = ev.order.indexOf(ev.removed);
    const rest = ev.order.filter((id) => id !== ev.removed);
    return rest[Math.min(i, rest.length - 1)] ?? null;
  }
  if ((ev.kind === 'undo' || ev.kind === 'redo') && ev.restored?.length)
    return ev.restored[0]!;
  if (ev.kind === 'remote')
    return ev.focus && ev.order.includes(ev.focus)
      ? ev.focus
      : (ev.order[0] ?? null);
  return ev.focus;
}
/** F26 automated check results mapped to WCAG criteria. */
export const DIAGRAM_WCAG_MAP: Record<string, string> = {
  'color-contrast': '1.4.3',
  'aria-roles': '4.1.2',
  'focus-visible': '2.4.7',
  keyboard: '2.1.1',
  'target-size': '2.5.8',
  'name-role-value': '4.1.2',
  reflow: '1.4.10',
};
export function diagramA11yChecklist(
  results: readonly { rule: string; passed: boolean }[],
) {
  const rows = results.map((r) => ({
    rule: r.rule,
    criterion: DIAGRAM_WCAG_MAP[r.rule] ?? 'n/a',
    passed: r.passed,
  }));
  return {
    rows,
    failed: rows.filter((r) => !r.passed).length,
    criteria: [...new Set(rows.map((r) => r.criterion))],
  };
}
