import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F03',
    title: 'Filled, outlined and soft styles',
    description:
      'The appearance attribute switches between filled, outlined and soft treatments of the same variant. Every style keeps its text contrast on theme surfaces and a visible border in forced-colour mode.',
    expectedBehavior:
      'Choosing an appearance changes how the badge is painted; an unknown value shows the filled badge.',
    controls: [
      choice('appearance', 'Appearance', 'soft', [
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
          badge(doc, '', [
            ['text', 'Review'],
            ['variant', 'info'],
            ['appearance', String(appearance)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Review'],
      ['variant', 'info'],
      ['appearance', 'outlined'],
    ]),
);
