import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F06',
  'Minimum selection limit',
  'The last required value cannot be removed.',
  {
    attributes: [multi, ['min-selected', '1']],
    options: plain,
    props: { value: ['Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
