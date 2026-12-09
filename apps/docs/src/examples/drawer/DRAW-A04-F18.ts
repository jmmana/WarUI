import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F18',
  title: 'iOS edge back-swipe conflict avoidance',
  description: '--war-drawer-edge-offset moves the opening strip inward.',
  expected:
    'The first 24px stay free for the system gesture; swipe from just inside it.',
  attributes: [
    ['edge-swipe', true],
    ['contained', true],
    ['placement', 'left'],
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-edge-offset', '24px');
    log('--war-drawer-edge-offset: 24px');
  },
});
