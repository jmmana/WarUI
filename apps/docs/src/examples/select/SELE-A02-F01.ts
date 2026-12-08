import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F01',
  'Enable multi-select mode',
  'Several values can be chosen; value is a list.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
