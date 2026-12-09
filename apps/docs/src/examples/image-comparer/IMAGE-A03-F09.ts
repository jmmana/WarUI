import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F09',
  'Limits and constraints',
  'min and max keep part of each image visible.',
  {
    attributes: [
      ['min', '20'],
      ['max', '80'],
    ],
    setup: ({ s, log, button }) => {
      button('Ask for 0', () => {
        s.setPosition(0);
        log(`position ${s.position}`);
      });
      button('Ask for 100', () => {
        s.setPosition(100);
        log(`position ${s.position}`);
      });
    },
    code: "button('Ask for 0', () => { s.setPosition(0); log(`position ${s.position}`); });\nbutton('Ask for 100', () => { s.setPosition(100); log(`position ${s.position}`); });",
  },
);
