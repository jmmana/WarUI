import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F07',
  title: 'External link safety',
  description: 'External blank links get noopener and noreferrer.',
  expectedBehavior: 'The rel keeps your tokens and adds the safety ones.',
  label: 'Example',
  attributes: [
    ['href', 'https://example.com'],
    ['target', '_blank'],
    ['external', 'auto'],
    ['rel', 'author'],
  ],
});
