import type { Example } from '../../lib/examples.js';
import { wait } from '../../lib/form-async-example.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a03f15', 'Username', 'username');

const example: Example = {
  featureId: 'FORM-A03-F15',
  title: 'Stale checks are cancelled',
  description:
    'A new run aborts the signal of the older one for the same field, and an older answer is never applied, even by a validator that ignores the signal. war-form-async-validation-cancelled fires for each; cancelPendingValidation(field), a reset and a removed field abort too.',
  expectedBehavior:
    'Type quickly: the timeline marks earlier requests as cancelled and the message is that of the text in the field. Without cancellation (the naive mode) an old answer can land last.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'cancel',
      label: 'cancellation',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'jitter',
      label: 'latency range (ms)',
      type: 'number',
      default: 1500,
      min: 100,
      max: 3000,
    },
  ],
  sources: demoSources(
    fields,
    "form.asyncValidators = {\n  username: (value, context, signal) => askServer(value, signal),\n};\nform.cancelPendingValidation('username');",
  ),
  async render(target, values) {
    const range = Number(values['jitter'] ?? 1500);
    const isNaive = values['cancel'] === false;
    const timeline = createElement(target, 'ol', {
      'aria-label': 'Request timeline',
    });
    const result = createElement(target, 'p', { 'data-result': '' });
    let count = 0;
    const ask = async (value: unknown, signal: AbortSignal) => {
      const item = createElement(target, 'li', {});
      // The first answers are the slowest, so that the order shows.
      const latency = 100 + Math.round((range - 100) / (1 + count++));
      item.textContent = `"${String(value)}" (${latency} ms): waiting`;
      timeline.append(item);
      signal.addEventListener('abort', () => {
        item.textContent = `"${String(value)}" (${latency} ms): cancelled`;
      });
      await wait(latency);
      if (!signal.aborted)
        item.textContent = `"${String(value)}" (${latency} ms): answered`;
      return `Checked "${String(value)}".`;
    };
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        submitBlockingSeverities: ['error'],
        asyncValidators: isNaive
          ? {}
          : {
              username: (
                value: unknown,
                _context: unknown,
                signal: AbortSignal,
              ) => ask(value, signal),
            },
      },
      panel: (element) => ({ errors: element.getErrors() }),
    });
    target.append(timeline, result);
    if (!isNaive) return;
    const input = form.querySelector('input')!;
    input.addEventListener('input', () => {
      void ask(input.value, new AbortController().signal).then((answer) => {
        result.textContent =
          answer === `Checked "${input.value}".`
            ? answer
            : `${answer} Stale: the field holds "${input.value}".`;
      });
    });
  },
};

export default example;
