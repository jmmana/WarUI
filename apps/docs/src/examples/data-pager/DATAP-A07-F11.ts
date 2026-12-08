import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'The pseudo-locale expands and accents catalog text to find clipping and hard-coded strings.',
    expectedBehavior: 'Text expands and translated strings are marked.',
    controls: [
      { name: 'pseudo', label: 'Pseudo mode', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['jumper', true],
        ['summary', true],
      ]);
      pager.pseudoLocale = Boolean(values.pseudo);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['pseudo-locale', true],
    ]),
);
