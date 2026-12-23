import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a03f10', 'Username (3 letters or more)', 'username')}
<p>Checks run: <output data-runs>0</output></p>`;

const example: Example = {
  featureId: 'FORM-A03-F10',
  title: 'Debounced validation',
  description:
    'debounceMs holds the check of a change until the typing pauses; fields[path].debounceMs overrides it. Leaving the field runs what waits (flushOnBlur), and a submit checks everything at once.',
  expectedBehavior:
    'Fast typing gives one run after the pause. With flushOnBlur, leaving the field does not wait.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'debounceMs',
      label: 'debounceMs',
      type: 'number',
      default: 400,
      min: 0,
      max: 2000,
    },
    {
      name: 'flushOnBlur',
      label: 'flushOnBlur',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.validateOn = 'change';\nform.debounceMs = 400;\nform.validators = { username: (value) => (String(value).length >= 3 ? null : 'Use 3 letters or more.') };",
  ),
  async render(target, values) {
    let runs = 0;
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        debounceMs: Number(values['debounceMs'] ?? 400),
        flushOnBlur: values['flushOnBlur'] !== false,
        validators: {
          username: (value: unknown) => {
            target.querySelector('[data-runs]')!.textContent = String(++runs);
            return String(value).length >= 3 ? null : 'Use 3 letters or more.';
          },
        },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
