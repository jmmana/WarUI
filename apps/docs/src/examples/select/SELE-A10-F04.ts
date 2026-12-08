import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F04',
  'Match trigger width',
  'The panel is as wide as the trigger.',
  {
    attributes: [['full-width', true]],
    options: [
      'Short',
      'A considerably longer option that wraps inside the panel',
    ],
  },
);
