import type { Example } from '../../lib/examples.js';
import { wait } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a03f22-user', 'User name', 'user')}
${field('a03f22-mail', 'Email (starts invalid)', 'email', 'value="ana@"')}
${field('a03f22-age', 'Age (starts invalid)', 'age', 'type="number" value="12"')}
<div><label for="a03f22-note">Note</label><textarea id="a03f22-note" name="note"></textarea></div>
<ol data-steps aria-label="Submit pipeline"></ol>`;

const example: Example = {
  featureId: 'FORM-A03-F22',
  title: 'What a submit does, in order',
  description:
    'A submit ends the typing pauses, runs every check, waits for the async ones and then either calls onSubmit once or calls onInvalidSubmit with { valid, errors, warnings, infos } and focuses the first invalid field of the page, opening a closed section. form.submitting and aria-disabled on the button cover the wait, repeats are ignored, submitTimeoutMs applies onAsyncFailure to a slow check and a value changed meanwhile is checked again.',
  expectedBehavior:
    'The steps read flush, checks, async wait and decision; an invalid form focuses the email.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'focus',
      label: 'focusFirstInvalid',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'scroll',
      label: 'scrollBehavior',
      type: 'select',
      default: 'instant',
      options: ['smooth', 'instant', 'none'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'limit', label: 'submitTimeoutMs', type: 'number', default: 3000 },
  ],
  sources: demoSources(
    fields,
    'form.submitTimeoutMs = 3000;\nform.onSubmit = async (values) => send(values);\nform.onInvalidSubmit = ({ errors }) => console.log(errors);',
  ),
  async render(target, values) {
    const say = (step: string) => {
      const item = target.ownerDocument.createElement('li');
      item.textContent = step;
      target.querySelector('[data-steps]')!.append(item);
    };
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Register</button>`,
      properties: {
        focusFirstInvalid: values['focus'] !== false,
        scrollBehavior: String(values['scroll'] ?? 'instant') as 'instant',
        submitTimeoutMs: Number(values['limit'] ?? 3000),
        fields: {
          user: { rules: { required: true } },
          email: { rules: { required: true, email: true } },
          age: { rules: { min: 18 } },
        },
        asyncValidators: {
          user: async (value) => {
            await wait(600);
            return value === 'admin' ? 'That name is taken.' : null;
          },
        },
        onSubmit: () => say('decision: onSubmit, the values are sent'),
        onInvalidSubmit: (report) =>
          say(`decision: invalid, ${Object.keys(report.errors).join(', ')}`),
      },
      panel: (element) => ({
        submitting: element.submitting,
        submitCount: element.submitCount,
      }),
    });
    // The button's click comes before the form's own work.
    form.querySelector('[type="submit"]')!.addEventListener('click', () => {
      target.querySelector('[data-steps]')!.replaceChildren();
      say('flush: typing pauses end');
      say('checks: rules and validators');
    });
    form.addEventListener('war-form-async-validation-start', () =>
      say('await: an async check is on its way'),
    );
  },
};

export default example;
