import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F18',
  title: 'Non-modal drawer',
  description: 'A non-modal drawer leaves the page usable.',
  expected: 'With the drawer open, the page buttons still work.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
  ],
  actions: [['Page button', (_, log) => log('the page is still usable')]],
});
