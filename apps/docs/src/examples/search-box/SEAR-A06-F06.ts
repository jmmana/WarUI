import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A06-F06',
  'Date and time filters in search',
  'Date words and quick choices set a range; date fields are the fallback.',
  {
    attributes: [
      ['label', 'Try "last week" or "yesterday"'],
      ['date-parsing', true],
    ],
    readout: (box) => JSON.stringify(box.dateRange ?? 'no range'),
  },
);
