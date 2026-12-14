import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F09',
  title: 'Aspect-ratio locking for card media',
  expected:
    'Every media box keeps the configured ratio, cropped (cover) or letterboxed (contain), with a placeholder reserving the space.',
  controls: [
    choice('ratio', 'Ratio', '4/3', ['1/1', '4/3', '16/9', '3/4', 'none']),
    choice('fit', 'Fit', 'cover', ['cover', 'contain']),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['media-field', 'image'],
    ['media-aspect-ratio', String(values.ratio ?? '4/3')],
    ['media-fit', String(values.fit ?? 'cover')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.mediaField = 'image';
    element.mediaAltField = 'name';
    element.mediaAspectRatio = String(values.ratio ?? '4/3');
    element.mediaFit = (values.fit ?? 'cover') as 'cover' | 'contain';
    element.data = products(8).map((item) => ({
      ...item,
      image: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
    }));
  },
});
