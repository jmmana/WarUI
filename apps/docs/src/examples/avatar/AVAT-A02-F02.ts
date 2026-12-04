import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F02',
    title: 'Size scale',
    description:
      'The size attribute accepts xs, sm, md, lg and xl, or a custom pixel size such as 72 (16 to 256). The initials scale with the avatar and never get smaller than 0.5rem. Invalid values fall back to md.',
    expectedBehavior:
      'Choosing a size resizes the avatar and its initials; an invalid size shows the medium avatar.',
    controls: [
      choice('size', 'Size', 'lg', [
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
        '72',
        '9000',
        'unknown',
      ]),
    ],
    render(target, { size }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Grace Hopper'],
            ['size', String(size)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Grace Hopper'],
      ['size', 'lg'],
    ]),
);
