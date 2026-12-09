import { selectDemo, food, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F19',
  'Group-level tri-state selection',
  'A group heading selects or clears its options.',
  {
    attributes: [multi, ['group-select', true]],
    options: food,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
