import { selectRowOptions } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F12',
  'Row-Dependent Options',
  'Options come from the row; a stale current value is flagged.',
  {
    attributes: [['label', 'Row-Dependent Options']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify(selectRowOptions({ country: 'CO' }, () => [{ value: 'Bogotá' }], 'Lima').stale)`,
  },
);
