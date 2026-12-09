import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F17',
  title: 'Destructive Action Styling and Safeguards',
  description: 'Mark a destructive action and confirm it.',
  expectedBehavior:
    'Delete has danger styling, then asks to confirm with focus on Cancel.',
  code: "action: { id: 'delete', label: 'Delete', variant: 'danger', confirm: true }",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast.warning('Project selected', {
        duration: 0,
        action: {
          id: 'delete',
          label: 'Delete',
          variant: 'danger',
          confirm: true,
          onClick: () => log('deleted'),
        },
      }),
    );
  },
});
