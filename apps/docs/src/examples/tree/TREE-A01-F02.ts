import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  labelled,
  mountTree,
  TreeDataModel,
  type TreeDataError,
} from '../../lib/tree-demo.js';

interface Rec {
  uuid: string;
  type: string;
  code: string;
  label: string;
  children?: Rec[];
}

const SAMPLE: Rec[] = [
  {
    uuid: 'u-100',
    type: 'region',
    code: 'EU',
    label: 'Europe',
    children: [
      {
        uuid: 'u-101',
        type: 'country',
        code: 'ES',
        label: 'Spain',
        children: [{ uuid: 'u-102', type: 'city', code: 'MAD', label: 'Madrid' }],
      },
      { uuid: 'u-103', type: 'country', code: 'FR', label: 'France' },
    ],
  },
  {
    uuid: 'u-200',
    type: 'region',
    code: 'AM',
    label: 'Americas',
    children: [{ uuid: 'u-201', type: 'country', code: 'CA', label: 'Canada' }],
  },
];

const composite = (item: Rec): string => `${item.type}:${item.code}`;

const source = `import { TreeDataModel } from '@warlockcode/warui-core';

// A field path (dotted paths such as 'meta.id' work too)
const byField = new TreeDataModel({ data, nodeKey: 'uuid' });

// A function: (item, parentKey) => key
const byFunction = new TreeDataModel({
  data,
  nodeKey: (item) => item.type + ':' + item.code,
  duplicateKeyPolicy: 'error', // or 'firstWins' / 'lastWins'
  onDataError: (error) => console.log(error.code, error.key, error.paths),
});

byFunction.getNode('country:ES')?.label;`;

export default {
  featureId: 'TREE-A01-F02',
  title: 'Configurable key accessor',
  description:
    'Choose which field, or which function result, identifies a node, and see duplicate and missing keys reported.',
  expectedBehavior:
    'Switching the key mode rebuilds identity and every node shows its resolved key. Injecting a duplicate emits dataError with code DUPLICATE_KEY and the log lists both paths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'nodeKey',
      description:
        "A field path, dotted paths included, or a function. Defaults to 'id'. Keys are normalized with String(); 0 and the empty string are valid. An undefined result emits MISSING_KEY.",
      type: 'string | ((item: T, parentKey?: string) => unknown)',
    },
    {
      kind: 'Property',
      name: 'duplicateKeyPolicy',
      description:
        "What happens to the later occurrence of a key: 'error' and 'firstWins' skip it, 'lastWins' replaces the earlier node. dataError is emitted in every case.",
      type: "'error' | 'firstWins' | 'lastWins'",
    },
    {
      kind: 'Method',
      name: 'getNode',
      description: 'Returns the node whose resolved key matches.',
      type: '(key: string | number | bigint) => TreeDataNode<T> | undefined',
    },
    {
      kind: 'Event',
      name: 'dataError',
      description:
        'Reports MISSING_KEY, DUPLICATE_KEY ({key, paths}) and INVALID_NODE problems. Delivered to onDataError.',
      type: 'TreeDataError',
    },
    {
      kind: 'Function',
      name: 'keyToDomId',
      description:
        'Builds a valid DOM id from a key. Letters, digits and hyphen are kept; every other character becomes _<hex>_, so different keys never share an id.',
      type: '(key: string, prefix?: string) => string',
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
    let data: Rec[] = structuredClone(SAMPLE);
    let injected = 0;
    const log: TreeDataError[] = [];

    const group = 'tree-key-mode';
    const makeRadio = (value: string, text: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'radio';
      input.name = group;
      input.value = value;
      input.checked = checked;
      return { input, label: labelled(doc, text, input) };
    };
    const byField = makeRadio('field', 'Field name', true);
    const byFunction = makeRadio('function', 'Function (type + code)', false);
    const fieldName = doc.createElement('input');
    fieldName.value = 'uuid';
    fieldName.setAttribute('aria-label', 'Key field name');
    const output = doc.createElement('pre');
    output.setAttribute('role', 'log');
    output.setAttribute('aria-label', 'Data errors');

    const nodeKey = () =>
      byFunction.input.checked ? composite : fieldName.value;
    const model = new TreeDataModel<Rec>({
      data,
      nodeKey: nodeKey(),
      onDataError: (error) => log.push(error),
    });
    const view = mountTree(doc, model, {
      name: 'Locations',
      decorate: (node) => {
        const badge = doc.createElement('code');
        badge.style.marginInlineStart = '0.5rem';
        badge.textContent = `key: ${node.key}`;
        return badge;
      },
    });

    const show = () => {
      output.textContent =
        log.length === 0
          ? 'No data errors'
          : log
              .map((e) =>
                e.key === undefined
                  ? `${e.code} at ${e.paths.join(', ')}`
                  : `${e.code} key=${e.key} paths=${e.paths.join(' & ')}`,
              )
              .join('\n');
    };
    const rebuild = () => {
      log.length = 0;
      fieldName.disabled = byFunction.input.checked;
      model.setOptions({ nodeKey: nodeKey(), data });
      model.expandAll();
      view.refresh();
      show();
    };

    byField.input.addEventListener('change', rebuild);
    byFunction.input.addEventListener('change', rebuild);
    fieldName.addEventListener('change', rebuild);

    target.append(
      byField.label,
      byFunction.label,
      fieldName,
      action(doc, 'Inject duplicate key', () => {
        const last = data[data.length - 1];
        const first = data[0];
        if (!last || !first) return;
        injected += 1;
        last.children = [
          ...(last.children ?? []),
          {
            uuid: first.uuid,
            type: first.type,
            code: first.code,
            label: `Duplicate of ${first.label} #${injected}`,
          },
        ];
        rebuild();
      }),
      action(doc, 'Reset data', () => {
        data = structuredClone(SAMPLE);
        injected = 0;
        rebuild();
      }),
      view.element,
      output,
    );
    rebuild();
  },
} satisfies Example;