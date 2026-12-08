import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F08',
  'Select-all action',
  'The checkbox above the list selects every option.',
  {
    attributes: [multi, ['select-all', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
