import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F03',
    title: 'High-contrast theme',
    description:
      'A high-contrast theme strengthens borders, current page and focus.',
    expectedBehavior: 'Borders and focus become stronger.',
    controls: [
      choice('value', 'Theme', 'high-contrast', [
        'high-contrast',
        'light',
        'dark',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['numbered', true],
        ['theme', String(values.value)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
      ['theme', 'high-contrast'],
    ]),
);
