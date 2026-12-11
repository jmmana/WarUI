import { restoreSelectSelection } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F12',
  'Restoring selection with lazily loaded options',
  'A saved value waits for the options that contain it.',
  {
    attributes: [['label', 'Restoring selection with lazily loaded options']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(restoreSelectSelection('b', ['a', 'b'], 'clear'))`,
  },
);
