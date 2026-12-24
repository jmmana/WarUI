import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f24', 'Code', 'code', 'maxlength="40"')}`;

const example: Example = {
  featureId: 'FORM-A05-F24',
  title: 'Mixed directions',
  description:
    'Typed text and labels keep their own direction inside a message; the marks are not read aloud. bidiIsolateInterpolations false turns it off.',
  expectedBehavior:
    'With isolation on, a Hebrew value does not reorder the words around it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'isolate',
      label: 'isolate',
      type: 'select',
      default: 'on',
      options: [
        { value: 'on', label: 'on' },
        { value: 'off', label: 'off' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.messages = { code: '{value} is not a code' };",
  ),
  async render(target, values) {
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        bidiIsolateInterpolations: values['isolate'] !== 'off',
        messages: { code: '{value} (123) is not a code' },
        fields: { code: { rules: { pattern: '[0-9]+' } } },
      },
      panel: (element) => element.getErrors(),
    });
    form.dir = values['isolate'] === 'rtl' ? 'rtl' : 'ltr';
  },
};

export default example;
