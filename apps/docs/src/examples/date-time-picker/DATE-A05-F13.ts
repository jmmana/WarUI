import { pickerExample, select, text } from '../../lib/datetime-example.js';

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const toDate = (value: unknown) => new Date(`${String(value)}T00:00:00Z`);

export default pickerExample({
  featureId: 'DATE-A05-F13',
  title: 'Min and max dates in higher views',
  description:
    'A period is disabled only when all of it is outside min and max; a partly allowed one stays.',
  expectedBehavior:
    'Fully out-of-range cells are dimmed. partialPeriodPolicy says what a partly allowed period commits.',
  controls: [
    text('min', 'min', iso(Date.now())),
    text('max', 'max', iso(Date.now() + 548 * DAY)),
    select('view', 'view', 'month', ['month', 'quarter', 'year']),
    select('policy', 'partialPeriodPolicy', 'clamp', ['clamp', 'disable']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'partialPeriodPolicy',
      type: "'clamp' | 'disable'",
      description:
        'clamp commits the bound; disable disables a period whose anchor day is outside.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    mode: v.view,
    partialPeriodPolicy: v.policy,
    min: toDate(v.min),
    max: toDate(v.max),
  }),
  setup(h) {
    h.el.show();
  },
});
