import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'numbering-system shows digits in the locale script while data stays plain numbers; normalizeDigits() converts mixed digits back for inputs.',
    expectedBehavior: 'Digits switch to the chosen script.',
    controls: [
      choice('numbering-system', 'Numbering system', 'arab', [
        'latn',
        'arab',
        'deva',
        'beng',
      ]),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['progress', '45'],
        ['numbering-system', String(v['numbering-system'])],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['progress', '45'],
      ['numbering-system', 'arab'],
    ]),
);
