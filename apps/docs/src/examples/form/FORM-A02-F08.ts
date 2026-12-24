import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f08-age', 'Age', 'age', 'inputmode="decimal"')}
${field('a02f08-birthday', 'Birthday', 'birthday', 'type="date"')}
${field('a02f08-nickname', 'Nickname', 'nickname')}`;

const EMPTY = { "''": '', null: null, undefined } as const;

const describeValue = (value: unknown): string =>
  value instanceof Date
    ? `Date ${value.toString().slice(0, 15)}`
    : value === undefined
      ? 'undefined'
      : Number.isNaN(value)
        ? 'NaN'
        : JSON.stringify(value);

const example: Example = {
  featureId: 'FORM-A02-F08',
  title: 'Coercion shortcuts',
  description:
    'valueAsNumber, valueAsDate, emptyAs and trim, in that order of work: trim, then emptyAs, then number or date. Text that is no number is held as NaN with a field error. The field keeps what was typed.',
  expectedBehavior:
    'The panel shows the typed text beside the held value; 3,5 is flagged.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'asNumber',
      label: 'valueAsNumber',
      type: 'checkbox',
      default: true,
    },
    { name: 'asDate', label: 'valueAsDate', type: 'checkbox', default: true },
    {
      name: 'emptyAs',
      label: 'emptyAs',
      type: 'select',
      default: 'null',
      options: Object.keys(EMPTY).map((value) => ({ value, label: value })),
    },
    { name: 'trim', label: 'trim', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    'form.fields = {\n  age: { valueAsNumber: true },\n  birthday: { valueAsDate: true },\n  nickname: { trim: true, emptyAs: null },\n};',
  ),
  async render(target, values) {
    const emptyAs = EMPTY[String(values['emptyAs'] ?? 'null') as 'null'];
    await renderFormDemo(target, {
      fields,
      properties: {
        fields: {
          age: { valueAsNumber: values['asNumber'] !== false },
          birthday: { valueAsDate: values['asDate'] !== false },
          nickname: { emptyAs, trim: values['trim'] !== false },
        },
      },
      panel: (form) =>
        Object.fromEntries(
          ['age', 'birthday', 'nickname'].map((name) => [
            name,
            {
              raw: form.getRawValue(name),
              value: describeValue(form.getValue(name)),
              error: form.getFieldState(name).error,
            },
          ]),
        ),
    });
  },
};

export default example;
