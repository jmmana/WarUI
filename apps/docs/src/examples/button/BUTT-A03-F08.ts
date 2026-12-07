import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F08',
  title: 'Description text',
  description: 'description-placement renders secondary text under the label.',
  expectedBehavior:
    'The description is visible and linked with aria-describedby.',
  attributes: [
    ['description', 'Writes the draft to disk'],
    ['description-placement', 'below'],
  ],
});
