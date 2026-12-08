import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F11',
  'Conditional disabling',
  'Choosing Diesel disables the charger.',
  {
    options: ['Diesel', 'Electric', 'Charger'],
    attributes: [multi],
    props: {
      optionRules: [
        {
          when: (c: { selection: readonly unknown[] }) =>
            c.selection.includes('Diesel'),
          disable: ['Charger'],
          reason: 'Diesel needs no charger',
        },
      ],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
