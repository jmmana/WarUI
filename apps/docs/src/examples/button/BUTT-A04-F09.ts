import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F09',
  title: 'Spinner placement',
  description: 'spinner-placement positions the single spinner.',
  expectedBehavior: 'The spinner appears after the label.',
  attributes: [
    ['loading', true],
    ['spinner-placement', 'end'],
  ],
});
