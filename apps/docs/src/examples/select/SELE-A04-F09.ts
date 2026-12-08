import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F09',
  'Pre-Grouped Hierarchical Source',
  'Groups with their own option lists.',
  { options: food, state: (el) => `value: ${JSON.stringify(el.getValue())}` },
);
