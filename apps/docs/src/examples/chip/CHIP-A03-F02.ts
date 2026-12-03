import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A03-F02',
    title: 'Filled, outlined and soft styles',
    description:
      'The appearance attribute switches between filled, outlined and soft treatments of the same tone. Every style keeps its text contrast and a visible border in forced-colour mode.',
    expectedBehavior:
      'Choosing an appearance changes how the chip is painted; an unknown value shows the default chip.',
    controls: [
      choice('appearance', 'Appearance', 'filled', [
        'filled',
        'outlined',
        'soft',
        'unknown',
      ]),
    ],
    render(target, { appearance }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', 'Review'],
            ['tone', 'info'],
            ['appearance', String(appearance)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Review'],
      ['tone', 'info'],
      ['appearance', 'outlined'],
    ]),
);
