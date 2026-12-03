import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A05-F11',
    title: 'Touch and magnification',
    description:
      'touch-targets enlarges a focusable badge to a 2.75rem target (--war-badge-touch-size). Sizes use rem-based tokens, so text follows font-size changes and browser zoom; long text is truncated at the max inline size and the tooltip wraps instead of scrolling horizontally.',
    expectedBehavior:
      'At any zoom level and size the badge and its details stay readable, and the target keeps its minimum size.',
    controls: [
      choice('zoom', 'Zoom', '100%', ['100%', '200%', '400%']),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { zoom, size }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.fontSize = String(zoom);
      box.style.maxInlineSize = '100%';
      box.append(
        row(
          doc,
          badge(doc, '', [
            ['text', 'Unread messages'],
            ['size', String(size)],
            ['tooltip', 'You have unread messages in your inbox and in two other folders.'],
            ['touch-targets', true],
          ]),
        ),
      );
      target.append(box);
    },
  },
  (frame) =>
    badgeSource(frame, 'Unread messages', [
      ['size', 'md'],
      ['tooltip', 'You have unread messages.'],
      ['touch-targets', true],
    ]),
);
