import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F18',
  title: 'State driven icon swap',
  description: 'icon-pressed replaces the icon while pressed.',
  expectedBehavior: 'Each activation swaps plus and check.',
  label: 'Follow',
  attributes: [
    ['icon', 'plus'],
    ['icon-pressed', 'check'],
    ['pressed', 'false'],
  ],
});
