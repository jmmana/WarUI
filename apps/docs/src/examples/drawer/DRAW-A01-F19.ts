import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F19',
  title: 'Scroll lock and background interaction per mode',
  description: 'Temporary blocks the page; persistent leaves it usable.',
  expected:
    'In temporary mode the page is inert and locked; in persistent mode the counter button still works.',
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
  setup: (drawer, log) => {
    drawer.contained = drawer.mode === 'persistent';
    drawer.scrollLock = drawer.mode === 'temporary';
    log(`scroll lock: ${drawer.scrollLock}`);
  },
  actions: [['Page button', (_, log) => log('page clicked')]],
});
