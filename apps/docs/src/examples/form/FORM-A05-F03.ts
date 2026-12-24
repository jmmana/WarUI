import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f03', 'Name', 'name')}
${field('a05f03-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F03',
  title: 'Error placement',
  description:
    'errorPlacement writes a message below, above or at the inline end of its field; errorContainer names another element; reserveErrorSpace keeps the line there so nothing moves.',
  expectedBehavior:
    'Every placement keeps aria-describedby. inline-end goes below on a narrow screen and mirrors right to left. With reserved space the next field does not jump.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'placement',
      label: 'errorPlacement',
      type: 'select',
      default: 'below',
      options: [
        { value: 'below', label: 'below' },
        { value: 'above', label: 'above' },
        { value: 'inline-end', label: 'inline-end' },
      ],
    },
    ,
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.errorPlacement = 'above';\nform.reserveErrorSpace = true;",
  ),
  async render(target, values) {
    const rules = { rules: { required: true } };
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        errorPlacement: values['placement'] as 'below',
        reserveErrorSpace: true,
        fields: { name: rules, mail: rules },
      },
      panel: (element) => element.getErrors(),
      actions: { Check: (element) => element.validate() },
    });
    form.dir = values['direction'] === 'rtl' ? 'rtl' : 'ltr';
  },
};

export default example;
