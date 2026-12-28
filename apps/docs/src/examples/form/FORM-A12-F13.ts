import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f13-email', 'Email', 'email', 'type="email" value="ana@example.com" required')}
<button type="submit">Delete account</button>`;

const example: Example = {
  featureId: 'FORM-A12-F13',
  title: 'Lifecycle callbacks and a cancellable start',
  description:
    'The order is `onBeforeSubmit`, the checks, `onSubmitStart`, success or error, `onSubmitSettled`. `onBeforeSubmit` calls the submit off with false or a promise of false.',
  expectedBehavior:
    'The timeline lists each call. Declining shows beforeSubmit and cancelled, and nothing starts.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'confirm',
      label: 'The user agrees',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'outcome',
      label: 'Outcome',
      type: 'select',
      default: 'success',
      options: ['success', 'error'].map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    'form.onBeforeSubmit = () => askToConfirm();\nform.onSubmitStart = () => log("start");\nform.onSubmitSettled = ({ status }) => log(status);',
  ),
  async render(target, values) {
    const log = createElement(target, 'ol', { 'aria-label': 'Timeline' });
    const start = Date.now();
    const add = (text: string) => {
      const item = createElement(log, 'li', {});
      const time = createElement(log, 'small', {});
      time.textContent = ` +${Date.now() - start} ms`;
      item.append(text, time);
      log.append(item);
    };
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        onBeforeSubmit: async () => {
          add('beforeSubmit');
          await sleep(50);
          if (values['confirm'] === false) add('cancelled');
          return values['confirm'] !== false;
        },
        onSubmitStart: () => add('submitStart'),
        onSubmit: async () => {
          await sleep(100);
          if (values['outcome'] === 'error') throw new Error('no');
        },
        onSubmitSuccess: () => add('success'),
        onSubmitError: () => add('error'),
        onSubmitSettled: ({ status }) => add(`settled: ${status}`),
      },
      actions: { 'Clear timeline': () => log.replaceChildren() },
      panel: (element) => ({ submitCount: element.submitCount }),
    });
    form.after(log);
  },
};

export default example;
