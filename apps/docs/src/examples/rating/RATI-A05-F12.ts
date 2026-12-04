import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F12',
  'Development warning for a missing group label',
  'With development mode on and no label, the console warns once; the warning is not emitted in production.',
  [check('label', 'Provide aria-label', false)],
  [['aria-label', 'Quality']],
  {
    configure: (values) =>
      values['label'] ? [['aria-label', 'Quality']] : [],
    wire: (element, out) => {
      out('Development mode on: open the console to see the warning.');
      void import('@warlockcode/warui').then(({ setDevMode }) => {
        setDevMode(true);
        (element as HTMLElement & { requestUpdate(): void }).requestUpdate();
      });
    },
  },
);
