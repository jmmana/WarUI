import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F07',
  'Group Accessor (Flat Data to Groups)',
  'Flat rows are grouped by a field.',
  {
    attributes: [['group-by', 'kind']],
    options: [
      { label: 'Kale', kind: 'Leaf' },
      { label: 'Beet', kind: 'Root' },
      { label: 'Chard', kind: 'Leaf' },
    ],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
