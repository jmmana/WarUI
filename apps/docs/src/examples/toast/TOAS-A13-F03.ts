import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F03',
  title: 'Generic toast handle and custom data',
  description: 'Attach your own data and read it back.',
  expectedBehavior:
    'The data given at creation is returned on the snapshot and on close.',
  code: "toast('Order', { data: { orderId: 42 } });",
  run({ toast, region, button, log }) {
    button('With data', () => {
      const handle = toast('Order placed', {
        data: { orderId: 42 },
        duration: 1500,
      });
      const snapshot = toast.getAll().find((t) => t.id === handle.id);
      log(`snapshot data: ${JSON.stringify(snapshot?.data)}`);
      void handle.closed.then((close) => log(`closed: ${close.reason}`));
    });
  },
});
