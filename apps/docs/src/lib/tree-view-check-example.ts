import type { WarTreeItem, WarTreeView } from '@warlockcode/warui';
import { check, choice } from './element-example.js';
import type { Control, Example } from './examples.js';
import { treeViewSources } from './tree-view-example.js';

export { check, choice };

/** A folder with its files. */
export const createBranch = (
  id: string,
  children: (string | WarTreeItem)[],
  extra: WarTreeItem = {},
): WarTreeItem => ({
  id,
  label: id,
  ...extra,
  children: children.map((child) =>
    typeof child === 'string' ? { id: child, label: child } : child,
  ),
});

export const PERMISSIONS: WarTreeItem[] = [
  createBranch('Users', [
    'View users',
    'Edit users',
    createBranch('Roles', ['View roles', 'Edit roles']),
  ]),
  createBranch('Reports', ['View reports', 'Export reports']),
  createBranch('Settings', ['Billing', 'Security']),
];

export interface CheckTree {
  tree: WarTreeView;
  /** Adds a line to the event log. */
  addLine(text: string): void;
  /** Adds a button above the tree. */
  addButton(label: string, press: () => unknown): void;
  /** A panel redrawn after every event of the tree. */
  addPanel(label: string, getText: () => unknown): void;
}

/** A checkable tree with every node open, a toolbar, panels and a log. */
export async function renderCheckTree(
  target: HTMLElement,
  properties: Partial<WarTreeView>,
): Promise<CheckTree> {
  await import('@warlockcode/warui/components/tree-view/war-tree-view');
  const document = target.ownerDocument;
  const tree = document.createElement('war-tree-view');
  Object.assign(tree, {
    items: PERMISSIONS,
    checkboxes: true,
    defaultExpandDepth: 5,
    ...properties,
  });
  const toolbar = document.createElement('div');
  const panels = document.createElement('div');
  const log = document.createElement('ol');
  log.setAttribute('aria-live', 'polite');
  log.setAttribute('aria-label', 'Event log');
  const redraws: (() => Promise<void>)[] = [];
  const redraw = () => redraws.forEach((draw) => void draw());
  const addLine = (text: string) => {
    log.append(
      Object.assign(document.createElement('li'), { textContent: text }),
    );
    while (log.children.length > 6) log.firstChild?.remove();
  };
  tree.addEventListener('war-check-change', (event) => {
    const { key, action, source, checkedKeys } = (
      event as CustomEvent<Record<string, unknown> & { checkedKeys: string[] }>
    ).detail;
    addLine(
      `${String(action)} ${String(key ?? 'many')} (${String(source)}): ` +
        (checkedKeys.join(', ') || 'nothing'),
    );
    redraw();
  });
  tree.addEventListener('war-selection-change', redraw);
  target.replaceChildren(toolbar, tree, panels, log);
  await tree.updateComplete;
  return {
    tree,
    addLine,
    addButton(label, press) {
      const button = document.createElement('button');
      Object.assign(button, { type: 'button', textContent: label });
      button.addEventListener('click', () => {
        void Promise.resolve(press()).then(redraw);
      });
      toolbar.append(button);
    },
    addPanel(label, getText) {
      const panel = panels.appendChild(document.createElement('p'));
      const draw = async () => {
        await tree.updateComplete;
        panel.textContent = `${label}: ${String((await getText()) || 'nothing')}`;
      };
      redraws.push(draw);
      void draw();
    },
  };
}

/** The frame every check example shares. */
export function createCheckExample(
  featureId: string,
  title: string,
  description: string,
  expectedBehavior: string,
  controls: readonly Control[],
  render: Example['render'],
  attributes = ' checkboxes',
): Example {
  return {
    featureId,
    title,
    description,
    expectedBehavior,
    element: 'war-tree-view',
    status: 'stable',
    controls,
    sources: treeViewSources(attributes),
    render,
  };
}
