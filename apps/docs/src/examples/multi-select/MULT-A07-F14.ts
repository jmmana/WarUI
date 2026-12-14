import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsRemoteSelection } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F14',
  'Select all over remote data',
  'Select all reports how many records match on the server, not only the loaded page.',
  [],
  {
    options: ['Austria', 'Brazil', 'Canada'],
    actions: [
      [
        'Select all matching',
        (f) => {
          const s = new MsRemoteSelection(1000, () =>
            Array.from(f.options as Iterable<unknown>),
          );
          s.selectAllMatching();
          return { selected: s.count };
        },
      ],
    ],
  },
);
