import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F19',
  title: 'Save and restore the board',
  description: 'getState and setState.',
  expectedBehavior:
    'Restore brings back the saved view; a bad snapshot is refused and nothing changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getState({ include })',
      type: 'KanbanState',
      default: '-',
      description: 'data, view, selection, scroll.',
    },
    {
      kind: 'Method',
      name: 'setState(state, { emitDetail })',
      type: 'Promise<void>',
      default: '-',
      description: 'Rejects with INVALID_STATE.',
    },
    {
      kind: 'Event',
      name: 'stateRestored',
      type: '{ stateVersion }',
      default: '-',
      description: 'Once.',
    },
  ],
  sources: apiSources(
    "localStorage.setItem('board', JSON.stringify(api.getState()));",
  ),
  render(target) {
    const demo = createApiDemo(target, {
      reorderable: true,
      collapsible: true,
    });
    let saved = '';
    demo.watch('stateRestored');
    demo.addButton('Save', (api) => (saved = JSON.stringify(api.getState())));
    demo.addButton('Restore', (api) => api.setState(JSON.parse(saved || '{}')));
  },
} satisfies Example;
