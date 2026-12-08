import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F05',
  'Maximum selection limit',
  'With max-selected 2 the other options become unavailable.',
  {
    attributes: [multi, ['max-selected', '2']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
