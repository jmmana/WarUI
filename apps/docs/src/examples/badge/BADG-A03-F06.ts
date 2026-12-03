import {
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F06',
    title: 'Pulse and attention animation',
    description:
      'The pulse attribute draws attention with a ring that repeats pulse-count times (default 3, at most 10) and then stops; it never loops forever. The duration is the --war-badge-pulse-duration token. With reduced motion and in print the pulse becomes a static ring.',
    expectedBehavior:
      'Turning pulse on makes the badge pulse a few times and stop; with reduced motion it shows a static ring instead.',
    controls: [check('pulse', 'Pulse', true)],
    render(target, { pulse }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', 'New'],
            ['variant', 'primary'],
            ['label', 'New activity'],
            ...(pulse ? ([['pulse', true]] as [string, true][]) : []),
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'New'],
      ['variant', 'primary'],
      ['label', 'New activity'],
      ['pulse', true],
    ]),
);
