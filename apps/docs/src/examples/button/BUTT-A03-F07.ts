import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F07',
  title: 'Content alignment',
  description: 'content-align and full-width pin icons to the edges.',
  expectedBehavior: 'Icons sit at the edges of a full width button.',
  attributes: [
    ['full-width', true],
    ['content-align', 'space-between'],
    ['icon', 'plus'],
    ['icon-end', 'arrow-right'],
  ],
});
