import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F06',
  title: 'Icon spacing',
  description: 'icon-gap sets the space between parts.',
  expectedBehavior: 'The gap between icon and label widens.',
  attributes: [
    ['icon', 'plus'],
    ['icon-gap', '1rem'],
  ],
});
