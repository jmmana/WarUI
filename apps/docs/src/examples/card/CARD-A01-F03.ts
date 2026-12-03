import { cardExample } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F03',
  title: 'Title and subtitle properties',
  expectedBehavior: 'Both texts appear with distinct visual weight.',
  controls: [
    {
      name: 'heading',
      label: 'Heading',
      type: 'text',
      default: 'Notifications',
    },
    {
      name: 'subtitle',
      label: 'Subtitle',
      type: 'text',
      default: 'Choose what we send you',
    },
  ],
});
