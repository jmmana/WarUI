import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F11',
  title: 'No telemetry, verifiable',
  description: 'The toast code never uses the network.',
  expectedBehavior:
    'While a toast is used, no request is made. A test also scans the source for network APIs.',

  code: '// Nothing to configure: no fetch, XHR, beacon or WebSocket in the toast sources.',
  run({ toast, button, log }) {
    button('Use toasts and count requests', () => {
      const before = performance.getEntriesByType('resource').length;
      toast.success('Used offline', { duration: 1000 });
      toast.error('Still nothing sent', { duration: 1000 });
      setTimeout(
        () =>
          log(
            `new network requests: ${performance.getEntriesByType('resource').length - before}`,
          ),
        100,
      );
    });
  },
});
