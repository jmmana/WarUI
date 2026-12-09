import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F01',
  title: 'Single Primary Action Button',
  description: 'Offer one follow-up next to the message.',
  expectedBehavior: 'View logs the action and closes the toast.',
  code: "toast('Report ready', { action: { id: 'view', label: 'View', onClick: () => open() } });",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast('Report ready', {
        action: {
          id: 'view',
          label: 'View',
          onClick: () => log('action: view'),
        },
      }),
    );
  },
});
