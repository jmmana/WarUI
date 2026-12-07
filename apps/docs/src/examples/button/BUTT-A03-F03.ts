import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F03',
  title: 'Icon-only accessible name',
  description: 'icon-only buttons take their name from aria-label.',
  expectedBehavior:
    'Only the icon is visible and the button is announced as Search.',
  label: '',
  attributes: [
    ['icon-only', true],
    ['icon', 'plus'],
    ['aria-label', 'Search'],
  ],
});
