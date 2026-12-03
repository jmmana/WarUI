import { PICTURE, cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F06',
  title: 'Overlay and badge slots',
  expectedBehavior: 'Overlay sits on top of media and does not push content.',
  controls: [
    choice('overlay-position', 'overlayPosition', 'top-end', [
      'top-end',
      'top-start',
      'bottom-end',
      'bottom-start',
    ]),
    { name: 'badge', label: 'Badge text', type: 'text', default: 'Sale' },
  ],
  attributes: { heading: 'Lamp', 'media-ratio': '16/9' },
  markup: `<img slot="media" alt="" src="${PICTURE}" />`,
});
