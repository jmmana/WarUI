import { html } from 'lit';
import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F08',
  title: 'Error states and retry',
  expected:
    'The source fails its first configured attempts. Automatic retries use exponential backoff; 404 errors are not retried automatically. Manual retry tries the source again.',
  controls: [
    {
      name: 'failures',
      label: 'Failure count',
      type: 'number',
      default: 2,
      min: 0,
      max: 5,
    },
    check('auto', 'Auto-retry', true),
    {
      name: 'attempts',
      label: 'Maximum attempts',
      type: 'number',
      default: 4,
      min: 1,
      max: 10,
    },
    choice('error', 'Error type', 'network', [
      'network',
      '500',
      '404',
      'timeout',
    ]),
  ],
  setup(list, values, log, button) {
    let attempts = 0;
    list.itemKey = 'id';
    list.textField = 'name';
    list.retryPolicy = {
      maxAttempts: values.auto ? Number(values.attempts) : 1,
      baseDelay: 500,
      maxDelay: 4000,
      jitter: 0,
      retryOn: (error) => (error as { status?: number }).status !== 404,
    };
    list.errorTemplate = (error, retry) =>
      html`<div role="alert">
        <p>${error instanceof Error ? error.message : String(error)}</p>
        <button type="button" @click=${retry}>Retry</button>
      </div>`;
    list.addEventListener('dataError', (event) => {
      const detail = (event as CustomEvent).detail;
      log(
        `Attempt ${attempts}: ${detail.willRetry ? `retry scheduled after ${Math.min(4000, 500 * 2 ** Math.max(0, detail.attempt - 1))} ms` : 'manual retry required'}`,
      );
    });
    const source = async () => {
      attempts++;
      if (attempts <= Number(values.failures))
        throw Object.assign(
          new Error(`Simulated ${values.error} failure (attempt ${attempts})`),
          { status: Number(values.error) || undefined },
        );
      log(`Succeeded after ${attempts} attempts.`);
      return [{ id: 1, name: 'Loaded successfully' }];
    };
    list.dataSource = source;
    button('Retry', () => list.retry());
    button('Restart failure sequence', () => {
      attempts = 0;
      list.dataSource = () => source();
    });
  },
});
