import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F02',
  title: 'Trailing icon',
  description:
    'icon-end places a glyph after the label and wins over the icon shorthand.',
  expectedBehavior: 'Both icons render, one on each side of the label.',
  attributes: [
    ['icon', 'plus'],
    ['icon-end', 'arrow-right'],
  ],
});
