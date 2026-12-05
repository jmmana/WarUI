import {
  avatar,
  avatarGroup,
  avatarSource,
  groupExample,
  groupSource,
  status,
} from '../../lib/avatar-example.js';

const people = [
  ['Ada Lovelace', 'ada', 'online'],
  ['Grace Hopper', 'grace', 'away'],
  ['Katherine Johnson', 'katherine', 'busy'],
] as const;

export default groupExample(
  {
    featureId: 'AVAT-A05-F06',
    title: 'Item-level list semantics',
    description:
      'The labelled group exposes each person as a list item with its one-based position and total set size. The item name, presence and selected state remain available as users move through the group.',
    expectedBehavior:
      'Each avatar reports its list position and set size. Selecting an avatar updates its pressed state in the semantic inspector.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [
        ['label', 'On-call engineers'],
        ['selection-mode', 'multiple'],
      ]);
      for (const [name, value, presence] of people)
        group.append(
          avatar(doc, '', [
            ['name', name],
            ['value', value],
            ['status', presence],
          ]),
        );

      const inspector = doc.createElement('ol');
      inspector.setAttribute('aria-label', 'Avatar item semantics');
      const update = () => {
        inspector.replaceChildren(
          ...group.avatars.map((person) => {
            const item = doc.createElement('li');
            const button = person.shadowRoot?.querySelector('[part="base"]');
            const selected = button?.getAttribute('aria-pressed') === 'true';
            item.textContent = `${person.name} (${person.resolvedValue}), ${person.status ?? 'no presence'}, position ${person.getAttribute('aria-posinset')} of ${person.getAttribute('aria-setsize')}, ${selected ? 'selected' : 'not selected'}`;
            return item;
          }),
        );
      };
      group.addEventListener('war-selection-change', update);
      target.append(
        group,
        inspector,
        status(
          doc,
          'Select one or more people to inspect their current state.',
        ),
      );
      update();
    },
  },
  (frame) =>
    groupSource(
      frame,
      people
        .map(([name, value, presence]) =>
          avatarSource(frame, '', [
            ['name', name],
            ['value', value],
            ['status', presence],
          ]),
        )
        .join('\n'),
      [
        ['label', 'On-call engineers'],
        ['selection-mode', 'multiple'],
      ],
    ),
);
