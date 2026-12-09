import {
  avatar,
  avatarExample,
  avatarSource,
  row,
  samplePicture,
} from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & {
  members?: Array<{ name?: string; src?: string }>;
};

const PEOPLE = [
  'Ada Lovelace',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Alan Turing',
  'Katherine Johnson',
];

export default avatarExample(
  {
    featureId: 'AVAT-A04-F05',
    title: 'Team and organisation avatars',
    description:
      'Builds a collage from several members with up to four tiles. The layout is automatic; with more than four members the last tile shows +N. Members without a picture show their initial.',
    expectedBehavior:
      'One member fills the avatar, two split it, three use one tall tile, four fill a grid, and more than four show +N in the fourth tile.',
    controls: [
      {
        name: 'count',
        label: 'Members',
        type: 'number',
        default: 3,
        min: 0,
        max: 6,
      },
    ],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', []) as DemoAvatar;
      element.members = PEOPLE.slice(0, Number(count)).map((name, index) =>
        index % 2 === 0
          ? { name, src: samplePicture(String(index + 1)) }
          : { name },
      );
      target.append(row(doc, element));
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Core team']]),
);
