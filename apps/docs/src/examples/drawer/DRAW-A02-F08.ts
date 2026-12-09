import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F08',
  title: 'Cancellable before-open',
  description: 'preventDefault on war-before-open keeps the drawer closed.',
  expected: 'While blocked, opening logs only before-open.',
  setup: (d, log) =>
    d.addEventListener('war-before-open', (e) => {
      if (d.dataset.block !== 'off') {
        e.preventDefault();
        log('blocked');
      }
    }),
  actions: [['Allow opening', (d) => (d.dataset.block = 'off')]],
});
