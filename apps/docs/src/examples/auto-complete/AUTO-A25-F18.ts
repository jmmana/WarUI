import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteSnapshotMode } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F18',
  'Deterministic rendering for snapshots',
  'Animations, caret and clock are frozen while snapshot mode is on.',
  [],
  {
    actions: [
      [
        'Freeze, then restore',
        (f) => {
          const restore = autoCompleteSnapshotMode(f, { fixedNow: 0 });
          const frozen = Date.now();
          restore();
          return { frozen };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
