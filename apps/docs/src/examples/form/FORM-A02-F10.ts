import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field(
  'a02f10-phone',
  'Phone',
  'phone',
  'inputmode="tel" maxlength="14"',
);

const toDigits = (text: unknown): string =>
  String(text).replace(/\D/g, '').slice(0, 10);

const formatPhone = (value: unknown): string => {
  const digits = String(value);
  if (digits.length < 4) return digits;
  const rest = digits.slice(6);
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}${rest && `-${rest}`}`;
};

const example: Example = {
  featureId: 'FORM-A02-F10',
  title: 'Format transform and timing',
  description:
    'format makes the text shown and is never stored. formatOn says when typed text is formatted again: blur (default), change on each keystroke, or never. Writes from code always format, and preserveCaret keeps the caret after the same letters and digits.',
  expectedBehavior:
    'With blur the number is formatted on leaving; with change, while typing.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'formatOn',
      label: 'formatOn',
      type: 'select',
      default: 'blur',
      options: ['change', 'blur', 'never'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'caret', label: 'preserveCaret', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    "form.fields = { phone: { parse: toDigits, format: formatPhone, formatOn: 'change' } };\nform.setValue('phone', '5551234567');",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        fields: {
          phone: {
            parse: toDigits,
            format: formatPhone,
            formatOn: String(values['formatOn'] ?? 'blur') as 'blur',
            preserveCaret: values['caret'] !== false,
          },
        },
      },
      actions: {
        'Set 5551234567': (form) => form.setValue('phone', '5551234567'),
      },
      panel: (form) => ({
        value: form.getValue('phone'),
        shown: form.getRawValue('phone'),
      }),
    });
  },
};

export default example;
