import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F14',
  title: 'Ripple feedback',
  description: 'ripple draws an expanding circle from the press point.',
  expectedBehavior: 'Keyboard presses ripple from the centre.',
  attributes: [['ripple', true]],
});
