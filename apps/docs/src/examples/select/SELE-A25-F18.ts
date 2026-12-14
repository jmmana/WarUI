import { selectFormEntries, selectFormValid } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F18',
  'Native form participation across adapters',
  'FormData entries, required validity and reset.',
  {
    attributes: [['label', 'Native form participation across adapters']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectFormEntries('tags', ['a', 'b']),
        selectFormValid(true, []),
        selectFormValid(true, ['a']),
      ]),
  },
);
