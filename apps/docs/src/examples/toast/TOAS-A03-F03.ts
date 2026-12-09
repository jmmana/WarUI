import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F03',
  title: 'Action Callbacks with Toast Context',
  description: 'The callback receives the toast, including your own data.',
  expectedBehavior:
    'The log shows the toast id and data. Mark read changes the message and keeps the toast.',
  code: "toast('1 unread', {\n  data: { messageId: 42 },\n  action: { id: 'read', label: 'Mark read', onClick: (t) => {\n    toast.update(t.id, { message: 'Marked as read' });\n    return false;\n  } },\n});",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast('1 unread message', {
        data: { messageId: 42 },
        action: {
          id: 'read',
          label: 'Mark read',
          onClick: (t) => {
            log(`${t.id} ${JSON.stringify(t.data)}`);
            toast.update(t.id, { message: 'Marked as read' });
            return false;
          },
        },
      }),
    );
  },
});
