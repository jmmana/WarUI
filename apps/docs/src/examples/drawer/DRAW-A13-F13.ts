import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F13',
  title: 'Form integration: unsaved-change guard',
  description: 'Block closing while the form is dirty.',
  expected: 'Type in Note, then close: it is refused until you discard.',
  setup: (drawer, log) => {
    let dirty = false;
    drawer.addEventListener('input', () => (dirty = true));
    drawer.addEventListener('war-before-close', (event) => {
      if (!dirty || event.detail.reason === 'discard') return;
      event.preventDefault();
      log('unsaved changes');
    });
  },
  inside: [['Discard and close', (d) => d.hide('discard')]],
});
