import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState } from '../../lib/form-submit-example.js';

const fields = `${field('a12f17-report', 'Report', 'report', 'value="Pump 4"')}
<button type="submit">Send report</button>
<button type="button" data-cancel>Cancel retry</button>
<p data-countdown></p>`;

type Status = { status?: number };

const PRESETS: Record<string, (error: unknown) => boolean> = {
  network: (error) => (error as Status).status === undefined,
  '5xx': (error) => ((error as Status).status ?? 0) >= 500,
  all: () => true,
};

const createOptions = (values: readonly string[]) =>
  values.map((value) => ({ label: value, value }));

/** Says the wait in a line that is not live: the form announces each attempt. */
const renderCountdown = (target: HTMLElement, total: number) => {
  const line = target.querySelector('[data-countdown]')!;
  const timer = setInterval(() => {
    const form = target.querySelector('war-form');
    if (!form) return clearInterval(timer);
    const { retryAttempt, nextRetryAt } = form;
    const seconds = Math.ceil(((nextRetryAt ?? 0) - Date.now()) / 1000);
    line.textContent = retryAttempt
      ? `Retrying (attempt ${retryAttempt} of ${total})${nextRetryAt ? ` in ${seconds}s` : ''}`
      : '';
  }, 200);
};

const example: Example = {
  featureId: 'FORM-A12-F17',
  title: 'Automatic retry with backoff',
  description:
    '`retryPolicy` sends again after a failure, waiting `min(maxDelay, baseDelay * 2^n)`; with `jitter`, a random time between half of that and all of it. `shouldRetry(error, attempt)` says which errors qualify, and a refusal with field messages never does. The status stays `pending`, `retryAttempt` and `nextRetryAt` say where it is and `cancelRetry()` ends in `aborted`. Edits made while it waits are not sent.',
  expectedBehavior:
    'The server fails twice and then saves: the third attempt succeeds. A 422 under the `network` preset fails at once.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'attempts', label: 'maxAttempts', type: 'number', default: 4 },
    { name: 'delay', label: 'baseDelay (ms)', type: 'number', default: 2000 },
    { name: 'jitter', label: 'jitter', type: 'checkbox', default: false },
    {
      name: 'preset',
      label: 'shouldRetry',
      type: 'select',
      options: createOptions(Object.keys(PRESETS)),
      default: 'network',
    },
    {
      name: 'failure',
      label: 'The server fails with',
      type: 'select',
      options: createOptions(['network', '503', '422']),
      default: 'network',
    },
  ],
  sources: demoSources(
    fields,
    'form.retryPolicy = { maxAttempts: 4, baseDelay: 2000 };\nform.shouldRetry = (error) => error.status === undefined;\ncancelButton.onclick = () => form.cancelRetry();',
  ),
  async render(target, values) {
    let calls = 0;
    const total = Number(values['attempts'] ?? 4);
    const status = Number(values['failure']) || undefined;
    await renderFormDemo(target, {
      fields,
      properties: {
        retryPolicy: {
          maxAttempts: total,
          baseDelay: Number(values['delay'] ?? 2000),
          jitter: values['jitter'] === true,
        },
        shouldRetry: PRESETS[String(values['preset'] ?? 'network')]!,
        onSubmit: () => {
          if (++calls > 2) return 'Saved';
          throw Object.assign(new Error('The send failed'), { status });
        },
      },
      panel: (form) => ({ ...getSubmitState(form), calls }),
    });
    renderCountdown(target, total);
    target
      .querySelector('[data-cancel]')
      ?.addEventListener('click', () =>
        target.querySelector('war-form')?.cancelRetry?.(),
      );
  },
};

export default example;
