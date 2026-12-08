import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F10',
  'Group-level select-all',
  'A heading checkbox selects every enabled option of its group in one change.',
  {
    attributes: [
      ['label', 'Food'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: groups,
    props: { groupSelect: true, value: ['Apple'] },
    events: ['war-group-select-all', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
