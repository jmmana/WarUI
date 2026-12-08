import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F25',
  'IME safety',
  'Keys used by an input method do not act on the list.',
  {
    attributes: [['searchable', true]],
    options: ['東京', '京都', '大阪'],
    events: ['war-change'],
  },
);
