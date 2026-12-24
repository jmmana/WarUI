import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f16-name', 'Name', 'name', 'value="Ana"')}
<button type="submit">Send order</button>
<button type="button" data-retry>Retry</button>`;

const example: Example = {
  featureId: 'FORM-A12-F16',
  title: 'Manual retry after failure',
  description:
    'After a send fails, times out or is called off, `canRetry` is true and `retrySubmit()` sends again: the values of now, checked, with `retryPayload="current"`, or the same values unchecked with `previous`. `lastSubmission` says what went.',
  expectedBehavior:
    'The first send fails. Change the name and press Retry: `current` sends the new name, `previous` the one that failed.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'previous',
      label: 'retryPayload previous',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.retryPayload = 'previous';\nretryButton.onclick = () => form.canRetry && form.retrySubmit();",
  ),
  async render(target, values) {
    const sent: unknown[] = [];
    await renderFormDemo(target, {
      fields,
      properties: {
        retryPayload: values['previous'] === true ? 'previous' : 'current',
        onSubmit: (payload) => {
          sent.push(payload);
          if (sent.length === 1) throw new Error('Server unavailable');
        },
      },
      panel: (form) => ({ canRetry: form.canRetry ?? false, sent }),
    });
    const retry = target.querySelector<HTMLButtonElement>('[data-retry]');
    retry?.addEventListener('click', () => {
      const form = target.querySelector('war-form');
      if (form?.canRetry) void form.retrySubmit?.();
    });
  },
};

export default example;
