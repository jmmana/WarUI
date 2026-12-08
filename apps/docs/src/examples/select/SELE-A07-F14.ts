import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F14',
  'Keyboard navigation across groups',
  'Arrows skip headings; Ctrl or Cmd with arrows jumps between groups.',
  {
    attributes: [['label', 'Food']],
    options: groups,
    actions: {
      wrap: (el) => (el.wrap = true),
      'no wrap': (el) => (el.wrap = false),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
