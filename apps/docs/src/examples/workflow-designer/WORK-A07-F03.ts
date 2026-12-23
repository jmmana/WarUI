import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A07-F03',
  title: 'Connections of a deleted step',
  description:
    'The policy decides what happens to the connections of a deleted step: cascade, bridge, block or detach.',
  expectedBehavior:
    'With bridge the neighbours are joined, with block nothing is removed, and with detach a dashed step marks each empty end.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'Policy',
      type: 'select',
      default: 'bridge',
      options: [
        { value: 'cascade', label: 'cascade' },
        { value: 'bridge', label: 'bridge' },
        { value: 'block', label: 'block' },
        { value: 'detach', label: 'detach' },
      ],
    },
    {
      name: 'strategy',
      label: 'Bridge strategy',
      type: 'select',
      default: 'all-pairs',
      options: [
        { value: 'all-pairs', label: 'all-pairs' },
        { value: 'first-only', label: 'first-only' },
        { value: 'prompt', label: 'prompt' },
      ],
    },
  ],
  sources: editingSources(
    "{ danglingEdgePolicy: 'bridge', bridgeStrategy: 'all-pairs' }",
  ),
  async render(target, values) {
    // A, B and D have two ways out; D also has three ways in.
    const chain = createChain(
      ['Start', 'A', 'B', 'C', 'D', 'E', 'End'],
      [
        [1, 4],
        [2, 4],
        [4, 6],
      ],
    );
    const value = {
      connections: chain.connections,
      steps: chain.steps.map((step) =>
        ['n1', 'n2', 'n4'].includes(step.id)
          ? { ...step, type: 'split' }
          : step,
      ),
    };
    await renderEditing(target, {
      value,
      options: {
        danglingEdgePolicy: String(values['policy']) as 'bridge',
        bridgeStrategy: String(values['strategy']) as 'prompt',
      },
      events: ['before-node-delete', 'edges-bridged', 'elements-deleted'],
      actions: {
        'Delete step B': (designer) => designer.deleteElements(['n2']),
        'Delete step D': (designer) => designer.deleteElements(['n4']),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
