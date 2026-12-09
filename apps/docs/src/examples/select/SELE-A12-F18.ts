import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F18',
  'Across groups',
  'Arrows move through group boundaries.',
  { options: food },
);
