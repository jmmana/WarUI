import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F25',
  'Resize-aware list',
  'The virtual window follows the size of the list.',
  {
    options: many,
    attributes: [['virtual', true]],
    events: ['war-viewport-resize'],
  },
);
