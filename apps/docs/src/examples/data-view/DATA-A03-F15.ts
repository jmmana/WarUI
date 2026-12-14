import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F15',
  title: 'Lazy-loaded item images',
  expected:
    'With lazy on, only nearby images request data. Reserved aspect boxes prevent layout shift.',
  controls: [
    check('lazy', 'Lazy', true),
    choice('margin', 'Root margin', '200px', ['0px', '200px', '1000px']),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['media-field', 'image'],
    ['media-alt-field', 'title'],
    ['media-aspect-ratio', '4/3'],
    ['media-root-margin', String(values.margin ?? '200px')],
    ...(values.lazy === false
      ? []
      : ([['media-lazy', '']] as [string, string][])),
  ],
  setup(element, values) {
    element.mediaLazy = values.lazy !== false;
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      title: `Photo ${id + 1}`,
      image: `data:image/gif;base64,R0lGODlhAQABAAAAACw=#${id}`,
    }));
  },
});
