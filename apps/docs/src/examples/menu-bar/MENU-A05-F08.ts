import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A05-F08',
  'Touch and swipe gestures',
  'With gestures on, a horizontal swipe closes the open menu and an edge swipe goes back.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.gestures = true;
      bar.swipeThreshold = 48;
      bar.addEventListener('gesture', (e) =>
        log('gesture ' + e.detail.gesture),
      );
      void stage;
    },
    code: "bar.gestures = true;\nbar.swipeThreshold = 48;\nbar.addEventListener('gesture', (e) => log('gesture ' + e.detail.gesture));",
  },
);
