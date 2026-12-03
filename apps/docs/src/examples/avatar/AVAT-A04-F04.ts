import { avatar, avatarExample, avatarSource, choice, row } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F04',
    title: 'Bots and system accounts',
    description:
      'Automated accounts get a distinct shape and a mark so users can tell them apart. The mark is a slot, so any icon can replace it; the accessible name states the kind.',
    expectedBehavior:
      'A bot has rounded-square corners and a bot mark; a system account has a cog mark; a person has neither. Unknown kinds behave like a person.',
    controls: [choice('kind', 'Kind', 'bot', ['person', 'bot', 'system', 'unknown'])],
    render(target, { kind }) {
      const doc = target.ownerDocument;
      const standard = avatar(doc, '', [
        ['name', 'Build runner'],
        ['kind', String(kind)],
      ]);
      const custom = avatar(doc, '', [
        ['name', 'Custom mark'],
        ['kind', String(kind)],
      ]);
      const mark = doc.createElement('span');
      mark.slot = 'mark';
      mark.textContent = '★';
      custom.append(mark);
      target.append(row(doc, standard, custom));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Build runner'],
      ['kind', 'bot'],
    ]),
);
