import { selectFilterCounts } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F20',
  'Filter Value Counts',
  'Each value shows how many rows have it.',
  {
    attributes: [['label', 'Filter Value Counts']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify([...selectFilterCounts([{ c: 'a' }, { c: 'a' }, { c: 'b' }], (r) => r.c)])`,
  },
);
