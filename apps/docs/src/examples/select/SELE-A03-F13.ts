import { selectDemo, multi, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F13',
  'Custom Tag Template',
  'renderTag draws the chip content.',
  {
    attributes: [multi],
    options: people,
    props: {
      value: ['ada', 'grace'],
      renderTag: (option: { icon: string }, label: string) =>
        `${option.icon} ${label}`,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
