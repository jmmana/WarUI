import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f04-holder', 'Card holder', 'holder', 'value="Ana Diaz"')}
${field('a12f04-zip', 'Postal code', 'zip', 'value="050001"')}
<button type="submit">Pay</button>`;

const outcomes = ['503', 'network error', 'thrown exception', 'success'];

const example: Example = {
  featureId: 'FORM-A12-F04',
  title: 'Failure state with a form-level error',
  description:
    'A rejected or thrown handler sets `submitFailed` and `submitError`, shows a message for the whole form and runs `onSubmitError(error, values)`. What was typed stays. `errorFocus="summary"` moves focus to the summary.',
  expectedBehavior:
    'The summary appears, submitFailed is true and the values do not change.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'outcome',
      label: 'Server outcome',
      type: 'select',
      default: '503',
      options: outcomes.map((value) => ({ value, label: value })),
    },
    {
      name: 'focus',
      label: 'Focus the error summary',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'message',
      label: 'Error message',
      type: 'text',
      default: 'The payment did not go through. Try again.',
    },
  ],
  sources: demoSources(
    fields,
    "form.errorSummary = true;\nform.errorFocus = 'summary';\nform.messages = {};\nform.onSubmit = () => pay();\nform.onSubmitError = (error, values) => report(error);",
  ),
  async render(target, values) {
    const outcome = String(values['outcome'] ?? '503');
    const message = String(
      values['message'] ?? 'The payment did not go through. Try again.',
    );
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: true,
        errorFocus: values['focus'] === false ? 'none' : 'summary',
        onSubmit: async () => {
          await sleep(50);
          if (outcome === 'network error')
            throw new TypeError('Failed to fetch');
          if (outcome === 'thrown exception') throw 'boom';
          // An answer with `errors` is a refusal; without a field it is for the form.
          if (outcome === '503')
            return { status: 503, errors: { '': message } };
          return { status: 200 };
        },
      },
      panel: getSubmitState,
    });
    const report = createElement(target, 'p', { 'data-report': '' });
    form.after(report);
    form.onSubmitError = (error) => {
      const { status } = (error ?? {}) as { status?: number };
      report.textContent = `onSubmitError: ${status ?? String(error)}`;
    };
  },
};

export default example;
