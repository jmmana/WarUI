import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F08',
  'Collapsible groups',
  'Headings collapse their group by click, Enter, Space or the arrow keys.',
  {
    attributes: [['label', 'Food']],
    options: groups,
    props: { collapsibleGroups: true },
    events: ['war-group-toggle'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
