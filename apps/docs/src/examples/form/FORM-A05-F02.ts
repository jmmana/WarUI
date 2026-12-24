import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f02', 'Name', 'name')}
${field('a05f02-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F02',
  title: 'Error display modes',
  description:
    'errorDisplayMode says when a checked message shows: immediate, touched, dirty or submitted. Values are checked in every mode; revalidateMode (change or blur) applies after the first submit.',
  expectedBehavior:
    'immediate shows at once; touched after a field is left; dirty after it was changed and left; submitted only after Save. Reset hides them again.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'errorDisplayMode',
      type: 'select',
      default: 'touched',
      options: [
        { value: 'touched', label: 'touched' },
        { value: 'immediate', label: 'immediate' },
        { value: 'dirty', label: 'dirty' },
        { value: 'submitted', label: 'submitted' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.errorDisplayMode = 'touched';\nform.fields = { name: { rules: { required: true } }, mail: { rules: { required: true } } };",
  ),
  async render(target, values) {
    const rules = { rules: { required: true } };
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        errorDisplayMode: values['mode'] as 'touched',
        fields: { name: rules, mail: rules },
      },
      panel: (form) => ({ held: form.getErrors() }),
    });
  },
};

export default example;
