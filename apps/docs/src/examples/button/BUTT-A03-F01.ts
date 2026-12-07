import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F01',
  title: 'Leading icon',
  description: 'icon places a decorative glyph before the label.',
  expectedBehavior:
    'The plus icon precedes the label and is hidden from assistive technology.',
  attributes: [['icon', 'plus']],
});
