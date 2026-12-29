import {
  createWorkBoard,
  workCards,
  workColumns,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F08',
  title: 'Board loading',
  description:
    'While loading is true the board shows skeleton columns and cards, or your own loadingTemplate, and announces that it is busy.',
  expectedBehavior:
    'Placeholders appear after 150 ms, so a fast answer does not flash. The cards come back when the latency ends.',
  status: 'experimental',
  controls: [
    { name: 'loading', label: 'Loading', type: 'checkbox', default: true },
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 3000,
      min: 0,
      max: 10000,
    },
    {
      name: 'custom',
      label: 'Custom template',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'still',
      label: 'Reduced motion',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'skeletonColumnCount / skeletonCardCount',
      type: 'number',
      description: 'How many placeholder columns and cards to draw.',
    },
    {
      kind: 'Property',
      name: 'loadingTemplate',
      type: '() => unknown',
      description: 'Replaces the skeleton.',
    },
  ],
  sources: workSources(
    'board.skeletonColumnCount = 3;\nboard.skeletonCardCount = 2;\nboard.loading = true;',
  ),
  render(target, values) {
    const board = createWorkBoard(target, {
      columns: workColumns,
      cards: workCards,
      loading: Boolean(values.loading),
      skeletonColumnCount: 3,
      skeletonCardCount: 2,
      ...(values.custom
        ? { loadingTemplate: () => 'Fetching the board…' }
        : {}),
    });
    if (values.still) {
      const style = document.createElement('style');
      style.textContent = '.war-kanban-skeleton i { animation: none }';
      void board.updateComplete.then(() => board.shadowRoot?.append(style));
    }
    if (values.loading)
      setTimeout(() => (board.loading = false), Number(values.latency));
  },
} satisfies Example;
