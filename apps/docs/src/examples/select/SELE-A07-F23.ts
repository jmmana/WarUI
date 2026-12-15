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

export default selectDemo(
  'SELE-A07-F23',
  'Expand all, collapse all, and reveal selected',
  'Ada is selected deep in the tree; reveal opens just the branches above her.',
  {
    attributes: [
      ['label', 'Team'],
      ['tree', true],
    ],
    options: tree,
    props: { value: 'ada' },
    actions: {
      'Expand all': (el) => {
        call(el).expandAll();
        el.show();
      },
      'Collapse all': (el) => call(el).collapseAll(),
      'Reveal selected': (el) => {
        call(el).revealValue();
        el.show();
      },
    },
  },
);
