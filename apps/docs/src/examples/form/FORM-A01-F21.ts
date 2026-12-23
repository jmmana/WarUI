import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a01f21-price', 'Price', 'price', 'inputmode="decimal"');

/** Text in the given locale to a number; undefined when it is not one. */
const createParser = (locale: string) => {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234.5);
  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return (text: unknown): number | null | undefined => {
    const plain = String(text)
      .replaceAll(getPart('group'), '')
      .replace(getPart('decimal'), '.')
      .trim();
    if (!plain) return null;
    return /^-?\d+(\.\d+)?$/.test(plain) ? Number(plain) : undefined;
  };
};

const example: Example = {
  featureId: 'FORM-A01-F21',
  title: 'Model and display values',
  description:
    'fields[path].parse turns the text into the value the form holds and format turns it back. Text that cannot be parsed stays on screen and is flagged.',
  expectedBehavior:
    'The panel holds numbers. The price is formatted on leaving the field, so the caret stays put while typing.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: ['en-US', 'es-CO', 'de-DE'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'onBlur',
      label: 'Format on blur only',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = {\n  price: { parse: toNumber, format: (value) => money.format(value), formatOn: 'blur' },\n};\nawait form.getValues(); // { price: 1234.5 }\nform.getDisplayValue('price'); // '1,234.50'",
  ),
  async render(target, values) {
    const locale = String(values['locale'] ?? 'en-US');
    const money = new Intl.NumberFormat(locale, { minimumFractionDigits: 2 });
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { price: 1234.5 },
        fields: {
          price: {
            parse: createParser(locale),
            format: (value) =>
              typeof value === 'number' ? money.format(value) : '',
            formatOn: values['onBlur'] === false ? 'input' : 'blur',
          },
        },
      },
      panel: (form) => ({
        model: form.formState.values,
        display: form.getDisplayValue('price'),
      }),
    });
  },
};

export default example;
