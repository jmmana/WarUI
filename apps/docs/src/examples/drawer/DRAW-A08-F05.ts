import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F05',
  title: 'Escape key closes the drawer, with a cancelable event',
  description: 'war-before-close with reason escape can be prevented.',
  expected: 'The first Escape is vetoed, the second closes.',
  setup: (drawer, log) => {
    let vetoed = false;
    drawer.addEventListener('war-before-close', (event) => {
      if (event.detail.reason !== 'escape' || vetoed) return;
      vetoed = true;
      event.preventDefault();
      log('Escape vetoed once');
    });
  },
});
