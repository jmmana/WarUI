import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F15',
  title: 'Service worker bridge: update-available and background events',
  description: 'A worker asks the page to show a toast.',
  expectedBehavior:
    'Messages from a worker or BroadcastChannel become toasts; the update message offers Reload.',

  code: 'createWorkerBridge({ source: navigator.serviceWorker, onReload: () => location.reload() });',
  run({ button, log, toasterId }) {
    button('Simulate worker messages', async () => {
      const { createWorkerBridge } = await import('@warlockcode/warui');
      const channel = new BroadcastChannel('war-toast-demo');
      const bridge = createWorkerBridge({
        source: channel,
        toasterId,
        onReload: () => log('Reload pressed'),
      });
      const sender = new BroadcastChannel('war-toast-demo');
      sender.postMessage({
        type: 'war-toast',
        op: 'show',
        message: 'Background sync done',
        toastType: 'success',
      });
      sender.postMessage({ type: 'war-toast', op: 'swUpdate' });
      setTimeout(() => {
        bridge.stop();
        channel.close();
        sender.close();
      }, 4000);
    });
  },
});
