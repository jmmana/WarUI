import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F07',
  title: 'Visible focus ring',
  description: 'Keyboard focus is clearly outlined.',
  expectedBehavior: 'Alt+T focuses the toast; the outline uses your color.',
  code: 'war-toaster {\n  --war-toast-focus-ring-color: var(--war-color-danger);\n}',
  run({ toast, region, button }) {
    region.setAttribute('hotkey', 'alt+t');
    region.style.setProperty(
      '--war-toast-focus-ring-color',
      'var(--war-color-danger)',
    );
    button('Show toast (then Alt+T)', () =>
      toast('Focus me', { duration: 0, action: { id: 'ok', label: 'OK' } }),
    );
  },
});
