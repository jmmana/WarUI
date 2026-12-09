import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F01',
  title: 'Modal drawer exposed as a dialog with aria-modal',
  description: 'A temporary drawer is a native modal dialog.',
  expected: 'The log shows role dialog with aria-modal true.',
  attributes: [['heading', 'Settings']],
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      const dialog = drawer.shadowRoot?.querySelector('dialog');
      log(`dialog aria-modal=${dialog?.getAttribute('aria-modal')}`);
    });
  },
});
