import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F16',
  title: 'Groups and dismiss-by-group',
  description: 'Tag toasts and act on a whole group.',
  expectedBehavior: 'Dismiss uploads leaves the chat toast.',

  code: "toast('a.png', { group: 'uploads' });\ntoast.dismissGroup('uploads');",
  run({ toast, button, log }) {
    button('Add set', () => {
      toast('a.png', { group: 'uploads', duration: 0 });
      toast('b.png', { group: 'uploads', duration: 0 });
      toast('New chat message', { group: 'chat', duration: 0 });
    });
    button('Dismiss uploads', () =>
      log(`dismissed ${toast.dismissGroup('uploads')}`),
    );
  },
});
