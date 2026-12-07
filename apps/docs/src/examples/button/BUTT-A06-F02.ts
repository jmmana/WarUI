import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F02',
  title: 'Anchor from href',
  description: 'href renders a real anchor with link attributes.',
  expectedBehavior: 'The control is a link to the docs.',
  label: 'Docs',
  attributes: [
    ['href', '#docs'],
    ['hreflang', 'en'],
  ],
});
