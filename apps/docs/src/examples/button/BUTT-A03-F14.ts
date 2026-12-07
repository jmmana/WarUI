import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F14',
  title: 'Image content',
  description: 'image-src renders a logo that never receives pointer events.',
  expectedBehavior: 'The logo stays inside the content box.',
  label: 'Continue with Acme',
  attributes: [
    [
      'image-src',
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"%3E%3Ccircle cx="8" cy="8" r="7"/%3E%3C/svg%3E',
    ],
    ['image-alt', ''],
  ],
});
