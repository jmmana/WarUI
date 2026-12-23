import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const MARKUP: Record<string, string> = {
  text: field('a03f01', 'Full name (required)', 'answer'),
  checkbox:
    '<div><label><input type="checkbox" name="answer" /> I agree (required)</label></div>',
  select:
    '<div><label for="a03f01">Plan (required)</label><select id="a03f01" name="answer"><option value="">Choose</option><option>Free</option><option>Pro</option></select></div>',
};

const example: Example = {
  featureId: 'FORM-A03-F01',
  title: 'Required field',
  description:
    "fields[path].rules.required reports an empty value: '', null, undefined, an empty list and an unticked checkbox, but not 0. trimWhitespace counts spaces as empty and message replaces the text. getFieldState(path) gives errors and invalid, and war-form-field-validated tells each check.",
  expectedBehavior:
    'Clear the field, or type only spaces with trimWhitespace on, to see the message. Turning required off removes it at once.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'required', label: 'required', type: 'checkbox', default: true },
    { name: 'trim', label: 'trimWhitespace', type: 'checkbox', default: true },
    {
      name: 'message',
      label: 'Custom message',
      type: 'text',
      default: 'Please tell us your name.',
    },
    {
      name: 'type',
      label: 'Field type',
      type: 'select',
      default: 'text',
      options: [
        { value: 'text', label: 'text' },
        { value: 'checkbox', label: 'checkbox' },
        { value: 'select', label: 'select' },
      ],
    },
  ],
  sources: demoSources(
    MARKUP['text']!,
    "form.fields = { answer: { rules: { required: { trimWhitespace: true } } } };\nform.addEventListener('war-form-field-validated', (event) => log(event.detail));",
  ),
  async render(target, values) {
    const message = String(values['message'] ?? '');
    const required = values['required'] !== false && {
      trimWhitespace: values['trim'] !== false,
      ...(message && { message }),
    };
    await renderFormDemo(target, {
      fields: `${MARKUP[String(values['type'] ?? 'text')]!}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: { answer: { rules: { required } } },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
