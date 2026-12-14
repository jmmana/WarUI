import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsRemoteSelection } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F16',
  'Exclusions after remote select-all',
  'After select-all over remote data, single values can still be excluded.',
  [],
  {
    actions: [
      [
        'Select all, exclude 2',
        (f) => {
          const s = new MsRemoteSelection(100, () =>
            Array.from(f.options as Iterable<unknown>),
          );
          s.selectAllMatching();
          s.exclude('Brazil');
          s.exclude('Japan');
          return {
            count: s.count,
            exclusions: s.exclusions,
            brazil: s.isSelected('Brazil'),
          };
        },
      ],
    ],
  },
);
