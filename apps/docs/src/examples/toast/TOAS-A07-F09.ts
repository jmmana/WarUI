import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F09',
  title: 'Focus return to origin element',
  description: 'Focus goes back where it came from.',
  expectedBehavior: 'Alt+T, then close the toast: focus returns to the field.',
  code: '// built in',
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
