import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F10',
  title: 'Count badge',
  description: 'badge shows a localised count.',
  expectedBehavior: 'The badge shows 8 and the name includes the unread text.',
  label: 'Inbox',
  attributes: [
    ['badge', '8'],
    ['badge-label', '{count} unread'],
    ['aria-label', 'Inbox'],
  ],
});
