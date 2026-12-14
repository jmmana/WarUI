import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-tree-grid',
  names: {
    html: 'war-tree-grid',
    react: 'WarTreeGrid',
    angular: 'war-tree-grid-angular',
    vue: 'WarTreeGrid',
    blazor: 'WarTreeGrid',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type TreeGridElement = HTMLElement &
  Record<string, unknown> & {
    expandRow(id: string): unknown;
    collapseRow(id: string): unknown;
    expandAll?(): unknown;
    collapseAll?(): unknown;
    getExpansionState(): unknown;
    applyTransaction(tx: unknown): unknown;
    model: { nodes: Map<string, unknown>; expanded: Set<string> };
  };

export interface TreeScenario {
  attributes?: readonly Attribute[];
  data?: readonly unknown[];
  props?: Record<string, unknown>;
  actions?: Record<string, (element: TreeGridElement) => void>;
  events?: readonly string[];
  state?: (element: TreeGridElement) => string;
}

/** Region, office and employee tree with a numeric salary column. */
export const treeOrg = [
  {
    id: 'r1',
    name: 'East',
    salary: 0,
    children: [
      {
        id: 'o1',
        name: 'Office B',
        salary: 5,
        children: [
          { id: 'e1', name: 'Zed', salary: 30 },
          { id: 'e2', name: 'Amy', salary: 10 },
          { id: 'e3', name: 'Bob', salary: 20 },
        ],
      },
      {
        id: 'o2',
        name: 'Office A',
        salary: 9,
        children: [
          { id: 'e4', name: 'Cat', salary: 15 },
          { id: 'e5', name: 'Dan', salary: 5 },
        ],
      },
    ],
  },
  {
    id: 'r2',
    name: 'West',
    salary: 1,
    children: [
      {
        id: 'o3',
        name: 'Office C',
        salary: 2,
        children: [{ id: 'e6', name: 'Eve', salary: 7 }],
      },
    ],
  },
];
export const treeOrgColumns = [
  { field: 'name' },
  { field: 'salary', type: 'number' },
];

/** Name and salary are editable; the id column is read-only. */
export const treeEditColumns = [
  { field: 'name', editable: true },
  {
    field: 'salary',
    type: 'number',
    editable: true,
    editorParams: { min: 0, max: 100 },
  },
  { field: 'id', header: 'ID' },
];

export const treeCatalog = [
  {
    id: 'hw',
    name: 'Hardware',
    children: [
      {
        id: 'hw-cpu',
        name: 'Processors',
        children: [
          { id: 'hw-cpu-1', name: 'Core i7' },
          { id: 'hw-cpu-2', name: 'Ryzen 9' },
        ],
      },
      {
        id: 'hw-mem',
        name: 'Memory',
        children: [{ id: 'hw-mem-1', name: 'DDR5 32 GB' }],
      },
    ],
  },
  {
    id: 'sw',
    name: 'Software',
    children: [{ id: 'sw-os', name: 'Operating systems' }],
  },
  { id: 'misc', name: 'Miscellaneous' },
];

export const treeFlatData = [
  { id: 'root', parentId: null, name: 'Company' },
  { id: 'eng', parentId: 'root', name: 'Engineering' },
  { id: 'web', parentId: 'eng', name: 'Web team' },
  { id: 'ops', parentId: 'eng', name: 'Operations' },
  { id: 'fin', parentId: 'root', name: 'Finance' },
];

export const treePathData = [
  { name: 'Button.tsx', path: 'src/components/Button.tsx' },
  { name: 'Card.tsx', path: 'src/components/Card.tsx' },
  { name: 'index.ts', path: 'src/index.ts' },
  { name: 'README.md', path: 'README.md' },
];

/** A generated tree for size demos: `width` children per node, `depth` levels. */
export function treeGenerate(
  width: number,
  depth: number,
  prefix = 'n',
): unknown[] {
  const make = (level: number, path: string): unknown[] =>
    Array.from({ length: width }, (_, i) => {
      const id = `${path}${i + 1}`;
      return level < depth
        ? { id, name: `Node ${id}`, children: make(level + 1, `${id}.`) }
        : { id, name: `Node ${id}` };
    });
  return make(1, `${prefix}`);
}

const EVENTS = [
  'war-data-bound',
  'war-row-expand',
  'war-row-collapse',
  'war-expansion-state-change',
  'war-children-loaded',
  'war-children-load-error',
  'war-data-error',
  'war-transaction-applied',
];

/** One live war-tree-grid with controls, state and an event log. */
export function treeGridDemo(
  id: string,
  title: string,
  description: string,
  scenario: TreeScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      ([['label', title], ...(scenario.attributes ?? [])] as Attribute[]).map(
        (a) => [a[0], a],
      ),
    ).values(),
  ];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as TreeGridElement;
        Object.assign(
          element,
          {
            data: structuredClone(scenario.data ?? treeCatalog),
            defaultExpandDepth: 1,
          },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `rows: ${element.model.nodes.size}, expanded: ${[...element.model.expanded].join(', ')}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (_k, v: unknown) =>
                typeof v === 'object' && v !== null && 'row' in v
                  ? undefined
                  : v,
            );
            log.textContent = [
              `${name} ${detail ?? ''}`,
              ...log.textContent.split('\n').filter(Boolean),
            ]
              .slice(0, 4)
              .join('\n');
            setTimeout(refresh);
          });
        const row = doc.createElement('div');
        for (const [text, run] of Object.entries(scenario.actions ?? {})) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            run(element);
            setTimeout(refresh);
          });
          row.append(button);
        }
        target.append(element, row, state, log);
        refresh();
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
