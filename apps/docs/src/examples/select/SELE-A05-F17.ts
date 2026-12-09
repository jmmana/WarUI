import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F17',
  'Filtering groups',
  'Groups without matches disappear.',
  { attributes: [['searchable', true]], options: food },
);
