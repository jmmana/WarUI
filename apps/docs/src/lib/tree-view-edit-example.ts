import type { WarTreeItem, WarTreeView } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { renderTreeView, treeViewSources } from './tree-view-example.js';

type Values = Readonly<Record<string, string | boolean | number>>;

interface EditExample {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  /** What the sources set, besides `editable`. */
  script?: string;
  controls?: readonly Control[];
  /** The properties for the values of the controls. */
  properties?: (values: Values) => Partial<WarTreeView>;
  items?: () => WarTreeItem[];
  /** Buttons above the tree. */
  actions?: Readonly<Record<string, (tree: WarTreeView) => unknown>>;
}

/** A project outline: folders, dotted names and a system node. */
export const getEditItems = (): WarTreeItem[] => [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'app', label: 'app.component.ts' },
      { id: 'main', label: 'main.ts' },
      { id: 'ignore', label: '.gitignore' },
      { id: 'lock', label: 'package-lock.json', system: true },
    ],
  },
  {
    id: 'docs',
    label: 'Documentation',
    children: [{ id: 'guide', label: 'Guide.md' }],
  },
];

/** A select control whose values are also its labels. */
export function createChoice(
  name: string,
  label: string,
  values: readonly string[],
): Control {
  return {
    name,
    label,
    type: 'select',
    default: values[0]!,
    options: values.map((value) => ({ value, label: value })),
  };
}

const EVENTS = [
  'edit-start',
  'edit-value-change',
  'edit-commit',
  'edit-cancel',
  'edit-end',
  'edit-refused',
  'validation-change',
  'persist-error',
  'new-node-cancel',
];

/** The last events of the tree, newest first. */
function renderEventLog(tree: WarTreeView): HTMLElement {
  const log = tree.ownerDocument.createElement('ol');
  log.setAttribute('aria-label', 'Events');
  for (const name of EVENTS)
    tree.addEventListener(`war-${name}`, (event) => {
      const { detail } = event as CustomEvent<Record<string, unknown>>;
      const line = tree.ownerDocument.createElement('li');
      const extra = detail.reason ?? detail.value ?? detail.cause ?? '';
      line.textContent = `${name} ${String(detail.nodeId)} ${String(extra)}`;
      log.prepend(line);
      while (log.children.length > 8) log.lastElementChild!.remove();
    });
  return log;
}

/** One live example of renaming, with its sources and event log. */
export function createEditExample(config: EditExample): Example {
  return {
    featureId: config.featureId,
    title: config.title,
    description: config.description,
    expectedBehavior: config.expectedBehavior,
    element: 'war-tree-view',
    status: 'stable',
    controls: config.controls ?? [],
    sources: treeViewSources(
      ' editable',
      `tree.items = items;${config.script ? `\n  ${config.script}` : ''}`,
    ),
    async render(target, values) {
      const tree = await renderTreeView(target, {
        editable: true,
        items: (config.items ?? getEditItems)(),
        defaultExpandedKeys: ['src', 'docs'],
        ...config.properties?.(values),
      });
      const bar = target.ownerDocument.createElement('p');
      for (const [text, run] of Object.entries(config.actions ?? {})) {
        const button = target.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', () => void run(tree));
        bar.append(button, ' ');
      }
      if (config.actions) target.prepend(bar);
      target.append(renderEventLog(tree));
    },
  };
}
