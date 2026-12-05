import { avatar, avatarGroup, groupExample, groupSource, status } from '../../lib/avatar-example.js';

const people = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson', 'Mary Jackson'];

export default groupExample(
  {
    featureId: 'AVAT-A03-F03',
    title: 'Overflow popover with the hidden people',
    description: 'Activate the group overflow control to reveal the names hidden behind the summary count.',
    expectedBehavior: 'The visible group summarizes hidden members; activating the overflow button lists their names.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [['label', 'Project reviewers'], ['max', '2']]);
      for (const name of people) group.append(avatar(doc, '', [['name', name]]));
      const detail = status(doc, 'Activate the +N control to inspect hidden people.');
      group.addEventListener('war-overflow', (event) => {
        const names = (event as CustomEvent<{ names: string[] }>).detail.names;
        detail.textContent = `Hidden people: ${names.join(', ')}`;
      });
      target.append(group, detail);
    },
  },
  (frame) => groupSource(frame, people.map((name) => `<war-avatar name="${name}"></war-avatar>`).join('\n'), [['label', 'Project reviewers'], ['max', '2']]),
);
