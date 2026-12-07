import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A08-F10',
  title: 'Busy state announcements',
  description: 'loading sets aria-busy and announces loading-text once.',
  expectedBehavior: 'The button keeps focus and ignores activation.',
  attributes: [
    ['loading', true],
    ['loading-text', 'Saving'],
  ],
});
