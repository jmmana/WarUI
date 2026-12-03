import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  panel,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F11',
    title: 'Touch and magnification',
    description:
      'Interactive avatars keep a 44 CSS pixel hit area even at small sizes (touch-targets), sizes and text use rem so they follow text resizing, and long descriptions wrap instead of clipping or scrolling sideways.',
    expectedBehavior:
      'Raising the zoom or choosing a size keeps the layout usable, with no clipped content.',
    controls: [
      choice('zoom', 'Zoom', '100%', ['100%', '200%', '400%']),
      choice('size', 'Size', 'xs', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, { zoom, size }) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('div');
      frame.style.fontSize = String(zoom);
      frame.style.maxInlineSize = '100%';
      frame.append(
        avatar(doc, '', [
          ['name', 'Ana Lopez'],
          ['interactive', true],
          ['size', String(size)],
          ['text-alternative', 'visible'],
          [
            'description',
            'Team lead of the accessibility working group, based in Madrid.',
          ],
        ]),
      );
      target.append(panel(doc, frame));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['interactive', true],
      ['size', 'xs'],
      ['touch-targets', 'true'],
    ]),
);
