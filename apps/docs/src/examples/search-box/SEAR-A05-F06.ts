import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A05-F06',
  'Privacy: no tracking',
  'Nothing is sent; history is kept in this browser only when turned on, and can be cleared.',
  {
    attributes: [['label', 'Search']],
    actions: [
      [
        'History on',
        (box) => {
          box.recent = 'privacy-demo';
        },
      ],
      [
        'History off',
        (box) => {
          box.recent = '';
        },
      ],
      ['clearHistory()', (box) => box.clearHistory()],
    ],
    readout: (box) =>
      box.recent
        ? `stored locally: ${box.ownerDocument.defaultView?.localStorage.getItem('war-search:privacy-demo') ?? '[]'}`
        : 'History is off: nothing is stored.',
  },
);
