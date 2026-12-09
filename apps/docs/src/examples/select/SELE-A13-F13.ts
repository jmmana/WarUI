import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F13',
  'Result count announcements',
  'Screen readers hear how many results remain.',
  { attributes: [['searchable', true]], options: cities },
);
