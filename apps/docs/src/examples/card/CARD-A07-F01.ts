import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F01',
  title: 'Card role and accessible name',
  expectedBehavior:
    'The name comes from aria-label first, then label, then the heading; the role can be set to article, region, group or presentation.',
  controls: [
    check('interactive', 'Interactive', true),
    choice('role', 'Role', '', [
      '',
      'article',
      'region',
      'group',
      'presentation',
    ]),
    choice('aria-label', 'aria-label', '', [
      '',
      'Wireless headphones, $99 (explicit)',
    ]),
  ],
  attributes: { heading: 'Wireless headphones, $99' },
  markup: '',
});
