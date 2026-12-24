import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const FIELDS =
  '<div><label for="a03f02">Review (required length)</label><textarea id="a03f02" name="review" rows="4"></textarea></div>';

const example: Example = {
  featureId: 'FORM-A03-F02',
  title: 'Length rules',
  description:
    "rules.minLength and rules.maxLength have their own keys and give min, max and actual to the message. length.countMode 'graphemes' counts an emoji as one, length.skipEmpty leaves an empty value to required, and the count beside the field is read politely.",
  expectedBehavior:
    'Fewer than the minimum or more than the maximum shows a message with the current count.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'min', label: 'minLength', type: 'number', default: 20 },
    { name: 'max', label: 'maxLength', type: 'number', default: 500 },
    {
      name: 'mode',
      label: 'countMode',
      type: 'select',
      default: 'code-units',
      options: [
        { value: 'code-units', label: 'code-units' },
        { value: 'graphemes', label: 'graphemes' },
      ],
    },
    { name: 'skip', label: 'skip when empty', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    FIELDS,
    'form.fields = { review: { rules: { minLength: 20, maxLength: 500 } } };',
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${FIELDS}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: {
          review: {
            rules: {
              minLength: Number(values['min'] ?? 20),
              maxLength: Number(values['max'] ?? 500),
              length: {
                countMode:
                  values['mode'] === 'graphemes' ? 'graphemes' : 'code-units',
                skipEmpty: values['skip'] !== false,
              },
            },
          },
        },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
