import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F10',
  title: 'Disabled links',
  description: 'A disabled link has no href and is aria-disabled.',
  expectedBehavior: 'Activating does not navigate.',
  label: 'Unavailable',
  attributes: [
    ['href', '#nowhere'],
    ['soft-disabled', true],
  ],
});
