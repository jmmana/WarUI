import { TreeModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  createLog,
  folderLoader,
  mountTree,
  type FolderItem,
} from '../../lib/tree-demo.js';

const source = `const tree = new TreeModel(roots, {
  children: 'children',
  label: 'name',
  hasChildren: (folder) => folder.depth < 3,
  // Called once, on the first expansion of a node.
  loadChildren: (folder, signal, { node, depth }) =>
    fetchFolders(folder.id, { signal }),
});
tree.expand('0'); // loads; collapsing and expanding again reuses the children`;

export default {
  featureId: 'TREEVIEW-A02-F01',
  title: 'Promise-based on-demand child loading',
  description:
    'Children are fetched only when a node is expanded for the first time.',
  expectedBehavior:
    'Expanding a root folder calls loadChildren exactly once for that node. When the Promise resolves, the children render beneath it. Collapsing and re-expanding does not call the loader again. The request log lists each loader call.',
  status: 'experimental',
  controls: [
    {
      type: 'number',
      name: 'latency',
      label: 'Simulated latency (ms)',
      default: 800,
      min: 0,
      max: 3000,
    },
    {
      type: 'number',
      name: 'count',
      label: 'Children per node',
      default: 5,
      min: 0,
      max: 50,
    },
    {
      type: 'number',
      name: 'depth',
      label: 'Max depth',
      default: 3,
      min: 1,
      max: 6,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'loadChildren',
      type: '(item, signal, context) => Promise<T[]>',
      description:
        'Loads the children of a node on its first expansion. The context has the node, its depth and an AbortSignal.',
    },
    {
      kind: 'Option',
      name: 'nodes',
      type: 'TreeNode<T>[]',
      description: 'The nodes of the tree. Loaded children are inserted under their parent in the order returned.',
    },
    {
      kind: 'Method',
      name: 'expand / collapse',
      type: '(id: string) => void',
      description: 'Expands or collapses a node. The first expansion of a lazy node loads it.',
    },
    {
      kind: 'Event',
      name: 'nodeExpand / childrenLoaded',
      description:
        'Not a DOM event yet: observe them with TreeModel.onChange and getNodeLoadState.',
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
    const settings = {
      latency: Number(values.latency),
      count: Number(values.count),
      maxDepth: Number(values.depth),
    };
    const log = createLog(doc, 'Request log');
    const holder = doc.createElement('div');
    const heading = doc.createElement('h3');
    heading.textContent = 'Request log';

    const build = (): void => {
      log.clear();
      const roots: FolderItem[] = Array.from({ length: 5 }, (_, i) => ({
        id: String(i + 1),
        name: `Root folder ${i + 1}`,
        depth: 1,
      }));
      const model = new TreeModel<FolderItem>(roots, {
        children: 'children',
        label: 'name',
        hasChildren: (item) => item.depth < settings.maxDepth,
        loadChildren: folderLoader(settings, log.add),
      });
      const view = mountTree(doc, model, { label: 'File share' });
      holder.replaceChildren(view.element);
      view.refresh();
    };

    target.append(action(doc, 'Reset tree', build), holder, heading, log.element);
    build();
  },
} satisfies Example;