import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f02-user', 'User name', 'user', 'value="ana"')}
<button type="submit">Sign up</button>`;

const example: Example = {
  featureId: 'FORM-A12-F02',
  title: 'Pending state while submitting',
  description:
    'While the promise of `onSubmit` is open, `formState.submitStatus` is `pending`, `isSubmitting` is true, the form has `aria-busy` and another submit does nothing.',
  expectedBehavior:
    'The status goes idle, pending, then success. The button reads "Submitting…" meanwhile and focus stays.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'Server latency (seconds)',
      type: 'number',
      default: 2,
      min: 0,
      max: 5,
    },
    {
      name: 'spinner',
      label: 'Show spinner in button',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'badge',
      label: 'Show status badge',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.onSubmit = () => send();\nform.subscribe((state) => {\n  button.textContent = state.submitStatus === 'pending' ? 'Submitting…' : 'Sign up';\n});",
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 2) * 1000;
    const form = await renderFormDemo(target, {
      fields,
      properties: { onSubmit: () => sleep(latency) },
      panel: getSubmitState,
    });
    const badge = createElement(target, 'output', {
      'aria-label': 'Submit status',
    });
    badge.hidden = values['badge'] === false;
    form.before(badge);
    const button = form.querySelector('button[type="submit"]')!;
    const spinner = createElement(target, 'span', { 'aria-hidden': 'true' });
    spinner.textContent = '⏳ ';
    const paint = () => {
      const status = form.formState.submitStatus ?? 'idle';
      badge.textContent = status;
      button.textContent = status === 'pending' ? 'Submitting…' : 'Sign up';
      if (status === 'pending' && values['spinner'] !== false)
        button.prepend(spinner);
    };
    form.subscribe(paint);
    paint();
  },
};

export default example;
