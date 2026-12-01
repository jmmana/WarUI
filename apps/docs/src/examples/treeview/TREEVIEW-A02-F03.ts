import { TreeModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  createStatus,
  folderLoader,
  mountTree,
  type FolderItem,
} from '../../lib/tree-demo.js';

const source = `const tree = new TreeModel(roots, {
  children: 'children',
  label: 'name',
  hasChildren: () => true,
  loadChildren,
  loadingDelay: 150, // no indicator for loads faster than this
  onAnnounce: (text) => liveRegion.textContent = text,
  messages: { loading: (label) => \`Loading children of \${label}\` },
});
tree.getNodeLoadState('0'); // 'idle' | 'loading' | 'loaded' | 'error' | 'cancelled'`;

export default {
  featureId: 'TREEVIEW-A02-F03',
  title: 'Per-node loading indicator and busy state',
  description:
    'Each loading node shows its own indicator and aria-busy while the rest of the tree stays interactive.',
  expectedBehavior:
    'Expanding a node shows an indicator on that node only, as an expander icon, a placeholder row or both. Several nodes can load at once. Loads faster than the delay show no indicator. A live region announces loading and completion.',
  status: 'experimental',
  controls: [
    {
      type: 'select',
      name: 'position',
      label: 'Indicator position',
      default: 'expander',
      options: [
        { value: 'expander', label: 'expander' },
        { value: 'placeholder-row', label: 'placeholder-row' },
        { value: 'both', label: 'both' },
      ],
    },
    {
      type: 'number',
      name: 'delay',
      label: 'loadingDelay (ms)',
      default: 150,
      min: 0,
      max: 500,
    },
    {
      type: 'number',
      name: 'latency',
      label: 'Simulated latency (ms)',
      default: 2000,
      min: 0,
      max: 3000,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'getNodeLoadState',
      type: '(id: string) => TreeLoadState',
      description: 'Returns idle, loading, loaded, error or cancelled for a node.',
    },
    {
      kind: 'Property',
      name: 'loadState (row property)',
      type: 'TreeLoadState',
      description: 'The load state of each row, with loading and indicatorVisible.',
    },
    {
      kind: 'Option',
      name: 'loadingDelay',
      type: 'number',
      description: 'Milliseconds a load must last before the indicator shows.',
    },
    {
      kind: 'Option',
      name: 'loadingIndicatorPosition',
      type: "'expander' | 'placeholder-row' | 'both'",
      description:
        'A rendering choice of this demo: the model reports indicatorVisible, the renderer decides where to show it.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const settings = { latency: Number(values.latency), count: 4 };
    const position =
      values.position === 'placeholder-row' || values.position === 'both'
        ? values.position
        : 'expander';
    const status = createStatus(doc, 'Announcements');
    const holder = doc.createElement('div');

    const build = (): void => {
      status.set('');
      const roots: FolderItem[] = Array.from({ length: 6 }, (_, i) => ({
        id: String(i + 1),
        name: `Slow folder ${i + 1}`,
        depth: 1,
      }));
      const model = new TreeModel<FolderItem>(roots, {
        children: 'children',
        label: 'name',
        hasChildren: (item) => item.depth < 2,
        loadChildren: folderLoader(settings, () => undefined),
        loadingDelay: Number(values.delay),
        onAnnounce: status.set,
      });
      const view = mountTree(doc, model, {
        label: 'Slow folders',
        indicator: position,
      });
      holder.replaceChildren(view.element);
      view.refresh();
    };

    target.append(action(doc, 'Reset tree', build), holder, status.element);
    build();
  },
} satisfies Example;