import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F24',
  title: 'Responsive layout breakpoints',
  description:
    'Change the layout by the width of the container, not of the window.',
  expectedBehavior:
    'Narrowing the board under 600px stacks the columns; the line names the active breakpoint.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'breakpoints',
      type: 'KanbanBreakpoint[]',
      description: 'name, minWidth, maxWidth and the options to override.',
    },
    {
      kind: 'Property',
      name: 'activeBreakpoint',
      type: 'string',
      description: 'Read-only name of the last match.',
    },
    {
      kind: 'Event',
      name: 'war-breakpoint-change',
      type: '{ previous, breakpoint }',
      description: 'Once per crossing, with 8px of hysteresis.',
    },
  ],
  sources: workSources(
    "board.breakpoints = [{ name: 'narrow', maxWidth: 600, orientation: 'vertical', density: 'compact' }];",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      breakpoints: [
        {
          name: 'narrow',
          maxWidth: 600,
          orientation: 'vertical',
          density: 'compact',
        },
        {
          name: 'medium',
          minWidth: 600,
          maxWidth: 1100,
          columnWidthMode: 'fluid',
        },
      ],
    });
    const log = createLog(target);
    board.addEventListener('war-breakpoint-change', () =>
      log(`breakpoint: ${board.activeBreakpoint ?? 'none'}`),
    );
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Toggle narrow container';
    button.addEventListener('click', () => {
      target.style.maxInlineSize = target.style.maxInlineSize ? '' : '400px';
    });
    target.prepend(button);
  },
} satisfies Example;
