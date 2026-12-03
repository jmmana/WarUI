import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F01',
    title: 'Shape variants',
    description:
      'The shape attribute offers circle, rounded and square avatars with a consistent radius that scales with the size. Override the radius with --war-avatar-radius. Unknown values fall back to circle.',
    expectedBehavior:
      'Choosing a shape reshapes the avatar immediately; an unknown shape shows the circle.',
    controls: [
      choice('shape', 'Shape', 'rounded', [
        'circle',
        'rounded',
        'square',
        'unknown',
      ]),
    ],
    render(target, { shape }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Ada Lovelace'],
            ['shape', String(shape)],
            ['size', 'lg'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['shape', 'rounded'],
    ]),
);
