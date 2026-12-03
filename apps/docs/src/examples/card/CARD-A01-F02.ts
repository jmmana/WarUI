import { PICTURE, cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F02',
  title: 'Media region above or beside content',
  expectedBehavior: 'Media moves to the chosen side and content reflows.',
  controls: [
    choice('media-position', 'mediaPosition', 'top', [
      'top',
      'start',
      'end',
      'bottom',
    ]),
  ],
  attributes: {
    title: 'Local news',
    body: 'The bridge reopens on Monday.',
    'media-ratio': '16/9',
  },
  markup: `<img slot="media" alt="" src="${PICTURE}" />`,
});
