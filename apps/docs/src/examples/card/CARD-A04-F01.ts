import { PICTURE, cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F01',
  title: 'Aspect-ratio locked media',
  expectedBehavior:
    'The media box keeps the chosen ratio; the picture is cropped or letter-boxed by object-fit. Without a ratio the media keeps its intrinsic size.',
  controls: [
    choice('media-ratio', 'mediaRatio', '16/9', [
      '',
      '16/9',
      '4/3',
      '1/1',
      '3/4',
      '21/9',
    ]),
    choice('object-fit', 'objectFit', 'cover', ['cover', 'contain', 'fill']),
  ],
  attributes: {
    heading: 'Product video',
    subtitle: 'Every thumbnail is the same shape',
    'media-label': 'Product thumbnail',
    'media-src': PICTURE,
    'media-alt': 'Grey placeholder picture',
  },
});
