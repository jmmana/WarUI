import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F12',
  'Custom Tag Label Formatting',
  'tagLabel rewrites the chip text.',
  {
    attributes: [multi],
    options: plain,
    props: {
      value: ['Basil'],
      tagLabel: (_: unknown, label: string) => `Herb: ${label}`,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
