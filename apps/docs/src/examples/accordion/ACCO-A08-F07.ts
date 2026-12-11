import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F07',
  title: 'Ghost variant',
  expected: 'variant="ghost" has no borders and shows a background on hover.',
  controls: [],
  attributes: () => [['variant', 'ghost']],
});
