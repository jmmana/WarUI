import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F03',
  'Contains match',
  '"ster" finds Amsterdam.',
  { attributes: [['searchable', true]], options: cities },
);
