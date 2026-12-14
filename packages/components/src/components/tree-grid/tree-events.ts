/**
 * Unified event and lifecycle contract (A14-F10). Every adapter exposes the
 * same seven canonical events with the same payloads; only the binding syntax
 * differs. `treeEventInspector` listens to a grid and reports each canonical
 * event with its adapter-specific name, a normalised source and the payload.
 */
export type TreeEventSource = 'user' | 'api';

export interface TreeCanonicalEvent {
  /** The canonical name: ready, nodeToggle, selectionChange, ... */
  name: string;
  /** DOM events of the element that map to it. */
  dom: readonly string[];
  /** Documented payload keys. */
  payload: readonly string[];
  description: string;
}

/** The documented contract: names, DOM events and payload schema. */
export const TREE_EVENT_CONTRACT: readonly TreeCanonicalEvent[] = [
  {
    name: 'ready',
    dom: ['war-ready'],
    payload: ['rows', 'source'],
    description: 'After the first render.',
  },
  {
    name: 'nodeToggle',
    dom: ['war-row-expand', 'war-row-collapse'],
    payload: ['rowId', 'expanded', 'source'],
    description: 'A node was expanded or collapsed.',
  },
  {
    name: 'selectionChange',
    dom: ['war-selection-changed'],
    payload: ['added', 'removed', 'source'],
    description: 'The selected rows changed.',
  },
  {
    name: 'sortChange',
    dom: ['war-sort-changed'],
    payload: ['sortModel', 'previous', 'source'],
    description: 'The sort model changed.',
  },
  {
    name: 'cellFocus',
    dom: ['war-cell-focus'],
    payload: ['rowId', 'colId', 'source'],
    description: 'Focus moved to a cell.',
  },
  {
    name: 'rowsLoaded',
    dom: ['war-data-bound', 'war-children-loaded'],
    payload: ['count', 'id', 'source'],
    description: 'Data was bound or children were loaded.',
  },
  {
    name: 'destroy',
    dom: ['war-destroy'],
    payload: ['source'],
    description: 'The grid was removed.',
  },
];

/**
 * The order in which one interaction emits its events. Documented and tested:
 * before-events first, then the state change, then the canonical event.
 */
export const TREE_EVENT_ORDER: Readonly<Record<string, readonly string[]>> = {
  toggle: [
    'war-before-row-expand',
    'war-row-expand',
    'war-expansion-state-change',
  ],
  select: ['war-selection-changing', 'war-selection-changed'],
  sort: ['war-sort-changing', 'war-sort-changed'],
};

export type TreeFramework = 'html' | 'react' | 'angular' | 'vue' | 'svelte';

const pascal = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The binding name of a canonical event in one framework. */
export function treeAdapterEventName(
  canonical: string,
  framework: TreeFramework,
): string {
  switch (framework) {
    case 'html':
      return `war-${kebab(canonical)}`;
    case 'react':
      return `on${pascal(canonical)}`;
    case 'angular':
      return `(${canonical})`;
    case 'vue':
      return `@${kebab(canonical)}`;
    case 'svelte':
      return `on${canonical.toLowerCase()}`;
  }
}

export interface TreeNormalizedEvent {
  canonical: string;
  domName: string;
  source: TreeEventSource;
  detail: Record<string, unknown>;
}

/** Maps a DOM event to its canonical form; undefined for non-contract events. */
export function treeNormalizeEvent(
  event: Event,
): TreeNormalizedEvent | undefined {
  const entry = TREE_EVENT_CONTRACT.find((e) => e.dom.includes(event.type));
  if (!entry) return undefined;
  const raw = ((event as CustomEvent).detail ?? {}) as Record<string, unknown>;
  const source: TreeEventSource =
    raw['source'] === 'api' || raw['source'] === undefined ? 'api' : 'user';
  const detail: Record<string, unknown> = { ...raw, source };
  if (entry.name === 'nodeToggle')
    detail['expanded'] = event.type === 'war-row-expand';
  return { canonical: entry.name, domName: event.type, source, detail };
}

export interface TreeEventRecord extends TreeNormalizedEvent {
  seq: number;
  adapterName: string;
}

export interface TreeEventInspector {
  readonly log: readonly TreeEventRecord[];
  paused: boolean;
  filter: string | undefined;
  setFramework(framework: TreeFramework): void;
  dispose(): void;
}

/** Records canonical events of a grid for an inspector panel. */
export function treeEventInspector(
  target: EventTarget,
  framework: TreeFramework = 'html',
): TreeEventInspector {
  const log: TreeEventRecord[] = [];
  let fw = framework;
  let seq = 0;
  const handler: EventListener = (e) => {
    if (api.paused) return;
    const n = treeNormalizeEvent(e);
    if (!n || (api.filter && n.canonical !== api.filter)) return;
    log.push({
      ...n,
      seq: ++seq,
      adapterName: treeAdapterEventName(n.canonical, fw),
    });
  };
  const names = TREE_EVENT_CONTRACT.flatMap((c) => c.dom);
  for (const n of names) target.addEventListener(n, handler);
  const api: TreeEventInspector = {
    log,
    paused: false,
    filter: undefined,
    setFramework(next) {
      fw = next;
    },
    dispose() {
      for (const n of names) target.removeEventListener(n, handler);
    },
  };
  return api;
}
