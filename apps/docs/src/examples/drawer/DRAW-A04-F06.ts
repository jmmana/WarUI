import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F06',
  title: 'Live drag progress and synchronized backdrop',
  description: 'The panel and backdrop follow the pointer.',
  expected: 'The backdrop fades as you drag; progress is logged.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    drawer.addEventListener('war-swipe-move', (event) => {
      log(`progress ${event.detail.progress.toFixed(2)}`);
    });
  },
});
