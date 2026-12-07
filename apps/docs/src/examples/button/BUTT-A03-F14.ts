import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F14',
  title: 'Image content',
  description: 'image-src renders a logo that never receives pointer events.',
  expectedBehavior: 'The logo stays inside the content box.',
  label: 'Continue with Acme',
  attributes: [
    ['image-src', '/favicon.svg'],
    ['image-alt', ''],
  ],
});
