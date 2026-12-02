import {
  avatar,
  avatarExample,
  avatarSource,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F02',
    title: 'Initials fallback',
    description:
      'Without an image the avatar shows one or two initials taken from the name, in any script.',
    expectedBehavior:
      '"Ada Lovelace" shows AL, a single name shows one letter, "山田 太郎" shows 山太 and emoji are skipped.',
    controls: [
      { name: 'name', label: 'Name', type: 'text', default: 'Ada Lovelace' },
    ],
    render(target, { name }) {
      target.append(
        avatar(target.ownerDocument, '', [['name', String(name)]]),
      );
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace']]),
);
