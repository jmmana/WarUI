import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F12',
  title: 'Touch edge-swipe enabled only in modal modes',
  description: 'The opening strip exists only for temporary drawers.',
  expected: 'Temporary: swipe from the edge opens. Persistent: nothing.',
  attributes: [
    ['edge-swipe', true],
    ['edge-size', '48'],
    ['contained', true],
  ],
  controls: [
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      default: 'temporary',
      options: [
        { value: 'temporary', label: 'temporary' },
        { value: 'persistent', label: 'persistent' },
      ],
    },
  ],
});
