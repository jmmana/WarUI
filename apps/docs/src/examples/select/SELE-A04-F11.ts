import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F11',
  'Value Type Coercion Policy',
  'The value is the text "3", the option values are numbers. Strict matching is the default.',
  {
    attributes: [['label', 'Category']],
    options: [1, 2, 3].map((n) => ({ value: n, label: `Category ${n}` })),
    props: { value: '3' },
    state: (el) =>
      `value: ${JSON.stringify(el.getValue())} | selected: ${JSON.stringify(el.selectedOption)}`,
    actions: {
      Strict: (el) => (el.valueCoercion = 'strict'),
      Loose: (el) => (el.valueCoercion = 'loose'),
      'Custom: Number()': (el) => {
        el.coerceValue = Number;
        el.valueCoercion = 'custom';
      },
    },
  },
);
