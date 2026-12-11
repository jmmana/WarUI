import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F08',
  'Popup Positioning Inside Scrolling Grids',
  'The list renders in a portal positioned from the cell and flips at edges.',
  {
    attributes: [['label', 'Popup Positioning Inside Scrolling Grids']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'use placement and the portal layer; the list flips above near the bottom edge'`,
  },
);
