import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F10',
  title: 'Mode-dependent backdrop and scroll lock',
  description: 'Only the modal mode has a backdrop and locks scroll.',
  expected: 'Temporary shows a backdrop; persistent does not.',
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
});
