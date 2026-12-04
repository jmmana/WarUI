import { avatarGroup, groupExample, groupWithAvatarsSource } from '../../lib/avatar-example.js';

const directory = [
  { id: 'ada', fullName: 'Ada Lovelace', photo: '/assets/avatars/ada.png', role: 'Mathematician' },
  { id: 'grace', fullName: 'Grace Hopper', photo: '/assets/avatars/grace.png', role: 'Engineer' },
  { id: 'katherine', fullName: 'Katherine Johnson', photo: '/assets/avatars/katherine.png', role: 'Mathematician' },
];

export default groupExample(
  {
    featureId: 'AVAT-A04-F07',
    title: 'Data-driven avatar list',
    description:
      'Map an array of people into a war-avatar-group by naming the data fields. Replacing the array updates existing avatar nodes by position and removes stale generated entries.',
    expectedBehavior:
      'The group renders the mapped names and secondary text. Toggle the data update to change one record while retaining the existing avatar element.',
    controls: [
      { name: 'updated', label: 'Update first record', type: 'checkbox', default: false },
    ],
    render(target, { updated }) {
      const group = avatarGroup(target.ownerDocument, '', [['label', 'Project contributors']]) as HTMLElement & {
        fields: { name?: string; value?: string; src?: string; status?: string; label?: string; subtitle?: string };
        items: readonly Record<string, unknown>[];
      };
      group.fields = { name: 'fullName', value: 'id', src: 'photo', subtitle: 'role' };
      group.items = updated
        ? [{ ...directory[0]!, fullName: 'Ada Byron', role: 'Writer' }, ...directory.slice(1)]
        : directory;
      target.append(group);
    },
  },
  (frame) => groupWithAvatarsSource(frame, directory.map((person) => ({ name: person.fullName, src: person.photo })), [['label', 'Project contributors']]),
);
