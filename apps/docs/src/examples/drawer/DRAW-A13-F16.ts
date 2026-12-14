import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F16',
  title: 'Deferred content mounting',
  description:
    'With mount-strategy lazy, loadContent runs on first open and the fallback shows while it is pending.',
  expected:
    'Opening the drawer shows the fallback, then the loaded content; war-content-loaded is logged once.',
  attributes: [
    ['mount-strategy', 'lazy'],
    ['fallback', 'Loading plans'],
  ],
  setup: (drawer, log) => {
    drawer.loadContent = () => {
      log('loadContent called');
      return new Promise((resolve) =>
        setTimeout(() => resolve('Compare plans: Free, Team, Enterprise'), 800),
      );
    };
  },
  actions: [
    [
      'Prefetch now',
      (drawer, log) =>
        drawer
          .prefetchContent()
          .then(() => log(`state: ${drawer.contentState}`)),
    ],
  ],
});
