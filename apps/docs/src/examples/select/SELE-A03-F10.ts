import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F10',
  'Summary Text Mode',
  'A count replaces the chips.',
  {
    attributes: [multi, ['tag-display', 'summary']],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
