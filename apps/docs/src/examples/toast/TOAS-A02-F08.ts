import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F08',
  title: 'Footer actions',
  description: 'Action buttons below the text, inline or stacked.',
  expectedBehavior:
    'Actions show under the message; clicking Undo logs and closes the toast.',
  code: "toast('Item deleted', {\n  action: { id: 'undo', label: 'Undo' },\n  actions: [{ id: 'more', label: 'Details', variant: 'secondary' }],\n});",
  run({ toast, button, log, region }) {
    region.setAttribute('action-layout', 'stacked');
    button('Delete item', () =>
      toast('Item deleted', {
        action: {
          id: 'undo',
          label: 'Undo',
          onClick: () => log('undo clicked'),
        },
        actions: [
          {
            id: 'more',
            label: 'Details',
            variant: 'secondary',
            dismiss: 'never',
          },
        ],
      }),
    );
  },
});
