import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F07',
  'Duplicate prevention',
  'Typing "basil" selects the existing Basil instead of adding another.',
  {
    attributes: [['creatable', true], multi, ['token-separators', ',']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
