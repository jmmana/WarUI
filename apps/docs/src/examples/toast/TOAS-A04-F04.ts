import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F04',
  title: 'Persistent Toasts',
  description: 'Keep a toast until someone closes it.',
  expectedBehavior:
    'It stays with no countdown until the close button, Escape while focused, or dismiss(id).',
  code: "const handle = toast('Offline', { duration: 0 });\nhandle.dismiss();",
  run({ toast, region, button, log }) {
    region.setAttribute('progress', 'bar');
    button(
      'Show persistent',
      () =>
        void toast('Connection lost', {
          id: 'offline',
          duration: 0,
        }).closed.then(({ reason }) => log(`closed: ${reason}`)),
    );
    button('Dismiss by code', () => toast.dismiss('offline'));
  },
});
