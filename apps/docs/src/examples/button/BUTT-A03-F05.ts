import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F05',
  title: 'Icon sizing',
  description: 'icon-size changes only the icon dimensions.',
  expectedBehavior: 'The icon grows while the button height stays the same.',
  attributes: [
    ['icon', 'plus'],
    ['icon-size', '1.25rem'],
  ],
});
