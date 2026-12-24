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
  expectedBehavior: 'Each change adds a line to the log; while unsubscribed no more lines appear.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "const unsubscribe = form.subscribe((state, previous) => console.log(state, previous));\nunsubscribe();",
  ),
  async render(target) {
    let toggle = (): string => '';
    await renderFormDemo(target, {
      fields,
      actions: {
        'Subscribe / unsubscribe': (_form, say) => say(toggle()),
        'Clear log': (form) => form.querySelector('[data-log]')!.replaceChildren(),
      },
      panel: (form) => form.formState.values,
      setup: (form) => {
        const log = form.querySelector('[data-log]')!;
        let stop: (() => void) | undefined;
        toggle = () => {
          if (stop) {
            stop();
            stop = undefined;
            return 'Unsubscribed';
          }
          stop = form.subscribe((next, previous) => {
            const changed = Object.keys(next).filter(
              (key) => next[key as keyof typeof next] !== previous[key as keyof typeof next],
            );
            const line = document.createElement('div');
            line.textContent = `Changed: ${changed.join(', ')}`;
            log.append(line);
          });
          return 'Subscribed';
        };
        toggle();
      },
    });
  },
};

export default example;
