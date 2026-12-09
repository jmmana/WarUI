import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F18',
  title: 'Focus timing relative to transitions',
  description: 'Focus moves in as the transition starts; act on it after.',
  expected:
    'Focus is already inside at opening; after-open focuses the Note field.',
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      drawer.querySelector('input')?.focus();
      log('after-open: focused the Note field');
    });
  },
});
