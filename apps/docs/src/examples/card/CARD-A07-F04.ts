import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F04',
  title: 'Selectable card ARIA state',
  expectedBehavior:
    'The host exposes aria-pressed or, with a name, role radio and aria-checked; changes can be announced.',
  controls: [
    check('announce-changes', 'Announce changes', true),
    choice('name', 'Radio group name', '', ['', 'plan']),
  ],
  attributes: { heading: 'Plan', selectable: '' },
  markup: '',
});
