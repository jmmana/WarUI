import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F04',
  'Polite screen-reader announcements',
  'With announce-change on, each change updates a polite live region (mirrored below); off keeps it quiet.',
  [check('announce-change', 'announce-change', true)],
  [
    ['aria-label', 'Feedback'],
    ['announce-change', true],
  ],
  {
    configure: () => [['aria-label', 'Feedback']],
    props: (values) => ({ announceChange: Boolean(values['announce-change']) }),
    wire: (element, out) => {
      const doc = element.ownerDocument;
      const mirror = () =>
        setTimeout(() => {
          const live = doc.querySelector('[data-war-live-region="polite"]');
          out(`announcement: ${live?.textContent ?? ''}`);
        }, 20);
      element.addEventListener('war-change', mirror);
    },
  },
);
