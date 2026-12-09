import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F12',
  'Group selection count badges',
  'Counts stay visible on collapsed groups.',
  {
    attributes: [
      ['label', 'Food'],
      ['multiple', true],
    ],
    options: groups,
    props: {
      collapsibleGroups: true,
      groupCountMode: 'selected-total',
      value: ['Apple'],
    },
    actions: {
      total: (el) => (el.groupCountMode = 'total'),
      selected: (el) => (el.groupCountMode = 'selected'),
      'selected/total': (el) => (el.groupCountMode = 'selected-total'),
      none: (el) => (el.groupCountMode = 'none'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
