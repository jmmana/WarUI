import {
  attrs,
  card,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F04',
    title: 'Pulse and ripple',
    description:
      'A circle that expands and fades, repeated at a fixed interval as one pulse or concentric ripples.',
    expectedBehavior:
      'Ripples start one interval apart, expand and fade fully; a short interval feels urgent, a long one calm.',
    controls: [
      num('rippleCount', 'Ripple count', 2, 1, 5),
      num('interval', 'Interval (ms)', 800, 100, 5000),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['type', 'pulse'],
            ['size', 'xl'],
            ['label', 'Searching for your location'],
            ...attrs(values, { rippleCount: 'ripple-count', interval: 'interval' }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'pulse'],
      ['ripple-count', '2'],
      ['interval', '800'],
      ['label', 'Searching for your location'],
    ]),
);
