import {
  selectPipeline,
  selectDedupe,
  selectSortBy,
  selectPinFirst,
  selectLimit,
} from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F15',
  'Data middleware pipeline',
  'Dedupe, sort, pin and limit in order.',
  {
    attributes: [['label', 'Data middleware pipeline']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectPipeline<string>(
          selectDedupe((x) => x),
          selectSortBy((x) => x),
          selectPinFirst((x) => x === 'c'),
          selectLimit(3),
        )(['b', 'a', 'b', 'c', 'd']),
      ),
  },
);
