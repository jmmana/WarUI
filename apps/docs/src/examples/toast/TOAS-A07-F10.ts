import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F10',
  title: 'Keyboard navigation within the region',
  description: 'Arrow keys move between toasts.',
  expectedBehavior:
    'Alt+T, then Up and Down move between toasts; Escape closes the focused one.',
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
