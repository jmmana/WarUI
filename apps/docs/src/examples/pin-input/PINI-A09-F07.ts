import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F07',
  title: 'Error recovery',
  expectedBehavior: 'A failed check can be retried.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say, button }) => {
    let online = false;
    el.verify = () =>
      online ? Promise.resolve(true) : Promise.reject(new Error('offline'));
    el.addEventListener('war-error', (event: Event) =>
      say((event as CustomEvent).detail.message),
    );
    button('Reconnect and retry', async () => {
      online = true;
      await el.retry();
      say(`state: ${el.state}`);
    });
  },
});
