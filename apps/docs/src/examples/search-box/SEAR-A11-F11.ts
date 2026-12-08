import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F11',
  'Deterministic output and fake time',
  'A controlled clock makes dates and ranges repeatable.',
  {
    attributes: [
      ['label', 'Search'],
      ['lang', 'en'],
      ['date-parsing', true],
      ['value', 'yesterday'],
    ],
    setup: (box) => {
      box.clock = {
        now: () => Date.UTC(2026, 0, 15),
        setTimeout: (run, ms) => setTimeout(run, ms),
        clearTimeout: (id) => clearTimeout(id as number),
      };
    },
    readout: (box) =>
      `with the clock fixed at 2026-01-15: ${JSON.stringify(box.dateRange)}`,
    script:
      'searchBox.clock = { now: () => Date.UTC(2026, 0, 15), setTimeout, clearTimeout };',
  },
);
