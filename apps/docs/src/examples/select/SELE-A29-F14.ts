import { duplicateSelectValues } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F14',
  'Duplicate and Ambiguous Value Detection',
  'Duplicate values are reported before they cause a wrong selection.',
  {
    attributes: [['label', 'Duplicate and Ambiguous Value Detection']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(duplicateSelectValues(['a', 'b', 'a', 1, '1']))`,
  },
);
