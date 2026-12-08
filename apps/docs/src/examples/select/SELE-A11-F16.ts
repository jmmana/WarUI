import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F16',
  'Typing seeds the search',
  'Focus the trigger and type "b".',
  { attributes: [['searchable', true]], options: cities },
);
