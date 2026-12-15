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
    expandAll(): Promise<void>;
    collapseAll(): Promise<void>;
    revealValue(value?: unknown): Promise<void>;
    toggleNode(value: unknown, expanded?: boolean): void;
    getTreeValue(strategy: string): Promise<unknown[]>;
  };

const locked = [
  {
    ...tree[0],
    children: [
      {
        value: 'web',
        label: 'Web',
        children: [
          { value: 'ada', label: 'Ada' },
          { value: 'alan', label: 'Alan', disabled: true },
        ],
      },
      { value: 'data', label: 'Data' },
    ],
  },
];

export default selectDemo(
  'SELE-A07-F20',
  'Disabled and locked nodes in cascades',
  'Alan is disabled: choosing Engineering skips him and the rest still counts as complete.',
  {
    attributes: [
      ['label', 'Team'],
      ['tree', true],
      ['multiple', true],
      ['cascade', true],
    ],
    options: tree,
    props: {
      options: locked,
      expandedValues: ['eng', 'web'],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
