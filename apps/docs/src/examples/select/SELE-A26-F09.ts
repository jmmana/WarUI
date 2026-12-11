import { selectRenderValue } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F09',
  'renderValue render prop for the trigger display',
  'Single, summary or placeholder.',
  {
    attributes: [['label', 'renderValue render prop for the trigger display']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectRenderValue([], String),
        selectRenderValue(['a'], String),
        selectRenderValue(['a', 'b', 'c'], String),
      ]),
  },
);
