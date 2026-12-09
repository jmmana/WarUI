import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F09',
  title: 'Inline Confirmation Flow',
  description: 'A destructive action asks for a second click.',
  expectedBehavior:
    'Discard becomes Yes, discard and Cancel, with focus on Cancel. Cancel or Escape goes back.',
  code: "action: { id: 'discard', label: 'Discard', confirm: 'Yes, discard' }",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast('Unsaved draft', {
        duration: 0,
        action: {
          id: 'discard',
          label: 'Discard',
          confirm: 'Yes, discard',
          onClick: () => log('discarded'),
        },
      }),
    );
  },
});
