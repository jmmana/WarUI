import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A06-F04',
    title: 'Density and size scales',
    description:
      'density (compact, comfortable, spacious) changes padding and gap; size (sm, md, lg) changes the box and font size. They are independent and the minimum size never shrinks. Without a density attribute the badge inherits the nearest data-war-density region of the page.',
    expectedBehavior: 'Spacing and sizes change independently of each other.',
    controls: [
      choice('density', 'Density', 'comfortable', ['compact', 'comfortable', 'spacious']),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    api: [
      { kind: 'attribute', name: 'density', type: 'compact | comfortable | spacious', description: 'Spacing scale; inherited from data-war-density when unset.' },
      { kind: 'attribute', name: 'size', type: 'sm | md | lg', description: 'Size scale.' },
    ],
    render(target, { density, size }) {
      const doc = target.ownerDocument;
      target.append(
        region(
          doc,
          undefined,
          badge(doc, '', [
            ['text', 'Inbox 12'],
            ['variant', 'primary'],
            ['density', String(density)],
            ['size', String(size)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Inbox 12'],
      ['density', 'compact'],
      ['size', 'md'],
    ]),
);
