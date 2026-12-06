import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F03',
  title: 'Text truncation and line clamping',
  expectedBehavior:
    'Text stops after the configured number of lines with an ellipsis; the full text stays in the page and can be revealed.',
  controls: [
    {
      name: 'title-lines',
      label: 'titleLines',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
    {
      name: 'body-lines',
      label: 'bodyLines',
      type: 'number',
      default: 2,
      min: 0,
      max: 8,
    },
    check('clamp-title', 'Full text in title attribute', false),
    check('clamp-expandable', 'Show more control', true),
  ],
  attributes: {
    heading: 'Ultra Trail 40 waterproof trail running shoes for wet rock',
    subtitle: 'Trail running',
  },
  markup:
    '<p>Trail shoes built for wet rock, loose gravel and long days. The outsole grips on technical descents, the upper drains quickly and the cushioning stays responsive after the fortieth kilometre.</p>',
});
