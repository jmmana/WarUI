import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F13',
  title: 'Focused content not obscured by the drawer',
  description: 'shrink keeps page controls out from under a docked panel.',
  expected:
    'Tab to the page button with the drawer open: it is never hidden behind it.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['content-behavior', 'shrink'],
    ['size', '12rem'],
  ],
  actions: [['Page button', (_, log) => log('page clicked')]],
});
