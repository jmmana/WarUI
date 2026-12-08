import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F06',
  'Disabled Accessor',
  'Options without stock cannot be chosen.',
  {
    options: [
      { label: 'Pears', stock: 4 },
      { label: 'Plums', stock: 0 },
    ],
    props: { optionDisabled: (o: { stock: number }) => o.stock === 0 },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
