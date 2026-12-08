import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F04',
  'Group and option sorting',
  'Sort groups and the options inside them independently.',
  {
    attributes: [['label', 'Food']],
    options: groups,
    actions: {
      'groups A Z': (el) => (el.groupSort = 'asc'),
      'groups Z A': (el) => (el.groupSort = 'desc'),
      'source groups': (el) => (el.groupSort = 'source'),
      'options Z A': (el) => (el.sort = 'desc'),
      'options source': (el) => (el.sort = 'none'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
