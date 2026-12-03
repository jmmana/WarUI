import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F09',
  title: 'Collapsible body section',
  expectedBehavior:
    'Body shows and hides while header and footer stay in place.',
  controls: [check('expanded', 'expanded', false)],
  attributes: {
    title: 'How do refunds work?',
    collapsible: '',
    footer: 'Updated today',
  },
  markup: '<p>Refunds arrive within five business days.</p>',
});
