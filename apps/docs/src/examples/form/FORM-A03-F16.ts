import type { Example } from '../../lib/examples.js';
import { askServer } from '../../lib/form-async-example.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a03f16', 'Username', 'username');

const example: Example = {
  featureId: 'FORM-A03-F16',
  title: 'Timeouts and failures',
  description:
    'asyncTimeoutMs aborts a late check and reports it as asyncTimeout; a rejection is asyncFailed. onAsyncFailure says whether either is an error, a warning or ignored. retry(field) asks the async validators of the field again, and war-form-async-validation-failed fires each time.',
  expectedBehavior:
    'A late or failed check shows its message by the policy; a warning lets the form be sent. Retry runs the check again.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'rate',
      label: 'failure rate (%)',
      type: 'number',
      default: 50,
      min: 0,
      max: 100,
    },
    {
      name: 'timeout',
      label: 'asyncTimeoutMs',
      type: 'number',
      default: 2000,
      min: 10,
      max: 5000,
    },
    {
      name: 'policy',
      label: 'onAsyncFailure',
      type: 'select',
      default: 'error',
      options: ['error', 'warning', 'ignore'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'retry', label: 'Retry button', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    "form.asyncTimeoutMs = 2000;\nform.onAsyncFailure = 'warning';\nbutton.onclick = () => form.retry('username');",
  ),
  async render(target, values) {
    const rate = Number(values['rate'] ?? 50) / 100;
    let calls = 0;
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        asyncTimeoutMs: Number(values['timeout'] ?? 2000),
        onAsyncFailure: String(values['policy'] ?? 'error') as 'error',
        asyncValidators: {
          username: (value: unknown, _context: unknown, signal: AbortSignal) =>
            // Spread evenly, so that the same steps fail every time.
            askServer(
              value,
              300,
              signal,
              Math.floor((calls + 1) * rate) > Math.floor(calls++ * rate),
            ),
        },
      },
      panel: (element) => ({
        errors: element.getErrors(),
        warnings: element.getFieldState('username').warnings,
      }),
    });
    if (values['retry'] === false) return;
    const retry = createElement(target, 'button', { type: 'button' });
    retry.textContent = 'Retry the username check';
    retry.addEventListener('click', () => void form.retry?.('username'));
    target.append(retry);
  },
};

export default example;
