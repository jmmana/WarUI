import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F11',
  'Tri-state group checkbox',
  'Checked, mixed and unchecked groups; choose what a mixed one does.',
  {
    attributes: [
      ['label', 'Food'],
      ['multiple', true],
    ],
    options: groups,
    props: {
      groupSelect: true,
      value: ['Apple', 'Cherry', 'Mango', 'Leek'],
    },
    actions: {
      'mixed selects': (el) => (el.indeterminateBehavior = 'select'),
      'mixed clears': (el) => (el.indeterminateBehavior = 'clear'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
