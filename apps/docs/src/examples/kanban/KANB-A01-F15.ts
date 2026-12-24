import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F15',
  title: 'Layout density presets',
  description:
    'Compact, comfortable or spacious spacing, with a custom property for each value.',
  expectedBehavior:
    'The button cycles the density; the line shows the old and new values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'density',
      type: "'compact' | 'comfortable' | 'spacious'",
      description: 'Preset for gaps, padding and header height.',
    },
    {
      kind: 'Event',
      name: 'war-density-change',
      type: '{ previous, density }',
      description: 'The density changed.',
    },
  ],
  sources: workSources(
    "board.density = 'compact';\nboard.style.setProperty('--war-kanban-column-gap', '1rem');",
  ),
  render(target) {
    const board = createWorkBoard(target, { density: 'compact' });
    const log = createLog(target);
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Change density';
    const order = ['compact', 'comfortable', 'spacious'] as const;
    button.addEventListener('click', () => {
      const at = order.indexOf(board.density ?? 'comfortable');
      board.density = order[(at + 1) % order.length];
    });
    target.prepend(button);
    board.addEventListener('war-density-change', (event) => {
      const { previous, density } = (
        event as CustomEvent<{ previous: string; density: string }>
      ).detail;
      log(`${previous} to ${density}`);
    });
  },
} satisfies Example;
