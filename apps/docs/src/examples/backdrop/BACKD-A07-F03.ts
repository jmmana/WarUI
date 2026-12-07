import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F03',
    title: 'Locale number formatting',
    description:
      'Percentages, step counts and pending counts format by locale (grouping, decimals, compact notation) independent of the page language.',
    expectedBehavior: 'The percentage and counts follow the chosen locale.',
    controls: [choice('locale', 'Locale', 'de', ['en', 'de', 'ar', 'hi'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['progress', '45'],
        ['steps', 'A,B,C'],
        ['show-count', true],
        ['locale', String(v.locale)],
        ['number-format', 'compact'],
      ]);
      (demo.backdrop as unknown as { beginLoading(): number }).beginLoading();
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['progress', '45'],
      ['locale', 'de'],
    ]),
);
