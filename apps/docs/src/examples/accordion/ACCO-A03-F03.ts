import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F03',
  title: 'Indicator hidden (iconPosition none)',
  expected: 'No chevron is drawn; headers still toggle.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' indicator-position="none"',
      returns: ' indicator-position="none"',
      warranty: ' indicator-position="none"',
    }),
});
