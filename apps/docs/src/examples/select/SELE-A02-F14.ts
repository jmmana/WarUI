import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F14',
  'Tri-state select-all checkbox',
  'The checkbox is mixed while only some options are chosen.',
  {
    attributes: [multi, ['select-all', true]],
    options: plain,
    props: { value: ['Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
