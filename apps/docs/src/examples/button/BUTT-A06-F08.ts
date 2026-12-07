import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F08',
  title: 'New tab announcement',
  description: 'new-tab-indicator shows an icon and announces the destination.',
  expectedBehavior: 'The accessible name mentions the new tab.',
  label: 'Open report',
  attributes: [
    ['href', 'https://example.com'],
    ['target', '_blank'],
    ['new-tab-indicator', true],
  ],
});
