import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F19',
  title: 'Container-query driven modes',
  description: 'mode-basis="container" maps the parent width.',
  expected: 'Narrow the container and the docked drawer becomes temporary.',
  attributes: [['mode-basis', 'container']],
  setup: (drawer, log) => {
    drawer.ownerDocument.defaultView?.queueMicrotask(() => {
      drawer.modeMap = { 0: 'temporary', 500: 'permanent' };
    });
  },
  actions: [
    [
      'Narrow container',
      (d) => d.parentElement?.style.setProperty('inline-size', '20rem'),
    ],
    [
      'Wide container',
      (d) => d.parentElement?.style.removeProperty('inline-size'),
    ],
  ],
});
