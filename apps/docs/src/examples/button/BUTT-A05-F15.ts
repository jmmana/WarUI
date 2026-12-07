import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F15',
  title: 'Haptic hints',
  description: 'haptic vibrates on accepted activations where supported.',
  expectedBehavior: 'Supported devices vibrate; others do nothing.',
  attributes: [['haptic', true]],
});
