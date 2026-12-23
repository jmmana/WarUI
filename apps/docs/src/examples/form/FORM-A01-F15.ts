import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f15-name', 'Name', 'name')}
${field('a01f15-city', 'City', 'city')}
<div role="log" aria-live="off" aria-label="Changes" data-log></div>`;

const example: Example = {
  featureId: 'FORM-A01-F15',
  title: 'Form-level subscription',
  description:
    'subscribe(listener) calls the listener with the next and the previous state after each change and returns how to stop.',
  expectedBehavior: 'Each change adds a line to the log; after Unsubscribe no more lines appear.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "const unsubscribe = form.subscribe((state, previous) => console.log(state, previous));\nunsubscribe();",
  ),
  async render(target) {
    let stop = () => {};
    await renderFormDemo(target, {
      fields,
      actions: { Unsubscribe: (_form, say) => (stop(), say('Unsubscribed')) },
      panel: (form) => form.formState.values,
      setup: (form) => {
        const log = form.querySelector('[data-log]')!;
        stop = form.subscribe((next, previous) => {
          const changed = Object.keys(next).filter(
            (key) => next[key as keyof typeof next] !== previous[key as keyof typeof next],
          );
          const line = document.createElement('div');
          line.textContent = `Changed: ${changed.join(', ')}`;
          log.append(line);
        });
      },
    });
  },
};

export default example;
