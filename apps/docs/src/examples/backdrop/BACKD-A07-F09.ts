import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'amount with currency or unit shows the locale form, and unit-system converts metric to imperial.',
    expectedBehavior:
      'The amount changes form with the locale and the unit system.',
    controls: [
      choice('unit-system', 'Unit system', 'imperial', ['metric', 'imperial']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['amount', '12.5'],
        ['unit', 'kilometer'],
        ['unit-system', String(v['unit-system'])],
        ['locale', 'en'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['amount', '12.5'],
      ['currency', 'EUR'],
      ['locale', 'de'],
    ]),
);
