import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F04',
  title: 'Supporting text and meta information',
  expectedBehavior: 'Meta is visually secondary and correctly placed.',
  controls: [
    {
      name: 'meta',
      label: 'Meta',
      type: 'text',
      default: '3 Dec - 5 min read',
    },
    choice('meta-position', 'metaPosition', 'header', ['header', 'footer']),
  ],
  attributes: {
    heading: 'Release notes',
    body: 'What changed in this version.',
  },
});
