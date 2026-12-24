import type { Example } from '../../lib/examples.js';
import { wait } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const names = ['rent', 'food', 'travel', 'savings'];

const fields = `${names
  .map((name) => field(`a03f20-${name}`, name, name, 'type="number"'))
  .join('\n')}
<p>Total: <output data-total>0</output></p>`;

const example: Example = {
  featureId: 'FORM-A03-F20',
  title: 'Checks of the whole form',
  description:
    'formValidators read all the values; what they say without a path is in form.errors, apart from the field errors, and { path: message } goes to a field. formAsyncValidators answer later and are cancelled when superseded. formValidateOn: "change" runs them once per tick; war-form-form-validated reports each run and form.valid counts every message.',
  expectedBehavior:
    'A total other than the target shows the difference; the message goes as soon as the total matches.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'target', label: 'target total', type: 'number', default: 100 },
    {
      name: 'quota',
      label: 'async server quota check',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'trigger',
      label: 'formValidateOn',
      type: 'select',
      default: 'change',
      options: ['change', 'submit'].map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    "form.formValidateOn = 'change';\nform.formValidators = [\n  (values) => (Number(values.rent) + Number(values.food) === 100 ? null : 'The total must be 100.'),\n];",
  ),
  async render(target, values) {
    const goal = Number(values['target'] ?? 100);
    const add = (all: Record<string, unknown>) =>
      names.reduce((sum, name) => sum + Number(all[name] || 0), 0);
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        formValidateOn: String(values['trigger'] ?? 'change') as 'change',
        formValidators: [
          (all: Record<string, unknown>) => {
            const total = add(all);
            target.querySelector('[data-total]')!.textContent = String(total);
            return total === goal
              ? null
              : `The total is ${total}: ${goal - total} to go.`;
          },
        ],
        formAsyncValidators:
          values['quota'] === true
            ? [
                async (all: unknown) => {
                  await wait(300);
                  return Number((all as Record<string, unknown>)['travel']) > 30
                    ? 'The server allows 30 for travel.'
                    : null;
                },
              ]
            : [],
      },
      panel: (element) => ({ errors: element.errors, valid: element.valid }),
    });
    form.addEventListener('war-form-form-validated', () =>
      form.requestUpdate(),
    );
  },
};

export default example;
