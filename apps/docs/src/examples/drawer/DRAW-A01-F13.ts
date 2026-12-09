import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F13',
  title: 'Rail expand on hover and focus',
  description: 'expand-on-hover widens a collapsed rail temporarily.',
  expected:
    'Hover or tab into the rail: it widens, then returns when you leave.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['collapsed', true],
    ['expand-on-hover', true],
  ],
});
