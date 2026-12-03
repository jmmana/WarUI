import {
  attrs,
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F02',
    title: 'Dots spinner',
    description:
      'Three to twelve dots that bounce, pulse or orbit in sequence, evenly spaced.',
    expectedBehavior:
      'The dots animate one after another in the chosen style; counts outside 3 to 12 are clamped.',
    controls: [
      num('dotCount', 'Dot count', 3, 3, 12),
      choice('dotMotion', 'Motion', 'bounce', ['bounce', 'pulse', 'orbit']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['type', 'dots'],
            ['label', 'Someone is typing'],
            ...attrs(values, { dotCount: 'dot-count', dotMotion: 'dot-motion' }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'dots'],
      ['dot-count', '3'],
      ['dot-motion', 'bounce'],
      ['label', 'Someone is typing'],
    ]),
);
