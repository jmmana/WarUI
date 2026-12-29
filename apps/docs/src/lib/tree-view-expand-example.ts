import type { WarTreeItem, WarTreeView } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { renderTreeView, treeViewSources } from './tree-view-example.js';

export type Values = Readonly<Record<string, string | boolean | number>>;

interface ExpandExample {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  /** What the sources set on the tree. */
  script?: string;
  controls?: readonly Control[];
  items?: () => WarTreeItem[];
  /** The properties for the values of the controls. */
  properties?: (values: Values) => Partial<WarTreeView>;
  /** Buttons above the tree; what one returns is written in the log. */
  actions?: (
    values: Values,
  ) => Readonly<Record<string, (tree: WarTreeView) => unknown>>;
  setup?: (
    tree: WarTreeView,
    values: Values,
    report: (text: string) => void,
  ) => void;
}

const EVENTS = [
  'before-expand',
  'expand',
  'before-collapse',
  'collapse',
  'expanded-change',
  'expand-transition-end',
  'search-expand',
  'restore',
  'stale-keys',
  'load-error',
];

/** A project with three levels. */
export const getProjectItems = (): WarTreeItem[] => [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'src/components',
        label: 'components',
        children: [
          { id: 'button', label: 'Button.ts' },
          { id: 'invoice', label: 'Invoice.ts' },
        ],
      },
      { id: 'main', label: 'main.ts' },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    children: [
      {
        id: 'guides',
        label: 'guides',
        children: [{ id: 'start', label: 'Getting started.md' }],
      },
    ],
  },
  { id: 'readme', label: 'README.md' },
];

/** A numbered tree: `counts` children at each level. */
export function getNumberedItems(
  counts: readonly number[],
  prefix = 'n',
): WarTreeItem[] {
  const [count, ...rest] = counts;
  return Array.from({ length: count! }, (_, at) => {
    const id = `${prefix}-${at}`;
    return rest.length
      ? { id, label: id, children: getNumberedItems(rest, id) }
      : { id, label: id };
  });
}

/** A list of keys typed with commas. */
export const parseKeys = (value: unknown): string[] =>
  String(value)
    .split(',')
    .map((key) => key.trim())
    .filter(Boolean);

/** One live example of opening and closing, with buttons and an event log. */
export function createExpandExample(config: ExpandExample): Example {
  return {
    featureId: config.featureId,
    title: config.title,
    description: config.description,
    expectedBehavior: config.expectedBehavior,
    element: 'war-tree-view',
    status: 'stable',
    controls: config.controls ?? [],
    sources: treeViewSources(
      '',
      `tree.items = items;${config.script ? `\n  ${config.script}` : ''}`,
    ),
    async render(target, values) {
      const document = target.ownerDocument;
      const tree = await renderTreeView(target, {
        items: (config.items ?? getProjectItems)(),
        ...config.properties?.(values),
      });
      const log = document.createElement('ol');
      log.setAttribute('aria-label', 'Events');
      const report = (text: string) => {
        const line = document.createElement('li');
        line.textContent = text;
        log.prepend(line);
        while (log.children.length > 8) log.lastElementChild!.remove();
      };
      for (const name of EVENTS)
        tree.addEventListener(`war-${name}`, (event) => {
          const { detail } = event as CustomEvent<Record<string, unknown>>;
          report(
            `${name} ${String(detail.key ?? '')} ${String(detail.reason ?? '')}`,
          );
        });
      const bar = document.createElement('p');
      const actions = config.actions?.(values) ?? {};
      for (const [text, run] of Object.entries(actions)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', () => {
          const result = run(tree);
          if (result !== undefined && !(result instanceof Promise))
            report(`${text}: ${JSON.stringify(result)}`);
        });
        bar.append(button, ' ');
      }
      target.prepend(bar);
      target.append(log);
      config.setup?.(tree, values, report);
    },
  };
}
