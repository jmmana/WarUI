import type { WarFormFieldOptions } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a02f09-amount', 'Amount', 'amount');

const toNumber = (text: unknown): number =>
  Number(String(text).replaceAll(',', ''));

const PRESETS: Record<string, NonNullable<WarFormFieldOptions['parse']>> = {
  currency: toNumber,
  uppercase: (text) => String(text).toUpperCase(),
  'csv-to-array': (text) =>
    String(text)
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean),
  throws: (text) => {
    if (/\d/.test(String(text))) throw new Error('no digits');
    return text;
  },
};

const example: Example = {
  featureId: 'FORM-A02-F09',
  title: 'Parse transform',
  description:
    'parse(raw, { path, previous }) makes the held value from the text, at once and never async. A throw, or text it cannot read, keeps the previous value and shows a field error. getRawValue() answers the text.',
  expectedBehavior:
    'The held value is parsed while the field keeps what was typed.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'Parse preset',
      type: 'select',
      default: 'currency',
      options: ['none', ...Object.keys(PRESETS)].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'showRaw',
      label: 'Show raw and held',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = { amount: { parse: (text) => Number(String(text).replaceAll(',', '')) } };\nform.getRawValue('amount'); // '1,234.50'\nform.getValue('amount'); // 1234.5",
  ),
  async render(target, values) {
    const parse = PRESETS[String(values['preset'] ?? 'currency')];
    await renderFormDemo(target, {
      fields,
      properties: { fields: { amount: parse ? { parse } : {} } },
      panel: (form) => ({
        value: form.getValue('amount'),
        ...(values['showRaw'] !== false && {
          raw: form.getRawValue('amount'),
        }),
        error: form.getFieldState('amount').error,
      }),
    });
  },
};

export default example;
