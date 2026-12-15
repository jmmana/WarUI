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
  'SELE-A07-F25',
  'Group and tree events and programmatic API',
  'toggleNode(), expandAll() and collapseAll() drive the tree and war-tree-toggle reports it.',
  {
    attributes: [
      ['label', 'Team'],
      ['tree', true],
    ],
    options: tree,
    events: ['war-tree-toggle', 'war-change'],
    actions: {
      "toggleNode('eng')": (el) => {
        call(el).toggleNode('eng');
        el.show();
      },
      'expandAll()': (el) => call(el).expandAll(),
      'collapseAll()': (el) => call(el).collapseAll(),
    },
  },
);
