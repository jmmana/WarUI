import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f07', 'Code', 'code')}
${field('a05f07-n', 'Amount', 'amount', 'type="number"')}`;

const example: Example = {
  featureId: 'FORM-A05-F07',
  title: 'Function templates and plurals',
  description:
    'A message may be a function of the slots, with { path, locale }, or a plural of the catalog. Numbers are written the way of the locale.',
  expectedBehavior:
    'One or several missing characters read differently; 1000 is 1,000 in English and 1.000 in German.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'de', label: 'de' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.messages = {\n  minLength: {\n    type: 'plural',\n    argument: 'min',\n    variants: { one: 'One character at least', other: '{min} characters at least' },\n  },\n  max: (slots) => 'No more than ' + slots.max,\n};",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        locale: values['locale'] as string,
        messages: {
          minLength: {
            type: 'plural',
            argument: 'min',
            variants: {
              one: 'One character at least',
              other: '{min} characters at least',
            },
          },
          max: 'No more than {max}',
          required: (slots, context) =>
            `${String(slots['label'])} is needed (${context.locale})`,
        },
        fields: {
          code: { rules: { required: true, minLength: 3 } },
          amount: { rules: { max: 1000 } },
        },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
