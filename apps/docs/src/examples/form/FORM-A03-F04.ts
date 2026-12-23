import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

/** `YYYY-MM-DD`, `days` from today. */
const getDay = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-CA');
};

const example: Example = {
  featureId: 'FORM-A03-F04',
  title: 'Range rule',
  description:
    'rules.min and rules.max take numbers, dates or functions. range.exclusive refuses the limits themselves, range.valueType picks number or date, dates are compared by day (range.granularity), and text that is neither gives invalidType. Native inputs get min and max.',
  expectedBehavior:
    'Values outside the limits show an error; with exclusive on, the limits do too.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'min', label: 'Min value', type: 'number', default: 1 },
    { name: 'max', label: 'Max value', type: 'number', default: 12 },
    {
      name: 'exclusive',
      label: 'exclusive bounds',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'type',
      label: 'valueType of the second field',
      type: 'select',
      default: 'date',
      options: [
        { value: 'date', label: 'date' },
        { value: 'number', label: 'number' },
      ],
    },
  ],
  sources: demoSources(
    field('a03f04-size', 'Party size', 'size', 'type="number"'),
    'form.fields = { size: { rules: { min: 1, max: 12 } } };',
  ),
  async render(target, values) {
    const exclusive = values['exclusive'] === true;
    const isDate = values['type'] !== 'number';
    await renderFormDemo(target, {
      fields: `${field('a03f04-size', 'Party size', 'size', 'type="number"')}
${field('a03f04-day', isDate ? 'Date, within 90 days' : 'Table, 1 to 20', 'second', `type="${isDate ? 'date' : 'number'}"`)}
<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: {
          size: {
            rules: {
              min: Number(values['min'] ?? 1),
              max: Number(values['max'] ?? 12),
              range: { exclusive },
            },
          },
          second: {
            rules: {
              min: isDate ? () => getDay(0) : 1,
              max: isDate ? () => getDay(90) : 20,
              range: { exclusive, valueType: isDate ? 'date' : 'number' },
            },
          },
        },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
