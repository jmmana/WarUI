import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F06',
  title: 'Click-to-Dismiss Toast Body',
  description: 'Let a click on empty toast space close it.',
  expectedBehavior:
    'Clicking the text closes with reason click. Clicking the action or selecting text does not.',
  code: "toast('Click me to close', { dismissOnClick: true });",
  run({ toast, button, log }) {
    button(
      'Show toast',
      () =>
        void toast('Click this text to close', {
          dismissOnClick: true,
          duration: 0,
          action: { id: 'keep', label: 'Keep', dismiss: 'never' },
        }).closed.then(({ reason }) => log(`closed: ${reason}`)),
    );
  },
});
