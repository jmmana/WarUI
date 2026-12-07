import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F10',
  title: 'Loading text',
  description: 'loading-text replaces the label while loading.',
  expectedBehavior: 'The label reads Saving and returns afterwards.',
  attributes: [
    ['loading', true],
    ['loading-text', 'Saving'],
    ['label-while-loading', 'replace'],
  ],
});
