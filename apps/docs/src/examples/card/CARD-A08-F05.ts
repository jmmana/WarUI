import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F05',
  title: 'CSS shadow parts for internal elements',
  expectedBehavior:
    'Only the targeted parts change; custom properties still cascade into them.',
  controls: [check('parts', 'Apply part styles', true)],
  attributes: {
    heading: 'Parts',
    'media-src':
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='90'><rect width='320' height='90' fill='%23889'/></svg>",
    'media-decorative': '',
  },
  markup: '<p slot="body">Body</p><span slot="footer">Footer</span>',
  sourceAttributes: { heading: 'Parts' },
  apply: (card, values) => {
    card.removeAttribute('parts');
    const sheet = card.ownerDocument.createElement('style');
    sheet.textContent = values.parts
      ? 'war-card.parts-demo::part(header) { background: var(--war-color-primary-container); } war-card.parts-demo::part(footer) { text-transform: uppercase; }'
      : '';
    card.classList.add('parts-demo');
    card.append(sheet);
  },
});
