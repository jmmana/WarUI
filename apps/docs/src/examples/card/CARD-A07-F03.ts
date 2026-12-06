import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F03',
  title: 'Focus management for expandable cards',
  expectedBehavior:
    'With focus-on-expand focus enters the opened body; collapsing returns focus to the expand control.',
  controls: [
    check('focus-on-expand', 'Focus on expand', true),
    check('restore-focus', 'Restore focus', true),
  ],
  attributes: { heading: 'FAQ', collapsible: '' },
  markup: '<button slot="body" type="button">Answer action</button>',
  apply(card, values) {
    card.setAttribute('collapsible', '');
    if (values['focus-on-expand']) card.setAttribute('focus-on-expand', '');
    if (!values['restore-focus']) card.setAttribute('restore-focus', 'false');
  },
});
