import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F10',
  title: 'Refuse a target while dragging',
  description: 'dragOver sets detail.allowDrop.',
  expectedBehavior:
    'Done shows no insertion place and releasing there gives the result vetoed.',
  status: 'experimental',
  controls: [check('rule', 'Keep Done closed', true)],
  api: [
    {
      kind: 'Event',
      name: 'dragOver',
      type: 'detail.allowDrop, detail.reason',
      default: '-',
      description: 'Adds to the canDrop option.',
    },
  ],
  sources: apiSources(
    "api.on('dragOver', (e) => { e.detail.allowDrop = false; });",
  ),
  render(target, values) {
    const demo = createApiDemo(target, { reorderable: true });
    demo.watch('dragEnd');
    void demo.api.then((api) =>
      api.on('dragOver', (event) => {
        const { columnId } = event.detail['target'] as { columnId: string };
        if (values.rule === false || columnId !== 'done') return;
        event.detail['allowDrop'] = false;
        event.detail['reason'] = 'Done takes reviewed cards only';
      }),
    );
  },
} satisfies Example;
