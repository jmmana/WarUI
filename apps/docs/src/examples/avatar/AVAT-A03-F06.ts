import {
  PEOPLE,
  avatarGroup,
  avatarsOf,
  choice,
  groupExample,
  groupWithAvatarsSource,
  number,
  status,
} from '../../lib/avatar-example.js';

export default groupExample(
  {
    featureId: 'AVAT-A03-F06',
    title: 'Selection and multi-select',
    description:
      'With selection-mode single or multiple the avatars become toggle buttons (aria-pressed) with a check overlay. war-selection-change reports the selected values; max-selected limits a multiple selection and reset() clears it. An invalid mode behaves as none.',
    expectedBehavior:
      'Clicking avatars selects them; single mode keeps one, multiple mode stops at max-selected.',
    controls: [
      choice('mode', 'Selection mode', 'multiple', ['single', 'multiple']),
      number('maxSelected', 'Max selected (0 = no limit)', 0, 0, 5),
    ],
    render(target, { mode, maxSelected }) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'Pick reviewers'],
        ['layout', 'row'],
        ['selection-mode', String(mode)],
        ['max-selected', String(maxSelected)],
      ]);
      group.append(...avatarsOf(doc, PEOPLE.slice(0, 5)));
      const line = status(doc, 'Selected: none');
      group.addEventListener('war-selection-change', (event) => {
        const { value } = (event as CustomEvent<{ value: string[] }>).detail;
        line.textContent = `Selected: ${value.join(', ') || 'none'}`;
      });
      target.append(group, line);
    },
  },
  (frame) =>
    groupWithAvatarsSource(frame, PEOPLE.slice(0, 5), [
      ['label', 'Pick reviewers'],
      ['layout', 'row'],
      ['selection-mode', 'multiple'],
      ['max-selected', '3'],
    ]),
);
