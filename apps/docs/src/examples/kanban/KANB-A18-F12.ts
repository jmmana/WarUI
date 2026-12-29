import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F12',
  title: 'Follow the lanes',
  description: 'beforeLaneChange, laneChanged and its two aliases.',
  expectedBehavior:
    'Expanding waits for the loader; the log shows laneChanged, then laneExpanded.',
  status: 'experimental',
  controls: [check('lazy', 'Load on expand', true)],
  api: [
    {
      kind: 'Event',
      name: 'beforeLaneChange',
      type: 'cancelable, waitUntil',
      default: '-',
      description: 'A lazy loader waits here.',
    },
    {
      kind: 'Event',
      name: 'laneChanged / laneExpanded / laneCollapsed',
      type: '{ laneId }',
      default: '-',
      description: 'Buttons and API alike.',
    },
  ],
  sources: apiSources(
    "api.on('beforeLaneChange', (e) => e.waitUntil(loadLane(e.detail.laneId)));",
  ),
  render(target, values) {
    const demo = createApiDemo(target, { swimlaneField: 'priority' });
    demo.watch('laneChanged laneExpanded laneCollapsed');
    void demo.api.then((api) =>
      api.on('beforeLaneChange', (event) => {
        if (values.lazy !== false && event.detail['changeKind'] === 'expand')
          event.waitUntil(new Promise((done) => setTimeout(done, 800, true)));
      }),
    );
  },
} satisfies Example;
