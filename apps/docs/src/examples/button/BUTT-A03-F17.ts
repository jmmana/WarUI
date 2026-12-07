import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F17',
  title: 'RTL mirroring',
  description: 'icon-mirror flips directional icons in right to left layouts.',
  expectedBehavior:
    'With Right to left enabled the arrow points the other way.',
  label: 'Next',
  attributes: [
    ['icon', 'arrow-right'],
    ['icon-mirror', true],
  ],
});
