import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F07',
  'Minimal browser capabilities',
  'Renders and selects ratings cleanly without throwing.',
  [check('minimal', 'simulate minimal capabilities')],
  [['value', '2']],
  {
    configure: () => [['value', '2']],
    wire: (element, out) => {
      out('Select a value');
      element.addEventListener('war-change', (event) =>
        out(
          `selected without errors: ${JSON.stringify((event as CustomEvent).detail)}`,
        ),
      );
    },
  },
);
