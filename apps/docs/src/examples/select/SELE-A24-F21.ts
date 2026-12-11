import { selectFilterCounts } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F21',
  'Faceted Counts Across Active Filters',
  'Counts respect the other active filters.',
  {
    attributes: [['label', 'Faceted Counts Across Active Filters']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `JSON.stringify([...selectFilterCounts([{ c: 'a', k: 1 }, { c: 'a', k: 2 }], (r) => r.c, [(r) => r.k === 1])])`,
  },
);
