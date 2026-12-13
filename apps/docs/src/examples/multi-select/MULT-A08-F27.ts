import { msFitHeight } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F27',
  'Fit to available space',
  'msFitHeight caps the panel height to the room on the resolved side.',
  [],
  {
    setup: (f) => {
      f.listHeight = 200;
    },
    actions: [
      [
        'Fit',
        () => ({
          height: msFitHeight(
            { top: 100, bottom: 140, left: 0, right: 0 },
            400,
            'bottom',
          ),
        }),
      ],
    ],
  },
);
