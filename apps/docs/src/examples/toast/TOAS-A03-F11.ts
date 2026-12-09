import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F11',
  title: 'Region Hotkey to Reach Toast Actions',
  description: 'Jump to the newest toast from anywhere and back again.',
  expectedBehavior:
    'Alt+T focuses the first action of the newest toast. Alt+T or Escape returns to the text field.',
  code: 'toaster.hotkey = "alt+t";',
  run({ toast, region, button }) {
    region.setAttribute('hotkey', 'alt+t');
    const field = region.ownerDocument.createElement('textarea');
    field.setAttribute('aria-label', 'Type here, then press Alt+T');
    region.before(field);
    button('Show toast', () => {
      toast('File shared', {
        duration: 0,
        action: { id: 'open', label: 'Open' },
      });
      field.focus();
    });
  },
});
