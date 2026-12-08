import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F08',
  'Match highlighting',
  'Matched characters are underlined as you type.',
  { attributes: [['searchable', true]], options: cities },
);
