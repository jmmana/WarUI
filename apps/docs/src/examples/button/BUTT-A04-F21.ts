import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F21',
  title: 'Reduced motion and forced colors',
  description: 'States stay distinct without motion or background color.',
  expectedBehavior: 'Disabled uses system gray text under forced colors.',
  attributes: [
    ['forced-colors', true],
    ['soft-disabled', true],
  ],
});
