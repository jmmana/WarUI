import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F12',
  'Incremental narrowing filter',
  'A longer query filters only the previous result.',
  {
    options: many,
    attributes: [
      ['incremental-filter', true],
      ['searchable', true],
    ],
    state: (el) => 'Candidates scanned: ' + String(el.scanned ?? 0),
  },
);
