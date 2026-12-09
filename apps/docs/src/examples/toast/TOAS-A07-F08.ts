import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F08',
  title: 'Hotkey to jump into the toast region',
  description: 'Reach the toasts with a shortcut.',
  expectedBehavior: 'Alt+T from the field focuses the newest toast.',
  code: '<war-toaster hotkey="alt+t"></war-toaster>',
  run({ toast, region, button }) {
    region.setAttribute('hotkey', 'alt+t');
    const field = region.ownerDocument.createElement('input');
    field.setAttribute('aria-label', 'Origin field');
    region.before(field);
    button('Show two toasts', () => {
      for (const n of [1, 2])
        toast(`Toast ${n}`, {
          duration: 0,
          action: { id: 'ok', label: `OK ${n}` },
        });
      field.focus();
    });
  },
});
