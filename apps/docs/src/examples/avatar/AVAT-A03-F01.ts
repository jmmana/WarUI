import {
  PEOPLE,
  avatarGroup,
  avatarsOf,
  groupExample,
  groupWithAvatarsSource,
  number,
} from '../../lib/avatar-example.js';

export default groupExample(
  {
    featureId: 'AVAT-A03-F01',
    title: 'Avatar group stacking',
    description:
      'war-avatar-group overlaps its avatars by the overlap percentage of the avatar size. The last item is painted on top by rule, and the overlap uses logical properties so it mirrors in right-to-left layouts. Overlap values outside 0 to 80 are clamped; an invalid value falls back to 25.',
    expectedBehavior:
      'Changing the overlap moves the avatars closer together or apart; the last avatar stays on top.',
    controls: [number('overlap', 'Overlap (%)', 30, 0, 80)],
    render(target, { overlap }) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'Project members'],
        ['overlap', String(overlap)],
      ]);
      group.append(...avatarsOf(doc, PEOPLE.slice(0, 5)));
      target.append(group);
    },
  },
  (frame) =>
    groupWithAvatarsSource(frame, PEOPLE.slice(0, 5), [
      ['label', 'Project members'],
      ['overlap', '30'],
    ]),
);
