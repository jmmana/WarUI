import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F11',
  title: 'Actionable toasts as alertdialog',
  description: 'A decision that needs an answer takes focus.',
  expectedBehavior:
    'The toast is an alertdialog and focus moves to its first button.',
  code: "toast('Session expiring', { role: 'alertdialog', duration: 0, actions });",
  run({ toast, button }) {
    button('Show alert', () =>
      toast.warning('Session expiring', {
        role: 'alertdialog',
        duration: 0,
        actions: [
          { id: 'stay', label: 'Stay signed in' },
          { id: 'out', label: 'Sign out' },
        ],
      }),
    );
  },
});
