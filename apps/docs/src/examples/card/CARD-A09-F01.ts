import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F01',
  title: 'Automatic RTL layout mirroring',
  expectedBehavior:
    'Switching dir to rtl mirrors the layout: the accent strip, alignment and actions follow the writing direction.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
  attributes: {
    heading: 'Plan',
    subtitle: 'Monthly',
    accent: 'primary',
    align: 'end',
  },
  markup: '<p slot="body">Everything aligns to the start edge.</p>',
});
