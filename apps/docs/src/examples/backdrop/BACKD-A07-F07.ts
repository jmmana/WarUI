import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F07',
    title: 'Plural-aware messages',
    description:
      'A messages map accepts ICU-style plural templates ({count, plural, one {...} other {...}}), validated with validateIcuPlural(); built-in counts use the locale plural rules.',
    expectedBehavior:
      'The pending count reads "1 request" and "3 requests" (or the locale forms).',
    controls: [
      {
        name: 'count',
        label: 'Pending requests',
        type: 'number',
        default: 3,
        min: 1,
        max: 12,
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['show-count', true],
      ]);
      const counter = demo.backdrop as unknown as { beginLoading(): number };
      for (let i = 0; i < Number(v.count); i++) counter.beginLoading();
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['show-count', true],
    ]),
);
