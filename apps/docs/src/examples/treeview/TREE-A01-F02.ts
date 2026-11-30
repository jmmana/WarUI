import type { Example } from '../../lib/examples.js';
import {
  button,
  createLog,
  labelled,
  selectOf,
  textOf,
  TreeDemoView,
  wireLog,
} from '../../lib/tree-demo.js';
import type { TreeDuplicateKeyPolicy } from '@warlockcode/warui-core';

interface Account {
  uuid: string;
  type: string;
  code: string;
  label: string;
  children?: Account[];
}

const accounts: Account[] = [
  {
    uuid: 'a1f3',
    type: 'org',
    code: 'ENG',
    label: 'Engineering',
    children: [
      { uuid: 'b7c2', type: 'team', code: 'PLAT', label: 'Platform' },
      {
        uuid: 'c9d4',
        type: 'team',
        code: 'WEB',
        label: 'Web',
        children: [{ uuid: 'd1e5', type: 'repo', code: 'UI', label: 'warui' }],
      },
    ],
  },
  {
    uuid: 'e2f6',
    type: 'org',
    code: 'OPS',
    label: 'Operations',
    children: [{ uuid: 'f3a7', type: 'team', code: 'SRE', label: 'Reliability' }],
  },
];

const source = `import { buildTreeData } from '@warlockcode/warui-core';

// A field path (dotted paths such as 'meta.id' work too)
const byField = buildTreeData(accounts, { nodeKey: 'uuid' });

// Or a function (item, parentKey) => key
const byFunction = buildTreeData(accounts, {
  nodeKey: (item) => \`\${item.type}:\${item.code}\`,
  duplicateKeyPolicy: 'error', // 'error' | 'firstWins' | 'lastWins'
});

byFunction.getNode('org:ENG')?.label; // 'Engineering'
byFunction.errors;
// [{ code: 'DUPLICATE_KEY', key, paths }] or [{ code: 'MISSING_KEY', path }]`;

export default {
  featureId: 'TREE-A01-F02',
  title: 'Configurable key accessor',
  description:
    'Choose which field, or which function result, identifies a node when the source does not use "id".',
  expectedBehavior:
    'Switching the key mode rebuilds identity and every node shows its resolved key in a badge. Injecting a duplicate key emits dataError with code DUPLICATE_KEY, and the log lists both offending paths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nodeKey',
      type: 'string | ((item: T, parentKey: string | undefined) => unknown)',
      description:
        'Field path or function. Resolved keys are normalised with String(). Keys are global, so the same key under two parents is a duplicate.',
    },
    {
      kind: 'Option',
      name: 'duplicateKeyPolicy',
      type: "'error' | 'firstWins' | 'lastWins'",
      description:
        'Which occurrence survives a duplicate. A DUPLICATE_KEY error is always reported. Default "error" drops the later occurrence.',
    },
    {
      kind: 'Method',
      name: 'getNode',
      type: '(key: string | number | bigint) => TreeDataNode<T> | undefined',
      description: 'Returns the node whose resolved key matches.',
    },
    {
      kind: 'Event',
      name: 'dataError',
      type: "{ code: 'DUPLICATE_KEY'; key; paths } | { code: 'MISSING_KEY'; path }",
      description:
        'Collected in TreeData.errors. The demo view dispatches each as war-data-error. A missing key keeps the node under a synthetic "#<path>" key.',
    },
    {
      kind: 'Function',
      name: 'treeNodeDomId',
      type: '(key: string, prefix?: string) => string',
      description:
        'Builds a valid DOM id: characters outside [A-Za-z0-9-] become _<hex>_, so ids never collide.',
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
    let mode = 'field';
    let field = 'uuid';
    let policy: TreeDuplicateKeyPolicy = 'error';
    const data: Account[] = [...accounts];

    const view = new TreeDemoView<Account>(doc, { badge: (node) => node.key });
    view.expandAll();
    const log = createLog(doc);
    wireLog(view, log);

    const refresh = (): void => {
      view.bind(data, {
        nodeKey:
          mode === 'function'
            ? (item: Account) => `${item.type}:${item.code}`
            : field,
        duplicateKeyPolicy: policy,
      });
      view.expandAll();
    };

    target.append(
      labelled(doc, 'Key mode', selectOf(doc, ['field', 'function'], mode, (v) => {
        mode = v;
        refresh();
      })),
      labelled(doc, 'Field name', textOf(doc, field, (v) => {
        field = v;
        refresh();
      })),
      labelled(
        doc,
        'Duplicate policy',
        selectOf(doc, ['error', 'firstWins', 'lastWins'], policy, (v) => {
          policy = v as TreeDuplicateKeyPolicy;
          refresh();
        }),
      ),
      button(doc, 'Inject duplicate key', () => {
        const first = accounts[0];
        if (!first) return;
        data.push({ ...first, label: 'Duplicate of Engineering' });
        refresh();
      }),
      view.element,
      log.element,
    );
    refresh();
  },
} satisfies Example;