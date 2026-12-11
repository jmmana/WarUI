/** Diagram types, templates, connection rules and validation (DIAG-A16). */
export interface DiagramTypeShape {
  id: string;
  label: string;
  category: string;
}
export interface DiagramTypeDef {
  id: string;
  label: string;
  shapes: DiagramTypeShape[];
  /** Allowed connections: source shape -> target shapes (missing key = no rule, [] = none). */
  connections?: Record<string, string[]>;
  /** Max outgoing / incoming edges per shape. */
  limits?: Record<string, { out?: number; in?: number }>;
  layout: 'layered' | 'tree' | 'radial' | 'force' | 'grid' | 'columns';
  edgeKinds?: string[];
  notations?: string[];
  version: number;
  extends?: string;
  validators?: ((m: DiagramTypeModel) => DiagramTypeIssue[])[];
}
export interface DiagramTypeModel {
  type: string;
  nodes: {
    id: string;
    shape: string;
    text?: string;
    parentId?: string | null;
    props?: Record<string, unknown>;
  }[];
  edges: {
    id: string;
    from: string;
    to: string;
    kind?: string;
    label?: string;
  }[];
}
export interface DiagramTypeIssue {
  severity: 'error' | 'warning' | 'info';
  rule: string;
  message: string;
  id?: string;
}

const sh = (
  category: string,
  ...items: [string, string][]
): DiagramTypeShape[] => items.map(([id, label]) => ({ id, label, category }));
export const DIAGRAM_BUILTIN_TYPES: Record<string, DiagramTypeDef> = {
  flowchart: {
    id: 'flowchart',
    label: 'Flowchart',
    layout: 'layered',
    version: 1,
    edgeKinds: ['flow'],
    shapes: [
      ...sh(
        'Flow',
        ['terminator', 'Terminator'],
        ['process', 'Process'],
        ['decision', 'Decision'],
        ['io', 'Input/Output'],
        ['document', 'Document'],
        ['predefined', 'Predefined process'],
        ['connector', 'Connector'],
      ),
    ],
    limits: { terminator: { out: 1 }, decision: { out: 3 } },
    validators: [
      (m) =>
        m.nodes.filter((n) => n.shape === 'terminator').length < 2
          ? [
              {
                severity: 'warning',
                rule: 'start-end',
                message: 'A flowchart needs a start and an end terminator',
              },
            ]
          : [],
    ],
  },
  orgchart: {
    id: 'orgchart',
    label: 'Org chart',
    layout: 'tree',
    version: 1,
    edgeKinds: ['reports-to'],
    shapes: sh('People', ['person', 'Person'], ['assistant', 'Assistant']),
    limits: { person: { in: 1 }, assistant: { in: 1 } },
  },
  mindmap: {
    id: 'mindmap',
    label: 'Mind map',
    layout: 'radial',
    version: 1,
    shapes: sh('Topics', ['central', 'Central topic'], ['topic', 'Topic']),
    limits: { topic: { in: 1 } },
  },
  state: {
    id: 'state',
    label: 'State machine',
    layout: 'layered',
    version: 1,
    edgeKinds: ['transition'],
    shapes: sh(
      'States',
      ['initial', 'Initial'],
      ['state', 'State'],
      ['composite', 'Composite state'],
      ['final', 'Final'],
    ),
    connections: {
      initial: ['state', 'composite'],
      state: ['state', 'composite', 'final'],
      composite: ['state', 'composite', 'final'],
      final: [],
    },
  },
  class: {
    id: 'class',
    label: 'Class diagram',
    layout: 'layered',
    version: 1,
    edgeKinds: ['inheritance', 'association', 'composition', 'dependency'],
    shapes: sh(
      'Types',
      ['class', 'Class'],
      ['interface', 'Interface'],
      ['enum', 'Enum'],
      ['abstract', 'Abstract class'],
    ),
    notations: ['symbols', 'words'],
  },
  er: {
    id: 'er',
    label: 'Entity relationship',
    layout: 'force',
    version: 1,
    edgeKinds: ['relationship'],
    shapes: sh('Data', ['entity', 'Entity']),
    notations: ['crows-foot', 'chen', 'min-max'],
    connections: { entity: ['entity'] },
  },
  bpmn: {
    id: 'bpmn',
    label: 'BPMN',
    layout: 'layered',
    version: 1,
    edgeKinds: ['sequence', 'message'],
    notations: ['color', 'monochrome'],
    shapes: [
      ...sh(
        'Events',
        ['startEvent', 'Start event'],
        ['intermediateEvent', 'Intermediate event'],
        ['endEvent', 'End event'],
      ),
      ...sh('Activities', ['task', 'Task'], ['subprocess', 'Subprocess']),
      ...sh(
        'Gateways',
        ['exclusiveGateway', 'Exclusive gateway'],
        ['parallelGateway', 'Parallel gateway'],
        ['inclusiveGateway', 'Inclusive gateway'],
      ),
      ...sh('Containers', ['pool', 'Pool'], ['lane', 'Lane']),
    ],
    connections: {
      startEvent: [
        'task',
        'subprocess',
        'exclusiveGateway',
        'parallelGateway',
        'inclusiveGateway',
        'intermediateEvent',
        'endEvent',
      ],
      endEvent: [],
    },
    limits: { startEvent: { in: 0 }, endEvent: { out: 0 } },
    validators: [
      (m) => {
        const issues: DiagramTypeIssue[] = [];
        const pool = new Map(m.nodes.map((n) => [n.id, n.parentId ?? '']));
        for (const e of m.edges)
          if (
            (e.kind ?? 'sequence') === 'sequence' &&
            pool.get(e.from) !== pool.get(e.to)
          )
            issues.push({
              severity: 'error',
              rule: 'sequence-within-pool',
              message: 'Sequence flows must stay within one pool',
              id: e.id,
            });
        return issues;
      },
    ],
  },
  sequence: {
    id: 'sequence',
    label: 'Sequence diagram',
    layout: 'grid',
    version: 1,
    edgeKinds: ['sync', 'async', 'return'],
    shapes: sh(
      'Participants',
      ['lifeline', 'Lifeline'],
      ['activation', 'Activation'],
    ).concat(sh('Fragments', ['alt', 'Alt'], ['loop', 'Loop'], ['opt', 'Opt'])),
  },
  activity: {
    id: 'activity',
    label: 'Activity diagram',
    layout: 'layered',
    version: 1,
    shapes: sh(
      'Nodes',
      ['action', 'Action'],
      ['initial', 'Initial'],
      ['final', 'Final'],
      ['decision', 'Decision'],
      ['merge', 'Merge'],
      ['fork', 'Fork'],
      ['join', 'Join'],
    ),
    validators: [
      (m) => {
        const f = m.nodes.filter((n) => n.shape === 'fork').length,
          j = m.nodes.filter((n) => n.shape === 'join').length;
        return f === j
          ? []
          : [
              {
                severity: 'warning',
                rule: 'fork-join',
                message: `${f} forks but ${j} joins`,
              },
            ];
      },
    ],
  },
  network: {
    id: 'network',
    label: 'Network',
    layout: 'force',
    version: 1,
    edgeKinds: ['ethernet', 'fiber', 'wireless', 'vpn'],
    shapes: sh(
      'Devices',
      ['router', 'Router'],
      ['switch', 'Switch'],
      ['firewall', 'Firewall'],
      ['server', 'Server'],
      ['cloud', 'Cloud'],
      ['client', 'Client'],
    ).concat(sh('Groups', ['subnet', 'Subnet'])),
  },
  kanban: {
    id: 'kanban',
    label: 'Kanban',
    layout: 'columns',
    version: 1,
    shapes: sh('Board', ['stage', 'Stage'], ['card', 'Card']),
    connections: { stage: [], card: [] },
  },
};

/** F01, F02 resolve a type (with inheritance, F21) and group its palette by category. */
export class DiagramTypeRegistry {
  private types = new Map<string, DiagramTypeDef>(
    Object.entries(DIAGRAM_BUILTIN_TYPES),
  );
  register(t: DiagramTypeDef) {
    this.types.set(t.id, t);
  }
  /** F21 derive a type from a base. */
  extend(
    base: string,
    patch: Partial<DiagramTypeDef> & { id: string },
  ): DiagramTypeDef | null {
    const b = this.get(base);
    if (!b) return null;
    const t: DiagramTypeDef = {
      ...b,
      ...patch,
      extends: base,
      shapes: [
        ...b.shapes.filter((s) => !patch.shapes?.some((p) => p.id === s.id)),
        ...(patch.shapes ?? []),
      ],
      connections: { ...b.connections, ...patch.connections },
      limits: { ...b.limits, ...patch.limits },
      validators: [...(b.validators ?? []), ...(patch.validators ?? [])],
    };
    this.types.set(t.id, t);
    return t;
  }
  get(id: string) {
    return this.types.get(id) ?? null;
  }
  get ids() {
    return [...this.types.keys()];
  }
  palette(id: string): { category: string; shapes: DiagramTypeShape[] }[] {
    const t = this.get(id);
    if (!t) return [];
    const m = new Map<string, DiagramTypeShape[]>();
    for (const s of t.shapes)
      (m.get(s.category) ?? m.set(s.category, []).get(s.category)!).push(s);
    return [...m].map(([category, shapes]) => ({ category, shapes }));
  }
  /** F04, F17 connection rules + validators. */
  canConnect(typeId: string, from: string, to: string): boolean {
    const rules = this.get(typeId)?.connections?.[from];
    return !rules || rules.includes(to);
  }
  validate(model: DiagramTypeModel): DiagramTypeIssue[] {
    const t = this.get(model.type);
    if (!t)
      return [
        {
          severity: 'error',
          rule: 'unknown-type',
          message: `Unknown diagram type ${model.type}`,
        },
      ];
    const issues: DiagramTypeIssue[] = [];
    const shape = new Map(model.nodes.map((n) => [n.id, n.shape]));
    for (const e of model.edges) {
      const a = shape.get(e.from),
        b = shape.get(e.to);
      if (a && b && !this.canConnect(t.id, a, b))
        issues.push({
          severity: 'error',
          rule: 'connection',
          message: `${a} cannot connect to ${b}`,
          id: e.id,
        });
    }
    for (const n of model.nodes) {
      const lim = t.limits?.[n.shape];
      if (!lim) continue;
      const out = model.edges.filter((e) => e.from === n.id).length,
        inn = model.edges.filter((e) => e.to === n.id).length;
      if (lim.out !== undefined && out > lim.out)
        issues.push({
          severity: 'error',
          rule: 'max-out',
          message: `${n.shape} allows ${lim.out} outgoing`,
          id: n.id,
        });
      if (lim.in !== undefined && inn > lim.in)
        issues.push({
          severity: 'error',
          rule: 'max-in',
          message: `${n.shape} allows ${lim.in} incoming`,
          id: n.id,
        });
    }
    for (const v of t.validators ?? []) issues.push(...v(model));
    return issues;
  }
}
/** F16 template gallery entries. */
export interface DiagramTemplate {
  id: string;
  type: string;
  title: string;
  description: string;
  starter: Pick<DiagramTypeModel, 'nodes' | 'edges'>;
}
export function diagramTemplateGallery(
  templates: readonly DiagramTemplate[],
  filter = '',
) {
  const q = filter.toLowerCase();
  return templates
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.type.includes(q) ||
        t.description.toLowerCase().includes(q),
    )
    .map((t) => ({
      id: t.id,
      type: t.type,
      title: t.title,
      description: t.description,
      nodeCount: t.starter.nodes.length,
    }));
}
/** F19 convert between types with a shape map; unmapped shapes are reported. */
const CONVERSIONS: Record<string, Record<string, string>> = {
  'flowchart>bpmn': {
    terminator: 'startEvent',
    process: 'task',
    decision: 'exclusiveGateway',
    io: 'task',
    document: 'task',
    predefined: 'subprocess',
    connector: 'intermediateEvent',
  },
  'orgchart>mindmap': { person: 'topic', assistant: 'topic' },
  'mindmap>orgchart': { central: 'person', topic: 'person' },
};
export function diagramConvertType(m: DiagramTypeModel, to: string) {
  const map = CONVERSIONS[`${m.type}>${to}`];
  if (!map)
    return { ok: false as const, error: `no mapping from ${m.type} to ${to}` };
  const lost: string[] = [];
  const nodes = m.nodes.map((n) => {
    const s = map[n.shape];
    if (!s) lost.push(n.id);
    return { ...n, shape: s ?? n.shape };
  });
  // Mark the final terminator as an end event.
  if (m.type === 'flowchart' && to === 'bpmn')
    for (const n of nodes)
      if (
        n.shape === 'startEvent' &&
        m.edges.some((e) => e.to === n.id) &&
        !m.edges.some((e) => e.from === n.id)
      )
        n.shape = 'endEvent';
  return { ok: true as const, model: { ...m, type: to, nodes }, lost };
}
/** F22 default layout for a type. */
export const diagramTypeDefaultLayout = (
  reg: DiagramTypeRegistry,
  type: string,
) => reg.get(type)?.layout ?? 'layered';
/** F23 serialize with type and schema version; load detects and upgrades. */
export function diagramSerializeTyped(
  m: DiagramTypeModel,
  reg: DiagramTypeRegistry,
) {
  return JSON.stringify({
    type: m.type,
    schema: reg.get(m.type)?.version ?? 1,
    nodes: m.nodes,
    edges: m.edges,
  });
}
export function diagramLoadTyped(
  json: string,
  reg: DiagramTypeRegistry,
  upgrades: Record<
    string,
    Record<number, (d: Record<string, unknown>) => Record<string, unknown>>
  > = {},
) {
  const d = JSON.parse(json) as { type: string; schema: number } & Record<
    string,
    unknown
  >;
  const t = reg.get(d.type);
  if (!t) return { ok: false as const, error: 'unknown-type' };
  let doc: Record<string, unknown> = d;
  for (let v = d.schema; v < t.version; v++)
    doc = { ...(upgrades[d.type]?.[v]?.(doc) ?? doc), schema: v + 1 };
  return {
    ok: true as const,
    model: {
      type: d.type,
      nodes: doc.nodes,
      edges: doc.edges,
    } as DiagramTypeModel,
    upgraded: t.version - d.schema,
  };
}
/** F24 type-specific navigation: follow the flow, hierarchy or states. */
export function diagramTypeNavigate(
  m: DiagramTypeModel,
  current: string,
  direction: 'next' | 'previous' | 'parent' | 'child',
): string | null {
  const next = (id: string) => m.edges.find((e) => e.from === id)?.to ?? null;
  const prev = (id: string) => m.edges.find((e) => e.to === id)?.from ?? null;
  return direction === 'next' || direction === 'child'
    ? next(current)
    : prev(current);
}
export function diagramTypeAnnounce(
  m: DiagramTypeModel,
  id: string,
  messages: Record<string, string> = {},
): string {
  const n = m.nodes.find((x) => x.id === id);
  if (!n) return '';
  const outs = m.edges.filter((e) => e.from === id).length;
  const word =
    m.type === 'orgchart'
      ? (messages.reports ?? 'direct reports')
      : m.type === 'state'
        ? (messages.transitions ?? 'transitions')
        : (messages.next ?? 'next steps');
  return `${n.text ?? n.id}, ${n.shape}, ${outs} ${word}`;
}
/** F25 structured summary following the type's conventions. */
export function diagramTypeSummary(
  m: DiagramTypeModel,
  format: 'text' | 'markdown' = 'text',
): string {
  const by = new Map(m.nodes.map((n) => [n.id, n]));
  const label = (id: string) => by.get(id)?.text ?? id;
  const lines: string[] = [];
  if (m.type === 'orgchart' || m.type === 'mindmap') {
    const walk = (id: string, d: number) => {
      lines.push(
        `${'  '.repeat(d)}${format === 'markdown' ? '- ' : ''}${label(id)}`,
      );
      m.edges.filter((e) => e.from === id).forEach((e) => walk(e.to, d + 1));
    };
    m.nodes
      .filter((n) => !m.edges.some((e) => e.to === n.id))
      .forEach((n) => walk(n.id, 0));
  } else if (m.type === 'er') {
    m.nodes.forEach((n) =>
      lines.push(`${format === 'markdown' ? '- ' : ''}Entity ${label(n.id)}`),
    );
    m.edges.forEach((e) =>
      lines.push(
        `${format === 'markdown' ? '- ' : ''}${label(e.from)} ${e.label ?? 'relates to'} ${label(e.to)}`,
      ),
    );
  } else {
    const order = m.nodes.filter((n) => !m.edges.some((e) => e.to === n.id));
    let i = 1;
    const seen = new Set<string>();
    const visit = (id: string) => {
      if (seen.has(id)) return;
      seen.add(id);
      lines.push(`${i++}. ${label(id)}`);
      m.edges.filter((e) => e.from === id).forEach((e) => visit(e.to));
    };
    order.forEach((n) => visit(n.id));
  }
  return (format === 'markdown' ? `## ${m.type}\n\n` : '') + lines.join('\n');
}
/** F26 locale resources with RTL awareness. */
export function diagramTypeLocalize(
  key: string,
  locale: string,
  resources: Record<string, Record<string, string>>,
  fallback = 'en',
): { text: string; dir: 'ltr' | 'rtl' } {
  const text = resources[locale]?.[key] ?? resources[fallback]?.[key] ?? key;
  return { text, dir: /^(ar|he|fa|ur)/.test(locale) ? 'rtl' : 'ltr' };
}
/** F18 alternate notation lookup (ER cardinality markers). */
export function diagramNotationMarker(
  notation: string,
  cardinality: 'one' | 'many' | 'zero-one' | 'zero-many',
): string {
  const table: Record<string, Record<string, string>> = {
    'crows-foot': {
      one: '||',
      many: '}|',
      'zero-one': '|o',
      'zero-many': '}o',
    },
    chen: { one: '1', many: 'N', 'zero-one': '0..1', 'zero-many': '0..N' },
    'min-max': {
      one: '(1,1)',
      many: '(1,N)',
      'zero-one': '(0,1)',
      'zero-many': '(0,N)',
    },
  };
  return table[notation]?.[cardinality] ?? '';
}
