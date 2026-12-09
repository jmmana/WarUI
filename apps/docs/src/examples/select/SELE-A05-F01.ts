import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F01',
  'Type to filter',
  'Open and type to narrow the list.',
  { attributes: [['searchable', true]], options: cities },
);
