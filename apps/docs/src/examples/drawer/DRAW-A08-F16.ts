import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F16',
  title: 'Forced-colours and high-contrast mode support',
  description: 'The panel, handle and grabber stay visible.',
  expected: 'In forced-colors mode the borders use system colours.',
  attributes: [['resizable', true]],
  setup: (drawer, log) => {
    const query = drawer.ownerDocument.defaultView?.matchMedia?.(
      '(forced-colors: active)',
    );
    log(`forced colors active: ${query?.matches ?? false}`);
  },
});
