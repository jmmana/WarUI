import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F02',
  'Compact In-Cell Rendering',
  'In a fixed-height row the select renders unstyled and compact.',
  {
    attributes: [['label', 'Compact In-Cell Rendering']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'unstyled attribute removes padding and borders for fixed-height rows'`,
  },
);
