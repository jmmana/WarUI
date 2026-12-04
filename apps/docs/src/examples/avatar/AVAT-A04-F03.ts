import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  row,
  samplePicture,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F03',
    title: 'Anonymous and deleted users',
    description:
      'The anonymous flag shows a neutral icon and never uses the picture, name, initials or identity, so nothing leaks. The accessible name is translatable through anonymous-label.',
    expectedBehavior:
      'Switching anonymous on replaces the picture and initials with the neutral icon and the label "Deleted user"; switching it off shows the person again.',
    controls: [check('anonymous', 'Anonymous', true)],
    render(target, { anonymous }) {
      const doc = target.ownerDocument;
      const attributes: Array<[string, string | true]> = [
        ['src', samplePicture()],
        ['name', 'Ada Lovelace'],
        ['label', 'Ada Lovelace'],
        ['subtitle', 'ada@example.com'],
        ['anonymous-label', 'Deleted user'],
      ];
      if (anonymous) attributes.push(['anonymous', true]);
      target.append(row(doc, avatar(doc, '', attributes)));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['anonymous', true],
      ['anonymous-label', 'Deleted user'],
    ]),
);
