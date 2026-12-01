import { check, pickerExample } from '../../lib/datetime-example.js';

const parseDotted = (raw: unknown): unknown => {
  if (typeof raw !== 'string') return raw;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(raw);
  if (!m) throw new Error(`Cannot parse "${raw}"`);
  return new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
};
const serializeDotted = (value: unknown): string => {
  const d = value as Date;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
};

export default pickerExample({
  featureId: 'DATE-A01-F19',
  title: 'Custom parse and serialize hooks',
  description:
    'parseValue turns the raw prop into a Date; serializeValue turns the normalized value into whatever you emit.',
  expectedBehavior:
    'Values are accepted and emitted as DD.MM.YYYY strings. Hooks run after normalization. A hook that throws is caught: the picker reports it through war-invalid and keeps working.',
  controls: [check('throwing', 'Make parseValue throw', false)],
  api: [
    {
      kind: 'Property',
      name: 'parseValue',
      type: '(raw: unknown) => unknown',
      description: 'Returns a Date, an adapter value or null.',
    },
    {
      kind: 'Property',
      name: 'serializeValue',
      type: '(value: unknown) => unknown',
      description: 'Its return value is emitted verbatim.',
    },
  ],
  attributes: [],
  script:
    'picker.parseValue = (raw) => parseDotted(raw);\npicker.serializeValue = (date) => formatDotted(date);',
  props: (v) => ({
    mode: 'date',
    parseValue:
      v.throwing === true
        ? () => {
            throw new Error('boom');
          }
        : parseDotted,
    serializeValue: serializeDotted,
  }),
  setup(h) {
    h.button('Set "15.03.2024"', () => void h.el.setValue('15.03.2024'));
    h.button(
      'Set "2024-03-15" (hook throws)',
      () => void h.el.setValue('2024-03-15'),
    );
  },
});
