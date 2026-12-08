import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F16',
  'No results state',
  'Search "zzz" to hear that nothing matches.',
  { attributes: [['searchable', true]], options: cities },
);
