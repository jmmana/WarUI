import { PICTURE, cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F02',
  title: 'Object-fit and object-position for media',
  expectedBehavior:
    'The picture is cropped or letter-boxed as configured and only the media box changes.',
  controls: [
    choice('object-fit', 'objectFit', 'cover', [
      'cover',
      'contain',
      'fill',
      'none',
      'scale-down',
    ]),
    choice('object-position', 'objectPosition', '50% 50%', [
      '50% 50%',
      'top',
      'bottom',
      'left',
      'right',
      '20% 80%',
      '150% -20%',
    ]),
  ],
  attributes: {
    heading: 'Portrait in a landscape slot',
    'media-ratio': '16/9',
    'media-src': PICTURE,
    'media-alt': 'Grey placeholder picture',
  },
});
