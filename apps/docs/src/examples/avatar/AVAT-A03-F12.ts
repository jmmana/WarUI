import {
  PEOPLE,
  avatarGroup,
  avatarsOf,
  check,
  groupExample,
  groupWithAvatarsSource,
  number,
  status,
} from '../../lib/avatar-example.js';

export default groupExample(
  {
    featureId: 'AVAT-A03-F12',
    title: 'Add person button in a group',
    description:
      'The optional add-button attribute appends a plus button after the avatars that fires war-add. It is a real button (keyboard reachable) named by add-label. A disabled group, or a group that reached its capacity, keeps the button but marks it aria-disabled and ignores activation.',
    expectedBehavior:
      'Activating the plus button reports war-add; with the capacity reached or the group disabled nothing happens.',
    controls: [
      number('capacity', 'Capacity (0 = no limit)', 0, 0, 6),
      check('disabled', 'Disabled'),
    ],
    render(target, { capacity, disabled }) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'Project members'],
        ['add-button', true],
        ['add-label', 'Invite a person'],
        ['capacity', String(capacity)],
        ...(disabled ? ([['disabled', true]] as [string, string | true][]) : []),
      ]);
      group.append(...avatarsOf(doc, PEOPLE.slice(0, 3)));
      const line = status(doc, 'Press the plus button.');
      let invites = 0;
      group.addEventListener('war-add', () => {
        invites += 1;
        line.textContent = `war-add fired ${invites} time(s)`;
      });
      target.append(group, line);
    },
  },
  (frame) =>
    groupWithAvatarsSource(frame, PEOPLE.slice(0, 3), [
      ['label', 'Project members'],
      ['add-button', true],
      ['add-label', 'Invite a person'],
    ]),
);
