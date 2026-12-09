import {
  avatar,
  avatarExample,
  avatarSource,
  status,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A03-F05',
    title: 'Hover card with details',
    description:
      'Show richer profile details on hover or keyboard focus while retaining the avatar as the accessible trigger.',
    expectedBehavior:
      'Hover or focus the avatar to reveal the profile card; press Escape to dismiss it.',
    controls: [],
    render(target) {
      const person = avatar(target.ownerDocument, '', [
        ['name', 'Grace Hopper'],
        ['tooltip', true],
        ['tooltip-text', 'Engineer · compiler pioneer'],
      ]);
      const card = target.ownerDocument.createElement('span');
      card.slot = 'tooltip';
      card.textContent =
        'Grace Hopper · Computer scientist · United States Navy';
      person.append(card);
      target.append(
        person,
        status(
          target.ownerDocument,
          'Hover or focus the avatar to show profile details.',
        ),
      );
    },
  },
  (frame) =>
    avatarSource(
      frame,
      '<span slot="tooltip">Grace Hopper · Computer scientist · United States Navy</span>',
      [
        ['name', 'Grace Hopper'],
        ['tooltip', true],
      ],
    ),
);
