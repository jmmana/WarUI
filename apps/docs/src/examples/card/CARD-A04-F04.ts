import { cardExample } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F04',
  title: 'Multi-column body layout',
  expectedBehavior:
    'Widening the card splits the body into up to the chosen number of columns; narrow cards show one column.',
  controls: [
    {
      name: 'body-columns',
      label: 'bodyColumns',
      type: 'number',
      default: 3,
      min: 1,
      max: 6,
    },
    { name: 'column-gap', label: 'columnGap', type: 'text', default: '1.5rem' },
    {
      name: 'width',
      label: 'Card width (px)',
      type: 'number',
      default: 640,
      min: 160,
      max: 900,
    },
  ],
  attributes: { heading: 'Field notes' },
  markup:
    '<p>Trail shoes built for wet rock, loose gravel and long days. The outsole grips on technical descents, the upper drains quickly and the cushioning stays responsive after the fortieth kilometre. Trail shoes built for wet rock, loose gravel and long days. The outsole grips on technical descents, the upper drains quickly and the cushioning stays responsive after the fortieth kilometre.</p>',
  apply(card, values) {
    card.setAttribute('body-columns', String(values['body-columns']));
    if (values['column-gap'])
      card.setAttribute('column-gap', String(values['column-gap']));
    card.style.width = `${values.width}px`;
    card.style.maxWidth = '100%';
  },
});
