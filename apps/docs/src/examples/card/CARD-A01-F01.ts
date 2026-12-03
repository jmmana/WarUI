import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F01',
  title: 'Header, body and footer regions',
  expectedBehavior:
    'Regions show and hide independently without breaking layout.',
  controls: [
    check('heading', 'Header', true),
    check('body', 'Body', true),
    check('footer', 'Footer', true),
  ],
  apply(card, values) {
    if (values.heading) card.setAttribute('heading', 'Trail shoe');
    if (values.body) card.setAttribute('body', 'Light, grippy and waterproof.');
    if (values.footer) card.setAttribute('footer', '$89');
  },
});
