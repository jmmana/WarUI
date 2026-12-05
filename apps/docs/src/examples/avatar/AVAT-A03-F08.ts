import { avatar, groupExample, groupSource, avatarGroup, status } from '../../lib/avatar-example.js';

const names = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson'];

export default groupExample(
  {
    featureId: 'AVAT-A03-F08',
    title: 'Drag and drop reorder',
    description: 'Reorder group members by dragging an avatar; keyboard users can use the move buttons beside the group.',
    expectedBehavior: 'Drag one avatar over another to change its position. The move buttons offer the same action without a pointer.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = avatarGroup(doc, '', [['label', 'Reorder project members'], ['layout', 'row']]);
      for (const name of names) {
        const person = avatar(doc, '', [['name', name]]) as HTMLElement & { draggable: boolean };
        person.draggable = true;
        person.addEventListener('dragstart', (event) => event.dataTransfer?.setData('text/plain', name));
        person.addEventListener('dragover', (event) => event.preventDefault());
        person.addEventListener('drop', (event) => {
          event.preventDefault();
          const sourceName = event.dataTransfer?.getData('text/plain');
          const source = [...group.children].find((child) => child.getAttribute('name') === sourceName);
          if (source && source !== person) group.insertBefore(source, person);
        });
        group.append(person);
      }
      const message = status(doc, 'Use the keyboard move controls to reorder without dragging.');
      const controls = doc.createElement('div');
      for (const [text, offset] of [['Move first to end', -1], ['Move last to start', 1]] as const) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', () => {
          const children = [...group.children];
          const moved = offset < 0 ? children.shift() : children.pop();
          if (moved) offset < 0 ? group.append(moved) : group.prepend(moved);
          message.textContent = [...group.children].map((child) => child.getAttribute('name')).join(' → ');
        });
        controls.append(button);
      }
      target.append(group, controls, message);
    },
  },
  (frame) => groupSource(frame, names.map((name) => `<war-avatar name="${name}" draggable="true"></war-avatar>`).join('\n'), [['label', 'Reorder project members'], ['layout', 'row']]),
);
