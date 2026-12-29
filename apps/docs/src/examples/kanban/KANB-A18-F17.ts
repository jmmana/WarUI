import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F17',
  title: 'Open and close lanes from code',
  description: 'One lane or all of them.',
  expectedBehavior:
    'Collapse all closes every lane but the vetoed one and lists each result.',
  status: 'experimental',
  controls: [check('veto', 'Keep High open', false)],
  api: [
    {
      kind: 'Method',
      name: 'expandLane / collapseLane / toggleLane',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'Honour beforeLaneChange.',
    },
    {
      kind: 'Method',
      name: 'expandAllLanes / collapseAllLanes',
      type: 'Promise<KanbanBatchResult>',
      default: '-',
      description: 'One batch.',
    },
  ],
  sources: apiSources('await api.collapseAllLanes();'),
  render(target, values) {
    const demo = createApiDemo(target, { swimlaneField: 'priority' });
    void demo.api.then((api) =>
      api.on('beforeLaneChange', (event) => {
        if (values.veto && event.detail['laneId'] === 'High')
          event.preventDefault('kept open');
      }),
    );
    demo.addButton('Expand all', (api) => api.expandAllLanes());
    demo.addButton('Collapse all', (api) => api.collapseAllLanes());
    demo.addButton('Toggle High', (api) => api.toggleLane('High'));
  },
} satisfies Example;
