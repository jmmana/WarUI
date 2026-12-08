import type { WarCardGroup } from '@warlockcode/warui';
import {
  cardGroupExample,
  check,
  demoCards,
  makeCard,
  status,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F09',
  title: 'Drag-and-drop between groups',
  expectedBehavior:
    'Drag a card to the other column, or focus it and press Alt+Shift+Arrow. Valid targets get a dashed outline.',
  controls: [check('locked', 'Done column refuses cards', false)],
  attributes: {
    'drag-group': 'board',
    label: 'To do',
    id: 'todo',
    orientation: 'vertical',
  },
  cards: demoCards('task', 3, { reorderable: '', interactive: '' }),
  apply(group, values, target) {
    const doc = target.ownerDocument;
    const done = doc.createElement('war-card-group') as WarCardGroup;
    done.setAttribute('drag-group', 'board');
    done.setAttribute('label', 'Done');
    done.id = 'done';
    done.append(
      makeCard(doc, {
        id: 'task0',
        heading: 'Task 0',
        attributes: { reorderable: '', interactive: '' },
      }),
    );
    done.acceptDrop = () => values['locked'] !== true;
    target.append(done);
    const line = status(target, 'Drop a card on the other column.');
    for (const column of [group, done])
      column.addEventListener('war-group-move', (event) => {
        const detail = (
          event as CustomEvent<{
            id: string;
            source: { label: string };
            target: { label: string };
          }>
        ).detail;
        line.textContent = `${detail.id}: ${detail.source.label} to ${detail.target.label}`;
      });
  },
});
