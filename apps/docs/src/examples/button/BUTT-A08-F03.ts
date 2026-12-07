import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A08-F03',
  title: 'Accessible name enforcement',
  description: 'Icon-only buttons must be named; development mode warns once.',
  expectedBehavior: 'The button is announced as Search.',
  attributes: [
    ['icon-only', true],
    ['icon', 'plus'],
    ['aria-label', 'Search'],
  ],
});
