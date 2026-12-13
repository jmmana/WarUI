/** Rule-based diagram validation (DIAG-A18). */
export type DiagramSeverity = 'error' | 'warning' | 'info';
export type DiagramValidationMode = 'blocking' | 'warning';
export interface VNode {
  id: string;
  type: string;
  data?: Record<string, unknown>;
}
export interface VEdge {
  id: string;
  from: string;
  to: string;
  fromPort?: string;
  toPort?: string;
  type?: string;
  data?: Record<string, unknown>;
}
export interface VModel {
  nodes: VNode[];
  edges: VEdge[];
  ports?: Record<
    string,
    {
      dataType?: string;
      role?: 'in' | 'out';
      maxConnections?: number;
      required?: boolean;
    }
  >;
}
export interface DiagramIssue {
  rule: string;
  severity: DiagramSeverity;
  message: string;
  target?: string;
  kind?: 'node' | 'edge' | 'port' | 'graph';
}
export interface DiagramRule {
  id: string;
  severity?: DiagramSeverity;
  mode?: DiagramValidationMode;
  message?: string;
  check: (
    m: VModel,
  ) =>
    | Omit<DiagramIssue, 'rule' | 'severity'>[]
    | Promise<Omit<DiagramIssue, 'rule' | 'severity'>[]>;
  /** Node/edge types this rule depends on (F27). */ scope?:
    'graph' | 'element';
}
const fill = (t: string, v: Record<string, unknown>) =>
  t.replace(/\{(\w+)\}/g, (_m, k: string) =>
    typeof v[k] === 'string' || typeof v[k] === 'number' ? String(v[k]) : '',
  );
const nodeOf = (m: VModel, id: string) => m.nodes.find((n) => n.id === id);

/** F01 type matrix. */
export const diagramRuleTypeMatrix = (
  matrix: Record<string, string[]>,
): DiagramRule => ({
  id: 'type-matrix',
  severity: 'error',
  message: '{from} cannot connect to {to}',
  check: (m) =>
    m.edges.flatMap((e) => {
      const a = nodeOf(m, e.from)?.type,
        b = nodeOf(m, e.to)?.type;
      return a && b && matrix[a] && !matrix[a].includes(b)
        ? [
            {
              target: e.id,
              kind: 'edge' as const,
              message: `${a} cannot connect to ${b}`,
            },
          ]
        : [];
    }),
});
/** F02 port data types and roles. */
export const diagramRulePortTypes = (): DiagramRule => ({
  id: 'port-types',
  severity: 'error',
  check: (m) =>
    m.edges.flatMap((e) => {
      const a = m.ports?.[`${e.from}.${e.fromPort}`],
        b = m.ports?.[`${e.to}.${e.toPort}`];
      if (!a || !b) return [];
      if (a.role === 'in' || b.role === 'out')
        return [
          {
            target: e.id,
            kind: 'edge' as const,
            message: 'Connections go from an output to an input',
          },
        ];
      return a.dataType && b.dataType && a.dataType !== b.dataType
        ? [
            {
              target: e.id,
              kind: 'edge' as const,
              message: `${a.dataType} output cannot feed ${b.dataType} input`,
            },
          ]
        : [];
    }),
});
/** F04 custom predicate returning true or a message. */
export const diagramRulePredicate = (
  id: string,
  pred: (e: VEdge, m: VModel) => true | string,
): DiagramRule => ({
  id,
  severity: 'error',
  check: (m) =>
    m.edges.flatMap((e) => {
      const r = pred(e, m);
      return r === true
        ? []
        : [{ target: e.id, kind: 'edge' as const, message: r }];
    }),
});
/** F05 self loops and duplicates. */
export const diagramRuleLoops = (o: {
  selfLoops?: boolean;
  duplicates?: boolean;
}): DiagramRule => ({
  id: 'loops',
  severity: 'error',
  check: (m) => {
    const seen = new Set<string>();
    return m.edges.flatMap((e) => {
      const out: { target: string; kind: 'edge'; message: string }[] = [];
      if (!o.selfLoops && e.from === e.to)
        out.push({
          target: e.id,
          kind: 'edge',
          message: 'A node cannot connect to itself',
        });
      const k = `${e.from}>${e.to}`;
      if (!o.duplicates && seen.has(k))
        out.push({
          target: e.id,
          kind: 'edge',
          message: 'Duplicate connection',
        });
      seen.add(k);
      return out;
    });
  },
});
/** F06 and F08 in/out degree limits (min and max) per node type. */
export const diagramRuleDegree = (
  limits: Record<string, { in?: [number, number?]; out?: [number, number?] }>,
): DiagramRule => ({
  id: 'degree',
  severity: 'error',
  check: (m) =>
    m.nodes.flatMap((n) => {
      const l = limits[n.type];
      if (!l) return [];
      const i = m.edges.filter((e) => e.to === n.id).length,
        o = m.edges.filter((e) => e.from === n.id).length;
      const out: { target: string; kind: 'node'; message: string }[] = [];
      const chk = (name: string, v: number, r?: [number, number?]) => {
        if (!r) return;
        if (v < r[0])
          out.push({
            target: n.id,
            kind: 'node',
            message: `${n.type} needs at least ${r[0]} ${name}`,
          });
        if (r[1] !== undefined && v > r[1])
          out.push({
            target: n.id,
            kind: 'node',
            message: `${n.type} allows at most ${r[1]} ${name}`,
          });
      };
      chk('incoming', i, l.in);
      chk('outgoing', o, l.out);
      return out;
    }),
});
/** F07 port capacity. */
export const diagramRulePortCapacity = (): DiagramRule => ({
  id: 'port-capacity',
  severity: 'error',
  check: (m) =>
    Object.entries(m.ports ?? {}).flatMap(([k, p]) => {
      const c = m.edges.filter(
        (e) => `${e.from}.${e.fromPort}` === k || `${e.to}.${e.toPort}` === k,
      ).length;
      return p.maxConnections !== undefined && c > p.maxConnections
        ? [
            {
              target: k,
              kind: 'port' as const,
              message: `Port ${k} allows ${p.maxConnections} connection${p.maxConnections === 1 ? '' : 's'}`,
            },
          ]
        : p.required && c === 0
          ? [
              {
                target: k,
                kind: 'port' as const,
                message: `Port ${k} is required`,
              },
            ]
          : [];
    }),
});
/** F09 node-type counts. */
export const diagramRuleTypeCount = (
  counts: Record<string, [number, number?]>,
): DiagramRule => ({
  id: 'type-count',
  severity: 'error',
  check: (m) =>
    Object.entries(counts).flatMap(([t, [min, max]]) => {
      const c = m.nodes.filter((n) => n.type === t).length;
      return c < min
        ? [{ kind: 'graph' as const, message: `Need at least ${min} ${t}` }]
        : max !== undefined && c > max
          ? [{ kind: 'graph' as const, message: `At most ${max} ${t} allowed` }]
          : [];
    }),
});
/** F10, F11 cycles. */
export function diagramFindCycles(
  m: Pick<VModel, 'nodes' | 'edges'>,
): string[][] {
  const adj = new Map<string, string[]>();
  m.edges.forEach((e) =>
    (adj.get(e.from) ?? adj.set(e.from, []).get(e.from)!).push(e.to),
  );
  const cycles: string[][] = [],
    state = new Map<string, number>(),
    stack: string[] = [];
  const dfs = (id: string) => {
    state.set(id, 1);
    stack.push(id);
    for (const n of adj.get(id) ?? []) {
      if (state.get(n) === 1) cycles.push(stack.slice(stack.indexOf(n)));
      else if (!state.get(n)) dfs(n);
    }
    stack.pop();
    state.set(id, 2);
  };
  m.nodes.forEach((n) => {
    if (!state.get(n.id)) dfs(n.id);
  });
  return cycles;
}
export const diagramWouldCreateCycle = (
  m: Pick<VModel, 'nodes' | 'edges'>,
  from: string,
  to: string,
) =>
  diagramFindCycles({
    nodes: m.nodes,
    edges: [...m.edges, { id: '_', from, to }],
  }).length > diagramFindCycles(m).length;
export const diagramRuleNoCycles = (): DiagramRule => ({
  id: 'no-cycles',
  severity: 'error',
  scope: 'graph',
  check: (m) =>
    diagramFindCycles(m).map((c) => ({
      target: c[0],
      kind: 'graph' as const,
      message: `Cycle: ${c.join(' -> ')}`,
    })),
});
/** F12, F13 field schemas with built-in validators. */
export interface FieldSchema {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean';
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  custom?: (v: unknown) => true | string;
}
export function diagramValidateField(
  name: string,
  v: unknown,
  s: FieldSchema,
): string[] {
  const out: string[] = [];
  if (v === undefined || v === null || v === '')
    return s.required ? [`${name} is required`] : [];
  if (s.type && typeof v !== s.type) out.push(`${name} must be a ${s.type}`);
  if (typeof v === 'number') {
    if (s.min !== undefined && v < s.min)
      out.push(`${name} must be at least ${s.min}`);
    if (s.max !== undefined && v > s.max)
      out.push(`${name} must be at most ${s.max}`);
  }
  if (typeof v === 'string') {
    if (s.minLength !== undefined && v.length < s.minLength)
      out.push(`${name} is too short`);
    if (s.maxLength !== undefined && v.length > s.maxLength)
      out.push(`${name} is too long`);
    if (s.pattern && !new RegExp(s.pattern).test(v))
      out.push(`${name} has the wrong format`);
  }
  const c = s.custom?.(v);
  if (typeof c === 'string') out.push(c);
  return out;
}
export const diagramRuleSchema = (
  schemas: Record<string, Record<string, FieldSchema>>,
): DiagramRule => ({
  id: 'schema',
  severity: 'error',
  scope: 'element',
  check: (m) =>
    m.nodes.flatMap((n) =>
      Object.entries(schemas[n.type] ?? {}).flatMap(([f, s]) =>
        diagramValidateField(f, n.data?.[f], s).map((message) => ({
          target: n.id,
          kind: 'node' as const,
          message,
        })),
      ),
    ),
});
/** F22 graph rules: reachability, orphans, single root. */
export const diagramRuleGraph = (o: {
  reachableFrom?: string;
  noOrphans?: boolean;
  singleRoot?: boolean;
}): DiagramRule => ({
  id: 'graph',
  severity: 'warning',
  scope: 'graph',
  check: (m) => {
    const out: Omit<DiagramIssue, 'rule' | 'severity'>[] = [];
    const roots = m.nodes.filter((n) => !m.edges.some((e) => e.to === n.id));
    if (o.noOrphans)
      m.nodes
        .filter((n) => !m.edges.some((e) => e.from === n.id || e.to === n.id))
        .forEach((n) =>
          out.push({ target: n.id, kind: 'node', message: 'Orphan node' }),
        );
    if (
      o.singleRoot &&
      roots.filter((n) => m.edges.some((e) => e.from === n.id)).length > 1
    )
      out.push({ kind: 'graph', message: 'More than one root' });
    if (o.reachableFrom) {
      const seen = new Set([o.reachableFrom]);
      for (let g = true; g;) {
        g = false;
        for (const e of m.edges)
          if (seen.has(e.from) && !seen.has(e.to)) {
            seen.add(e.to);
            g = true;
          }
      }
      m.nodes
        .filter((n) => !seen.has(n.id))
        .forEach((n) =>
          out.push({
            target: n.id,
            kind: 'node',
            message: `Not reachable from ${o.reachableFrom}`,
          }),
        );
    }
    return out;
  },
});

/** The validator: severity, modes, suppression, async rules, messages, timing and incremental runs. */
export interface DiagramReport {
  valid: boolean;
  issues: DiagramIssue[];
  counts: Record<DiagramSeverity, number>;
  pending: string[];
  suppressed: number;
}
export class DiagramValidator {
  private rules: DiagramRule[] = [];
  private disabled = new Set<string>();
  private suppressions = new Map<string, string>();
  mode: DiagramValidationMode = 'warning';
  timing: 'change' | 'debounced' | 'manual' | 'save' = 'change';
  templates: Record<string, string> = {};
  private listeners = new Set<
    (e: {
      type: 'validated' | 'rejected' | 'blocked';
      report?: DiagramReport;
      issues?: DiagramIssue[];
    }) => void
  >();
  private last = '';
  private cache = new Map<string, Omit<DiagramIssue, 'rule' | 'severity'>[]>();
  constructor(rules: DiagramRule[] = []) {
    this.rules = rules;
  }
  add(r: DiagramRule) {
    this.rules.push(r);
    return this;
  }
  setEnabled(id: string, on: boolean) {
    if (on) this.disabled.delete(id);
    else this.disabled.add(id);
  }
  /** F24 suppress an issue (rule:target) with a reason. */
  suppress(rule: string, target: string | undefined, reason: string) {
    this.suppressions.set(`${rule}:${target ?? ''}`, reason);
  }
  get suppressionReasons() {
    return Object.fromEntries(this.suppressions);
  }
  on(
    fn: (e: {
      type: 'validated' | 'rejected' | 'blocked';
      report?: DiagramReport;
      issues?: DiagramIssue[];
    }) => void,
  ) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit(e: Parameters<Parameters<DiagramValidator['on']>[0]>[0]) {
    this.listeners.forEach((l) => l(e));
  }
  private message(r: DiagramRule, raw: string) {
    return fill(this.templates[r.id] ?? raw, { message: raw });
  }
  /** F18, F23: structured report; async rules are awaited. */
  async validate(m: VModel): Promise<DiagramReport> {
    const issues: DiagramIssue[] = [];
    let suppressed = 0;
    for (const r of this.rules) {
      if (this.disabled.has(r.id)) continue;
      const res = await r.check(m);
      for (const i of res) {
        if (this.suppressions.has(`${r.id}:${i.target ?? ''}`)) {
          suppressed++;
          continue;
        }
        issues.push({
          ...i,
          rule: r.id,
          severity: r.severity ?? 'error',
          message: this.message(r, i.message),
        });
      }
    }
    const counts = { error: 0, warning: 0, info: 0 } as Record<
      DiagramSeverity,
      number
    >;
    issues.forEach((i) => counts[i.severity]++);
    const report = {
      valid: counts.error === 0,
      issues,
      counts,
      pending: [],
      suppressed,
    };
    this.last = JSON.stringify(report.counts);
    this.emit({ type: 'validated', report });
    return report;
  }
  /** F16, F17: does a rule block the change? */
  blocks(rule: DiagramRule) {
    return (rule.mode ?? this.mode) === 'blocking';
  }
  async checkChange(
    before: VModel,
    after: VModel,
  ): Promise<{ allowed: boolean; issues: DiagramIssue[] }> {
    const b = await this.validate(before),
      a = await this.validate(after);
    const key = (i: DiagramIssue) => `${i.rule}|${i.target}|${i.message}`;
    const old = new Set(b.issues.map(key));
    const fresh = a.issues.filter((i) => !old.has(key(i)));
    const blocking = fresh.filter((i) => {
      const r = this.rules.find((x) => x.id === i.rule);
      return r && this.blocks(r) && i.severity === 'error';
    });
    if (blocking.length) this.emit({ type: 'blocked', issues: blocking });
    return { allowed: blocking.length === 0, issues: fresh };
  }
  /** F20 should validation run for this trigger? */
  shouldRun(trigger: 'change' | 'debounce' | 'manual' | 'save') {
    return this.timing === 'change'
      ? trigger === 'change' || trigger === 'manual'
      : this.timing === 'debounced'
        ? trigger === 'debounce' || trigger === 'manual'
        : this.timing === 'save'
          ? trigger === 'save' || trigger === 'manual'
          : trigger === 'manual';
  }
  /** F27 rerun only element-scoped rules for the changed ids; graph rules always rerun. */
  async revalidate(
    m: VModel,
    changed: readonly string[],
  ): Promise<{ ran: string[]; issues: DiagramIssue[] }> {
    const ran: string[] = [],
      issues: DiagramIssue[] = [];
    for (const r of this.rules) {
      if (this.disabled.has(r.id)) continue;
      const elementOnly = r.scope === 'element';
      const sub = elementOnly
        ? { ...m, nodes: m.nodes.filter((n) => changed.includes(n.id)) }
        : m;
      if (elementOnly && sub.nodes.length === 0) continue;
      ran.push(r.id);
      for (const i of await r.check(sub))
        issues.push({
          ...i,
          rule: r.id,
          severity: r.severity ?? 'error',
          message: this.message(r, i.message),
        });
    }
    return { ran, issues };
  }
  get lastCounts() {
    return this.last;
  }
}
/** F14 marker description for an element. */
export function diagramIssueMarker(
  issues: readonly DiagramIssue[],
  target: string,
) {
  const mine = issues.filter((i) => i.target === target);
  if (!mine.length) return null;
  const order: DiagramSeverity[] = ['error', 'warning', 'info'];
  return {
    severity: order.find((s) => mine.some((i) => i.severity === s))!,
    badge: mine.length,
    tooltip: mine.map((i) => i.message).join('\n'),
  };
}
/** F19 group issues for a panel. */
export const diagramGroupIssues = (
  issues: readonly DiagramIssue[],
  by: 'severity' | 'rule',
) =>
  Object.entries(
    issues.reduce<Record<string, DiagramIssue[]>>((a, i) => {
      (a[i[by]] ??= []).push(i);
      return a;
    }, {}),
  ).map(([key, items]) => ({ key, items }));
/** F26 strict or lenient loading of a document. */
export async function diagramLoadValidated(
  doc: VModel,
  v: DiagramValidator,
  mode: 'strict' | 'lenient',
) {
  const report = await v.validate(doc);
  return mode === 'strict' && !report.valid
    ? { loaded: false as const, report }
    : { loaded: true as const, model: doc, report };
}
