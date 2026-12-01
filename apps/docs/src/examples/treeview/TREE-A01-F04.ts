import type { Example } from '../../lib/examples.js';
import {
  buildTree,
  checkbox,
  diagnostics,
  labelled,
  mountTree,
  select,
  showErrors,
  textInput,
} from '../../lib/tree-demo.js';

interface Entry {
  id: string;
  name: string;
  subfolders?: Entry[];
  files?: Entry[];
}

const file = (name: string): Entry => ({ id: name, name });
const folder = (
  id: string,
  subfolders: Entry[] = [],
  files: string[] = [],
): Entry => ({
  id,
  name: id,
  subfolders,
  files: files.map(file),
});

const dataset: Entry[] = [
  folder(
    'project',
    [
      folder('docs', [folder('guides', [], ['intro.md', 'setup.md'])], [
        'index.md',
      ]),
      folder('src', [folder('lib', [], ['util.ts'])], ['main.ts']),
      folder('assets', [], ['logo.svg', 'icon.svg']),
    ],
    ['README.md', 'LICENSE'],
  ),
];

const source = `import { buildTree } from '@warlockcode/warui-core';

const result = buildTree(folders, {
  nodeKey: 'id',
  // Subfolders first, then files. A fresh array on every call is fine:
  // node identity comes from nodeKey, not from the array instance.
  nodeChildren: (folder) => [...(folder.subfolders ?? []), ...(folder.files ?? [])],
  onDataError: (error) => console.warn(error.code, error.key),
});
// A field path works too: nodeChildren: 'subfolders'`;

export default {
  featureId: 'TREE-A01-F04',
  title: 'Configurable children accessor',
  description:
    'nodeChildren is a field path or a function, so folders holding subfolders and files bind without reshaping.',
  expectedBehavior:
    'Turning include files off hides file nodes, and folders that held only files become leaves. Reordering changes sibling order and keeps expansion state on the folders.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nodeChildren',
      type: 'string | ((item: T) => Iterable<T> | null | undefined)',
      description:
        'Where the descendants of a node live. Arrays and other iterables are accepted (a Set is converted); null and undefined mean a leaf.',
    },
    {
      kind: 'Event',
      name: 'dataError',
      type: "{ code: 'INVALID_CHILDREN', key }",
      description:
        'Raised when nodeChildren returns a non-iterable value. The node is treated as a leaf.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const mode = select(doc, [
      ['field', 'Field'],
      ['function', 'Function'],
    ]);
    mode.value = 'function';
    const field = textInput(doc, 'children');
    const files = checkbox(doc, true);
    const filesFirst = checkbox(doc, false);
    const log = diagnostics(doc);
    const host = doc.createElement('div');

    const refresh = mountTree<Entry>(host, {
      name: 'Project files',
      expanded: new Set(['project']),
      label: (node) => node.item.name,
      roots() {
        const result = buildTree(dataset, {
          nodeKey: 'id',
          nodeChildren:
            mode.value === 'field'
              ? field.value
              : (entry: Entry) => {
                  const folders = entry.subfolders ?? [];
                  const leaves = entry.files ?? [];
                  if (!files.checked) return [...folders];
                  return filesFirst.checked
                    ? [...leaves, ...folders]
                    : [...folders, ...leaves];
                },
        });
        showErrors(log, result.errors);
        return result.roots;
      },
    });

    const update = (): void => {
      const isField = mode.value === 'field';
      field.disabled = !isField;
      files.disabled = isField;
      filesFirst.disabled = isField;
      refresh();
    };
    for (const control of [mode, field, files, filesFirst])
      control.addEventListener('input', update);
    update();

    target.append(
      labelled(doc, 'Children mode', mode),
      labelled(doc, 'Field', field),
      labelled(doc, 'Include files', files),
      labelled(doc, 'Files before folders', filesFirst),
      host,
      log,
    );
  },
} satisfies Example;