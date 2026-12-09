import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F14',
  title: 'Reduced motion and lightweight mode',
  description: 'animation="none" with no backdrop is the lightest setup.',
  expected: 'The drawer appears instantly with no effects.',
  attributes: [
    ['animation', 'none'],
    ['backdrop', 'transparent'],
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-elevation', 'none');
    log('--war-drawer-elevation: none');
  },
});
