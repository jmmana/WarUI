import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F07',
  'Accent-insensitive',
  '"bogota" finds Bogotá and "sao" finds São Paulo.',
  { attributes: [['searchable', true]], options: cities },
);
