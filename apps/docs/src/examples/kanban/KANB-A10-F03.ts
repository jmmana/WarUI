import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A10-F03',
  title: 'Multi-select with Ctrl or Cmd click',
  description: 'Build a selection across columns.',
  expectedBehavior:
    'A click selects one card; Ctrl click (Cmd on Apple) adds or removes a card. The line lists the ids in order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toggleModifier',
      type: "'auto' | 'meta' | 'ctrl' | 'none'",
      description:
        'Key that toggles one card; none makes a plain click toggle.',
    },
    {
      kind: 'Event',
      name: 'war-selection-change',
      type: '{ selectedIds: string[] }',
      description: 'Ids in the order they were selected.',
    },
  ],
  sources: workSources(
    "board.selectionMode = 'multiple';\nboard.addEventListener('war-selection-change', (event) => console.log(event.detail.selectedIds));",
  ),
  render(target) {
    const board = createWorkBoard(target, { selectionMode: 'multiple' });
    const log = createLog(target);
    board.addEventListener('war-selection-change', (event) => {
      const { selectedIds } = (event as CustomEvent<{ selectedIds: string[] }>)
        .detail;
      log(`Selected ${selectedIds.length}: ${selectedIds.join(', ')}`);
    });
  },
} satisfies Example;
