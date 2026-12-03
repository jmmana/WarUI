import { PICTURE, cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F10',
  title: 'Skeleton loading structure',
  expectedBehavior: 'Skeleton matches the approximate final layout.',
  controls: [check('loading', 'loading', true)],
  attributes: {
    title: 'Article',
    'media-ratio': '16/9',
    'skeleton-lines': '3',
  },
  markup: `<img slot="media" alt="" src="${PICTURE}" /><p>Loaded content.</p>`,
});
