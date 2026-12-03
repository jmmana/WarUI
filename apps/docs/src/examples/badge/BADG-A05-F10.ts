import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A05-F10',
    title: 'Reduced motion',
    description:
      'motion="auto" follows the system prefers-reduced-motion setting; "reduce" always replaces the pulse with a static ring and "full" always plays it. The pulse is limited to a few repetitions and never flashes; the information (the status text and glyph) is the same in every mode.',
    expectedBehavior:
      'With reduce the pulse stops and the badge stays clearly marked by a static ring.',
    controls: [choice('preference', 'Preference', 'reduce', ['auto', 'reduce', 'full'])],
    render(target, { preference }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['status', 'busy'],
            ['pulse', true],
            ['pulse-count', '5'],
            ['motion', String(preference)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'busy'],
      ['pulse', true],
      ['motion', 'auto'],
    ]),
);
