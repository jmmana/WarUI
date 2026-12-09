import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F14',
  title: 'Orientation change handling',
  description: 'The size map is re-read when the viewport changes.',
  expected:
    'Rotate or resize: the width follows and the orientation is logged.',
  setup: (drawer, log) => {
    drawer.sizeMap = { 0: '80%', 700: '24rem' };
    const view = drawer.ownerDocument.defaultView;
    const query = view?.matchMedia?.('(orientation: portrait)');
    const report = () => log(`portrait: ${query?.matches ?? false}`);
    query?.addEventListener('change', report);
    report();
  },
});
