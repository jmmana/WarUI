import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F06',
  title: 'Reduced-motion compliance',
  expectedBehavior:
    'Under prefers-reduced-motion transitions become opacity only and content updates keep a static cue.',
  controls: [
    check('respect-reduced-motion', 'Respect reduced motion', true),
    check('live-updates', 'Live updates', false),
  ],
  attributes: {
    heading: 'Motion',
    collapsible: '',
    interactive: '',
    'hover-elevation': '4',
  },
  markup: '<p slot="body">Expanded content</p>',
  apply(card, values) {
    if (!values['respect-reduced-motion'])
      card.setAttribute('respect-reduced-motion', 'false');
    if (values['live-updates']) card.setAttribute('live-updates', '');
  },
});
