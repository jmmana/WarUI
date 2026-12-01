import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { mountTree, TreeData, type TreeShape } from '../../lib/tree-demo.js';

const source = `import { TreeData } from '@warlockcode/warui-core';

const tree = new TreeData({ shape: 'hierarchical', data: folders });
// ...edit the tree, then save it in the shape your back end expects:
const flat = tree.exportData({ shape: 'flat' });      // [{ id, parentId, ... }]
const again = new TreeData(flat);                      // same structure and order
const withView = tree.exportData({ includeViewState: true });`;

interface Item {
  id: string;
  name: string;
  children?: Item[];
  hasChildren?: boolean;
}

export default {
  featureId: 'TREE-A01-F24',
  title: 'Export the current model in any shape',
  description:
    'exportData serializes the current model as hierarchical, flat or adjacency output, optionally with view state.',
  expectedBehavior:
    'The panel shows output that re-imports into an identical tree. The round-trip check shows a check mark. Unloaded branches are written with hasChildren: true.',
  status: 'experimental',
  controls: [
    {
      name: 'shape',
      label: 'Shape',
      type: 'select',
      default: 'hierarchical',
      options: [
        { value: 'hierarchical', label: 'hierarchical' },
        { value: 'flat', label: 'flat' },
        { value: 'adjacency', label: 'adjacency' },
      ],
    },
    {
      name: 'includeViewState',
      label: 'Include view state (expanded, selected)',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'exportData',
      type: '(options?: TreeExportOptions<T>) => TreeExport',
      description:
        'Serializes the model. Options: shape, includeViewState, fields (field name overrides), mapper (required for function accessors without a field name) and onMultiParent.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const shape = String(values.shape ?? 'hierarchical') as TreeShape;
    const includeViewState = values.includeViewState === true;

    const model = new TreeData<Item>({
      shape: 'hierarchical',
      data: [
        {
          id: 'docs',
          name: 'Docs',
          children: [
            { id: 'guide', name: 'Guide' },
            { id: 'api', name: 'API' },
          ],
        },
        { id: 'archive', name: 'Archive (not loaded)', hasChildren: true },
      ],
    });
    model.expand('docs');

    const host = doc.createElement('div');
    const verdict = doc.createElement('output');
    verdict.setAttribute('aria-label', 'Round-trip verification');
    const copied = doc.createElement('output');
    copied.setAttribute('aria-live', 'polite');
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Exported data');

    const refresh = (): void => {
      try {
        const exported = model.exportData({ shape, includeViewState });
        out.textContent = JSON.stringify(exported, null, 2);
        const again = new TreeData(exported);
        const same =
          JSON.stringify(again.exportData({ shape }).data) ===
          JSON.stringify(exported.data);
        verdict.value = same
          ? '✓ Round trip verified'
          : '✗ Round trip differs';
      } catch (error) {
        out.textContent = '';
        verdict.value = error instanceof Error ? error.message : 'Export failed';
      }
    };

    const draw = mountTree(host, model, (item) => item.name, refresh);
    let counter = 0;
    target.append(
      host,
      action(doc, 'Add child', () => {
        counter += 1;
        const focused = model.getFocused();
        const parent =
          focused !== undefined ? model.getInstance(focused) : undefined;
        model.addNodes(
          [{ id: `new-${counter}`, name: `Folder ${counter}` }],
          parent?.key,
        );
        if (parent) model.expand(parent.instanceKey);
        draw();
      }),
      action(doc, 'Remove focused', () => {
        const focused = model.getFocused();
        const inst = focused !== undefined ? model.getInstance(focused) : undefined;
        if (inst) model.removeNode(inst.key);
        draw();
      }),
      action(doc, 'Copy to clipboard', () => {
        const clipboard = doc.defaultView?.navigator.clipboard as
          | Clipboard
          | undefined;
        if (!clipboard) {
          copied.value = 'Clipboard unavailable';
          return;
        }
        clipboard.writeText(out.textContent ?? '').then(
          () => {
            copied.value = 'Copied';
          },
          () => {
            copied.value = 'Copy failed';
          },
        );
      }),
      copied,
      verdict,
      out,
    );
    refresh();
  },
} satisfies Example;