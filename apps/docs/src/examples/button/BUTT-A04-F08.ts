import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F08',
  title: 'Loading state',
  description:
    'loading sets aria-busy and blocks activation while keeping focus.',
  expectedBehavior: 'A spinner shows and clicks are ignored.',
  attributes: [['loading', true]],
});
