import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F09',
  title: 'Mirrored resize handle position and drag delta',
  description: 'The handle sits on the inner side in RTL.',
  expected: 'Drag right to widen.',
  attributes: [['resizable', true]],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
