import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F23',
  'Multi-token query',
  '"yo ne" finds New York.',
  { attributes: [['searchable', true]], options: cities },
);
