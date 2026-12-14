import { dataviewExample } from '../../lib/data-view-example.js';
import { choice, check } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F12',
  title: 'Automatic retry policies',
  expected:
    'Retry progress stays in the loading state. Backoff and attempts appear in the log; cancellation stops pending retries.',
  controls: [
    choice('failures', 'Failures before success', '2', ['0', '1', '2', '4']),
    choice('attempts', 'Maximum attempts', '3', ['0', '1', '3', '5']),
    choice('backoff', 'Backoff', 'exponential', [
      'none',
      'fixed',
      'exponential',
    ]),
    choice('delay', 'Base delay (ms)', '500', ['100', '500', '1000']),
    check('jitter', 'Jitter'),
    check('client', 'Retry 4xx'),
    check('status', 'Use 404 errors'),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    let attempts = 0;
    const events: string[] = [];
    element.retryPolicy = {
      maxAttempts: Number(values.attempts),
      backoff: values.backoff as 'none' | 'fixed' | 'exponential',
      baseDelay: Number(values.delay),
      jitter: Boolean(values.jitter),
      shouldRetry: (error) => error.retryable || Boolean(values.client),
    };
    element.onRetry = ({ attempt, delay }) => {
      events.push(
        `${new Date().toISOString()} attempt ${attempt}, delay ${delay} ms`,
      );
      log(events.join('\n'));
    };
    element.data = async ({ signal }) => {
      await wait(100, signal);
      if (++attempts <= Number(values.failures))
        throw {
          message: 'Transient mock failure',
          status: values.status ? 404 : 503,
        };
      return products(5);
    };
    button('Restart', () => {
      attempts = 0;
      events.length = 0;
      void element.load();
    });
    button('Cancel retries', () => element.cancel());
  },
});
