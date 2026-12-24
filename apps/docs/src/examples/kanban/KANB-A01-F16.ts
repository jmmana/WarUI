import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F16',
  title: 'Vertical orientation',
  description:
    'Stack the columns as lanes, with the cards of each one flowing across.',
  expectedBehavior:
    'The button swaps the orientation; no card is lost and Up and Down move between lanes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      description: 'Which way the columns are laid out.',
    },
    {
      kind: 'Property',
      name: 'laneHeight',
      type: 'number',
      description:
        'Height of a lane in pixels; column width, minWidth and maxWidth size one lane.',
    },
    {
      kind: 'Property',
      name: 'laneHeaderPosition',
      type: "'start' | 'top'",
      description: 'Where the header of a lane sits.',
    },
    {
      kind: 'Event',
      name: 'war-orientation-change',
      type: '{ previous, orientation }',
      description: 'After the orientation changes.',
    },
  ],
  sources: workSources(
    "board.orientation = 'vertical';\nboard.laneHeaderPosition = 'start';",
  ),
  render(target) {
    const board = createWorkBoard(target, { orientation: 'vertical' });
    const log = createLog(target);
    board.addEventListener('war-orientation-change', (event) => {
      const { orientation } = (event as CustomEvent<{ orientation: string }>)
        .detail;
      log(`orientation: ${orientation}`);
    });
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Toggle orientation';
    button.addEventListener('click', () => {
      board.orientation =
        board.orientation === 'vertical' ? 'horizontal' : 'vertical';
    });
    target.prepend(button);
  },
} satisfies Example;
