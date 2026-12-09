import { PICTURE, cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F11',
  title: 'Horizontal card orientation',
  expectedBehavior:
    'Media sits beside the text; below the stack threshold it moves above the content. Media width can be proportional or fixed.',
  controls: [
    choice('media-position', 'mediaPosition', 'start', ['top', 'start', 'end']),
    choice('media-width', 'mediaWidth', '33%', ['25%', '33%', '50%', '8rem']),
    {
      name: 'stack-below',
      label: 'stackBelow (px)',
      type: 'number',
      default: 360,
      min: 0,
      max: 800,
    },
    {
      name: 'frame',
      label: 'Container width (px)',
      type: 'number',
      default: 560,
      min: 160,
      max: 900,
    },
  ],
  attributes: {
    heading: 'Search result',
    subtitle: 'docs.example.com',
    body: 'A short description of the page with a thumbnail on the side.',
    'media-src': PICTURE,
    'media-alt': 'Grey placeholder picture',
  },
  apply(card, values) {
    card.setAttribute('media-position', String(values['media-position']));
    card.setAttribute('media-width', String(values['media-width']));
    card.setAttribute('stack-below', String(values['stack-below']));
  },
  group(card, values) {
    const frame = card.ownerDocument.createElement('div');
    frame.style.cssText = `width:${values.frame}px;max-width:100%`;
    frame.append(card);
    return frame;
  },
});
