import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A03-F11',
  'Alerts for new results',
  'A followed search shows the count of new results the host reports.',
  {
    attributes: [
      ['label', 'Saved search'],
      ['value', 'open jobs'],
      ['followable', true],
    ],
    actions: [
      [
        'Host finds 3 new',
        (box) => {
          box.newCount = 3;
        },
      ],
      [
        'Host finds none',
        (box) => {
          box.newCount = 0;
        },
      ],
    ],
    readout: (box) =>
      box.followed ? 'Following.' : 'Press the bell to follow.',
  },
);
