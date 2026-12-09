import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F11',
  'Shift+click range selection',
  'Click one option, then Shift+click another to select everything between.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
