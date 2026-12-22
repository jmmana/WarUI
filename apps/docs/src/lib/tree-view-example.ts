import type { WarTreeItem, WarTreeView } from '@warlockcode/warui';
import type { Example } from './examples.js';

export const TREE_VIEW_FILES: WarTreeItem[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'Button.ts' },
          { id: 'dialog', label: 'Dialog.ts' },
        ],
      },
      { id: 'main', label: 'main.ts' },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    children: [
      { id: 'guide', label: 'Guía de inicio.md' },
      { id: 'secret', label: 'Internal notes.md', disabled: true },
    ],
  },
  { id: 'readme', label: 'README.md', href: '#readme' },
];

/** The same markup for every framework, with its own tag and data binding. */
export function treeViewSources(
  attributes = '',
  script = 'tree.items = items;',
): Example['sources'] {
  return {
    html: `<war-tree-view${attributes}></war-tree-view>\n<script type="module">\n  const tree = document.querySelector('war-tree-view');\n  ${script}\n</script>`,
    react: `<WarTreeView items={items}${attributes} />`,
    angular: `<war-tree-view-angular [items]="items"${attributes}></war-tree-view-angular>`,
    vue: `<WarTreeView :items="items"${attributes} />`,
    blazor: `<WarTreeView Items="items"${attributes} />`,
  };
}

/** Puts a tree and a line for its last event in `target`. */
export async function renderTreeView(
  target: HTMLElement,
  properties: Partial<WarTreeView>,
): Promise<WarTreeView> {
  await import('@warlockcode/warui/components/tree-view/war-tree-view');
  const document = target.ownerDocument;
  const tree = document.createElement('war-tree-view');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(tree, { items: TREE_VIEW_FILES, ...properties });
  const report = (text: string) => (output.textContent = text);
  tree.addEventListener('war-selection-change', (event) => {
    const { selectedKeys } = (event as CustomEvent<{ selectedKeys: string[] }>)
      .detail;
    report(`Selected: ${selectedKeys.join(', ') || 'nothing'}`);
  });
  tree.addEventListener('war-check-change', (event) => {
    const { checkedKeys } = (event as CustomEvent<{ checkedKeys: string[] }>)
      .detail;
    report(`Checked: ${checkedKeys.join(', ') || 'nothing'}`);
  });
  tree.addEventListener('war-node-move', (event) => {
    const move = (
      event as CustomEvent<{ key: string; parentKey: string | null }>
    ).detail;
    report(`Moved ${move.key} to ${move.parentKey ?? 'the top level'}`);
  });
  target.replaceChildren(tree, output);
  await tree.updateComplete;
  return tree;
}
