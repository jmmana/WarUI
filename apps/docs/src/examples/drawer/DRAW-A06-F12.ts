import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F12',
  title: 'Unsaved changes guard',
  description: 'Ask before losing typed text.',
  expected:
    'Type a note and close: you are asked first. Keep editing cancels the close.',
  attributes: [['heading', 'Draft']],
  setup: (drawer, log) => {
    drawer.addEventListener('war-before-close', (event) => {
      if (!drawer.querySelector('input')?.value) return;
      if (confirm('Discard your changes?')) return;
      event.preventDefault();
      log('close cancelled: unsaved changes');
    });
  },
});
