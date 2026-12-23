import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f01-first', 'First name', 'firstName', 'autocomplete="given-name"')}
<div><button type="submit">Submit</button></div>`;

const example: Example = {
  featureId: 'FORM-A02-F01',
  title: 'Register a native input',
  description:
    'register(path) gives name, ref, onChange and onBlur to spread onto a native control; war-form reads it and never takes over its DOM state. A name attribute alone binds it too.',
  expectedBehavior:
    'Typing shows in the panel; Submit says what would be sent; Read values calls getValues().',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'showProps',
      label: 'Show the registration props',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "const input = form.querySelector('input');\nconst bound = form.register('firstName');\nbound.ref(input); // sets name=\"firstName\"\ninput.addEventListener('input', bound.onChange);\ninput.addEventListener('blur', bound.onBlur);",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      actions: {
        'Read values': (form, say) => say(JSON.stringify(form.getValues())),
      },
      panel: (form) => {
        const bound = form.register('firstName');
        return {
          values: form.getValues(),
          ...(values['showProps'] === true && {
            props: Object.fromEntries(
              Object.entries(bound).map(([key, value]) => [
                key,
                typeof value === 'function' ? 'function' : value,
              ]),
            ),
          }),
        };
      },
      setup: (form, say) => {
        const input = form.querySelector('input')!;
        const bound = form.register('firstName');
        bound.ref(input);
        input.addEventListener('input', bound.onChange);
        input.addEventListener('blur', bound.onBlur);
        form.addEventListener('war-form-submit', (event) =>
          say(
            `Submitted ${JSON.stringify((event as CustomEvent<{ values: unknown }>).detail.values)}`,
          ),
        );
      },
    });
  },
};

export default example;
