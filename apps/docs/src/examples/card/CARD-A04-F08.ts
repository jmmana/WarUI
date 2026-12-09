import { PICTURE, cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F08',
  title: 'Video and interactive media support',
  expectedBehavior:
    'The poster shows before playback. Autoplay is always muted, hover or focus can start the preview, and reduced-motion users are never autoplayed.',
  controls: [
    check('autoplay', 'autoplay', false),
    check('muted', 'muted', true),
    check('play-on-hover', 'playOnHover', true),
    check('media-loop', 'mediaLoop', true),
    check('media-controls', 'Native controls', true),
  ],
  attributes: {
    heading: 'Tutorial preview',
    'media-ratio': '16/9',
    'media-kind': 'video',
    'media-src':
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    poster: PICTURE,
    'media-alt': 'Flower opening, preview clip',
  },
  apply(card, values) {
    for (const name of ['autoplay', 'muted', 'play-on-hover', 'media-loop'])
      if (values[name]) card.setAttribute(name, '');
    if (!values['media-controls']) card.setAttribute('media-controls', 'false');
  },
});
