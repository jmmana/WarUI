import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f03-email', 'Email', 'email', 'type="email" value="ana@example.com"')}
<button type="submit">Subscribe</button>`;

const example: Example = {
  featureId: 'FORM-A12-F03',
  title: 'Success state and confirmation',
  description:
    'After the handler resolves, `submitSucceeded` is true, `submitResult` holds its answer and `onSubmitSuccess(result, values)` runs. With `clearSuccessOnChange` the next edit takes the flag back.',
  expectedBehavior:
    'A banner with the answer of the server shows once, politely. With clearSuccessOnChange, typing hides it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'clear',
      label: 'clearSuccessOnChange',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'message',
      label: 'Server response message',
      type: 'text',
      default: 'Check your mail to confirm.',
    },
    {
      name: 'latency',
      label: 'Server latency (seconds)',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
  ],
  sources: demoSources(
    fields,
    'form.clearSuccessOnChange = true;\nform.onSubmit = () => subscribe();\nform.onSubmitSuccess = (result, values) => thank(result);',
  ),
  async render(target, values) {
    let calls = 0;
    const latency = Number(values['latency'] ?? 1) * 1000;
    const message = String(values['message'] ?? 'Check your mail to confirm.');
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        clearSuccessOnChange: values['clear'] !== false,
        onSubmit: async () => {
          await sleep(latency);
          return { message };
        },
      },
      panel: getSubmitState,
    });
    const banner = createElement(target, 'p', {
      role: 'status',
      'data-banner': '',
    });
    const count = createElement(target, 'p', { 'data-calls': '' });
    form.before(banner);
    form.after(count);
    form.onSubmitSuccess = () =>
      (count.textContent = `onSubmitSuccess calls: ${++calls}`);
    form.subscribe((state) => {
      const result = state.submitResult as { message: string } | undefined;
      banner.textContent = state.submitSucceeded ? (result?.message ?? '') : '';
    });
  },
};

export default example;
