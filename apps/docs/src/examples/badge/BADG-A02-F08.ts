import {
  badge,
  badgeExample,
  badgeSource,
  check,
  number,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F08',
    title: 'Auto-flip to stay visible',
    description:
      'With auto-flip the badge normally overhangs its corner by half its size. When that overhang would leave the viewport on an axis, the badge moves inside the host on that axis. The rule is re-evaluated on scroll and resize and follows the writing direction.',
    expectedBehavior:
      'The host is fixed near the end edge of the viewport; with the distance at 0 and auto-flip on, the badge moves inside the host instead of being cut off.',
    controls: [
      check('autoFlip', 'Auto-flip', true),
      number('distance', 'Distance from the edge (px)', 0, 0, 200),
    ],
    render(target, { autoFlip, distance }) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      host.style.position = 'fixed';
      host.style.insetBlockStart = 'var(--war-space-xl, 2rem)';
      host.style.insetInlineEnd = `${Number(distance) || 0}px`;
      host.style.inlineSize = '3rem';
      host.style.blockSize = '3rem';
      host.style.border = 'var(--war-border-width) solid var(--war-color-border)';
      host.style.background = 'var(--war-color-surface)';
      host.append(
        badge(doc, '', [
          ['text', '9'],
          ['variant', 'danger'],
          ['shape', 'circle'],
          ['label', '9 alerts'],
          ['placement', 'top-end'],
          ...(autoFlip ? ([['auto-flip', true]] as [string, true][]) : []),
        ]),
      );
      target.append(row(doc, host));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '9'],
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['label', '9 alerts'],
      ['placement', 'top-end'],
      ['auto-flip', true],
    ]),
);
