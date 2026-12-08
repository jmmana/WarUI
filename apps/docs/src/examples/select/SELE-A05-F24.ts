import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F24',
  'IME composition',
  'Filtering waits until the input method finishes composing.',
  {
    attributes: [['searchable', true]],
    options: ['東京', '京都', '大阪'],
    events: ['war-search'],
  },
);
