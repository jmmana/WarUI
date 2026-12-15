import { selectDemo } from '../../lib/select-demo-kit.js';

const tree = [
  {
    value: 'eng',
    label: 'Engineering',
    children: [
      {
        value: 'web',
        label: 'Web',
        children: [
          { value: 'ada', label: 'Ada' },
          { value: 'alan', label: 'Alan' },
        ],
      },
      { value: 'data', label: 'Data' },
    ],
  },
  {
    value: 'ops',
    label: 'Operations',
    children: [
      { value: 'support', label: 'Support' },
      { value: 'legal', label: 'Legal' },
    ],
  },
];
const call = (el: unknown) =>
  el as {
    expandAll(): void;
    collapseAll(): void;
    revealValue(value?: unknown): void;
    toggleNode(value: unknown, expanded?: boolean): void;
    getTreeValue(strategy: string): unknown[];
  };

export default selectDemo(
  'SELE-A07-F19',
  'Selection value strategies',
  'getTreeValue() reports every chosen node, only the leaves or only the highest parents.',
  {
    attributes: [
      ['label', 'Team'],
      ['tree', true],
      ['multiple', true],
      ['cascade', true],
    ],
    options: tree,
    props: { value: ['web', 'ada', 'alan'] },
    state: (el) =>
      ['all', 'leaf', 'parent']
        .map((s) => `${s}: ${JSON.stringify(call(el).getTreeValue(s))}`)
        .join(' | '),
    actions: { Refresh: () => undefined },
  },
);
