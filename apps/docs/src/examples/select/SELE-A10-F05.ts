import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F05',
  'Content width',
  'The panel grows to fit long options.',
  {
    attributes: [['panel-width', 'auto']],
    options: ['Short', 'A considerably longer option that widens the panel'],
  },
);
