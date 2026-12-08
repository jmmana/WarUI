import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F04',
    title: 'Density and size scales',
    description: 'density sets spacing and size sets control sizes.',
    expectedBehavior: 'Spacing and sizes change.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'comfortable',
        'compact',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['md', 'sm', 'lg']),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['density', String(values.density)],
        ['size', String(values.size)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['density', 'compact'],
      ['size', 'sm'],
    ]),
);
