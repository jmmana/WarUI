import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F10',
  title: 'Horizontal scroll container',
  description:
    'Scroll a wide board sideways with the wheel, the keyboard or code.',
  expectedBehavior:
    'Wheel over the board background: it moves sideways and the line shows the position and its source.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'wheelScrollHorizontal',
      type: 'boolean',
      description: 'A plain wheel over the background scrolls sideways.',
    },
    {
      kind: 'Property',
      name: 'scrollbarStyle',
      type: "'native' | 'thin' | 'hover'",
      description: 'Look of the scrollbar.',
    },
    {
      kind: 'Property',
      name: 'scrollLeft',
      type: 'number',
      description: 'Reads or sets the position.',
    },
    {
      kind: 'Event',
      name: 'war-scroll',
      type: '{ scrollLeft, scrollTop, source }',
      description: 'Each scroll of the board.',
    },
  ],
  sources: workSources(
    "board.wheelScrollHorizontal = true;\nboard.scrollbarStyle = 'thin';\nboard.addEventListener('war-scroll', (event) => console.log(event.detail));",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      columnWidth: 420,
      wheelScrollHorizontal: true,
      scrollbarStyle: 'thin',
    });
    const log = createLog(target);
    board.addEventListener('war-scroll', (event) => {
      const { scrollLeft, source } = (
        event as CustomEvent<{ scrollLeft: number; source: string }>
      ).detail;
      log(`${Math.round(scrollLeft)} px, ${source}`);
    });
  },
} satisfies Example;
