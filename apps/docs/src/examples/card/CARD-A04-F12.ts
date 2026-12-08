import { cardExample, check } from '../../lib/card-example.js';

const THREAD = Array.from(
  { length: 14 },
  (_, index) => `<p>Message ${index + 1}: the thread keeps growing.</p>`,
).join('');

export default cardExample({
  featureId: 'CARD-A04-F12',
  title: 'Content overflow and scroll regions',
  expectedBehavior:
    'The body scrolls inside its maximum height while header and footer stay in place; the region is keyboard scrollable.',
  controls: [
    {
      name: 'max-body-height',
      label: 'maxBodyHeight (px)',
      type: 'number',
      default: 160,
      min: 40,
      max: 500,
    },
    check('body-scroll', 'bodyScroll', false),
  ],
  attributes: { heading: 'Support thread' },
  markup: `${THREAD}<span slot="footer">14 messages</span>`,
  apply(card, values) {
    card.setAttribute('max-body-height', String(values['max-body-height']));
    if (values['body-scroll']) card.setAttribute('body-scroll', '');
  },
});
