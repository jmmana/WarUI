import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F16',
  'Conditional visibility',
  'Choosing Delivery reveals the courier options.',
  {
    options: ['Pickup', 'Delivery', 'Express', 'Locker'],
    attributes: [multi],
    props: {
      optionRules: [
        {
          when: (c: { selection: readonly unknown[] }) =>
            c.selection.includes('Delivery'),
          show: ['Express', 'Locker'],
        },
      ],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
