import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msRunKeys } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F08',
  'Keyboard Interaction Script Runner',
  'A string of keys such as "ArrowDown Enter" runs against the field.',
  [],
  {
    actions: [
      [
        'Open and pick first',
        (f) =>
          (async () => {
            f.show();
            return msRunKeys(f, 'ArrowDown Enter');
          })(),
      ],
      ['Second', (f) => msRunKeys(f, 'ArrowDown ArrowDown Enter')],
    ],
  },
);
