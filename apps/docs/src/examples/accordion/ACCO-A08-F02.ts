import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F02',
  title: 'Light and dark themes',
  expected:
    'The accordion follows the theme set on the page; use the control to switch.',
  controls: [choice('theme', 'Theme', 'dark', ['light', 'dark'])],
  setup: (accordion, values) => {
    accordion.setAttribute('data-theme', String(values.theme));
  },
});
