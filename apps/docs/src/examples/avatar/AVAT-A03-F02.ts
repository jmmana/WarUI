import {
  PEOPLE,
  avatarGroup,
  avatarsOf,
  groupExample,
  groupWithAvatarsSource,
  number,
  status,
} from '../../lib/avatar-example.js';

export default groupExample(
  {
    featureId: 'AVAT-A03-F02',
    title: 'Overflow counter',
    description:
      'The max attribute limits the visible avatars; a plus counter stands for the rest. The counter is a button named "N more" that fires war-overflow with the hidden names. A max of 0, an invalid max, or a max equal to the number of avatars shows everyone and no counter; counts above 999 read +999+ while the accessible name keeps the exact number.',
    expectedBehavior:
      'Lowering max hides avatars and grows the counter; activating the counter reports the hidden people.',
    controls: [number('max', 'Max visible', 3, 0, 7)],
    render(target, { max }) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'Project members'],
        ['max', String(max)],
      ]);
      group.append(...avatarsOf(doc, PEOPLE));
      const line = status(doc, 'Activate the counter to list hidden people.');
      group.addEventListener('war-overflow', (event) => {
        const { names } = (event as CustomEvent<{ names: string[] }>).detail;
        line.textContent = `Hidden: ${names.join(', ')}`;
      });
      target.append(group, line);
    },
  },
  (frame) =>
    groupWithAvatarsSource(frame, PEOPLE, [
      ['label', 'Project members'],
      ['max', '3'],
    ]),
);
