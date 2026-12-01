import type { Example } from '../../lib/examples';
import {
  actionButton,
  coreSources,
  createDemoTree,
  createServer,
  mountTree,
  type DataChangeEvent,
  type DemoNode,
} from '../../lib/tree-demo';

const code = `import { TreeData } from '@warlockcode/warui-core';

const tree = new TreeData({ getKey: (n) => n.id, nodeHasChildren: (n) => n.folder });

tree.on('dataChange', ({ cause, diff }) => {
  // cause: 'snapshot' | 'api' | 'observable' | 'lazyLoad'
  // diff: { added, removed, updated } with changedFields on updated entries
  console.log(cause, JSON.stringify(diff));
});

tree.setSnapshot(items);`;

const example: Example = {
  featureId: 'TREE-A01-F16',
  title: 'Data change event inspection',
  description:
    'The dataChange event carries a serialisable diff with its cause, so apps can audit, undo or sync only the changed nodes.',
  expectedBehavior:
    "Each event shows a cause ('snapshot' | 'api' | 'observable' | 'lazyLoad') and its added, removed and updated arrays. Updated entries list the changed field names.",
  status: 'experimental',
  api: [
    {
      kind: 'event',
      name: 'dataChange',
      type: 'DataChangeEvent<T>',
      description: 'Fires after the model and the state listeners were updated.',
    },
    {
      kind: 'property',
      name: 'dataChange.cause',
      type: "'snapshot' | 'api' | 'observable' | 'lazyLoad'",
      description: 'Always present.',
    },
    {
      kind: 'property',
      name: 'dataChange.diff',
      type: 'DataDiff<T>',
      description:
        'added, removed and updated entries. Updated entries include changedFields when computable.',
    },
  ],
  controls: [
    {
      name: 'cause',
      label: 'Filter by cause',
      type: 'select',
      default: 'all',
      options: [
        { value: 'all', label: 'All' },
        { value: 'snapshot', label: 'snapshot' },
        { value: 'api', label: 'api' },
        { value: 'observable', label: 'observable' },
        { value: 'lazyLoad', label: 'lazyLoad' },
      ],
    },
  ],
  sources: coreSources(code),
  render(target, values) {
    target.replaceChildren();
    const server = createServer();
    const tree = createDemoTree(server, { latency: 200, failureRate: 0 });

    const toolbar = document.createElement('div');
    const layout = document.createElement('div');
    layout.style.display = 'grid';
    layout.style.gridTemplateColumns = '1fr 1fr';
    layout.style.gap = '1rem';
    const treeHost = document.createElement('div');
    const pre = document.createElement('pre');
    const out = document.createElement('code');
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', 'dataChange events');
    pre.style.maxHeight = '24rem';
    pre.style.overflow = 'auto';
    pre.append(out);
    layout.append(treeHost, pre);
    target.append(toolbar, layout);

    const events: DataChangeEvent<DemoNode>[] = [];
    const show = (): void => {
      const cause = String(values.cause ?? 'all');
      const shown = events.filter((e) => cause === 'all' || e.cause === cause);
      out.textContent = shown.length
        ? JSON.stringify(shown, null, 2)
        : 'No events yet.';
    };
    tree.on('dataChange', (event) => {
      events.unshift(event);
      show();
    });

    const variant = (prefix: string, n: number): DemoNode[] => [
      ...server
        .read('root')
        .map((r, i) => (i === 0 ? { ...r, name: `${r.name} v${n}` } : r)),
      { id: `${prefix}-${n}`, name: `${prefix}-${n}`, folder: false },
    ];

    let snapshots = 0;
    let observed = 0;
    let phase = 0;
    let seq = 0;
    let current: DemoNode | undefined;
    const listeners = new Set<(items: readonly DemoNode[]) => void>();
    tree.connect({
      subscribe: (observer) => {
        listeners.add(observer.next);
        return () => {
          listeners.delete(observer.next);
        };
      },
    });

    toolbar.append(
      actionButton('Snapshot replace', () => {
        snapshots++;
        tree.setSnapshot(variant('snap', snapshots));
      }),
      actionButton('Imperative change', () => {
        switch (phase++ % 3) {
          case 0:
            current = { id: `api-${++seq}`, name: `api-${seq}`, folder: false };
            tree.add(current);
            break;
          case 1:
            if (current) {
              current = { ...current, name: `${current.name} (edited)` };
              tree.update(current);
            }
            break;
          default:
            if (current) tree.remove(current.id);
            current = undefined;
        }
      }),
      actionButton('Observable emission', () => {
        observed++;
        const items = variant('obs', observed);
        listeners.forEach((next) => next(items));
      }),
    );

    mountTree(treeHost, tree, 'Files');
    tree.setSnapshot(server.read('root'));
    show();
  },
};

export default example;