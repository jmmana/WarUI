import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F06',
  'Empty groups hidden',
  'Search "leek": only Vegetables stays.',
  { attributes: [['searchable', true]], options: food },
);
