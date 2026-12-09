import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F05',
  'Disabled group',
  'The whole Vegetables group is disabled.',
  { options: [food[0], { ...food[1], disabled: true }] },
);
