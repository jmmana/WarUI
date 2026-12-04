import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F08',
  'Strict CSP: no violations',
  'Renders and selects ratings with zero securitypolicyviolation events.',
  [],
  [['value', '2']],
  {
    configure: () => [['value', '2']],
    wire: (element, out) => {
      let violations = 0;
      element.ownerDocument.addEventListener('securitypolicyviolation', () => {
        violations += 1;
      });
      element.addEventListener('war-change', () =>
        out(`CSP violations: ${violations}`),
      );
      out(`CSP violations: ${violations}`);
    },
  },
);
