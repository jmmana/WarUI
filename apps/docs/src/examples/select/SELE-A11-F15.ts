import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F15',
  'Search focus on open',
  'Opening moves focus to the search field.',
  { attributes: [['searchable', true]], options: cities },
);
