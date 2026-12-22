import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F10',
  title: 'Show loading, empty, error and read-only states',
  description:
    'States for while data arrives, when there is none and when it fails.',
  expectedBehavior:
    'Pick a state. Error offers Retry and emits war-retry. Read-only shows the board without changes.',
  status: 'experimental',
  controls: [
    {
      name: 'state',
      label: 'State',
      type: 'select',
      default: 'loading',
      options: [
        { value: 'loading', label: 'Loading' },
        { value: 'error', label: 'Error' },
        { value: 'empty', label: 'Empty' },
        { value: 'readonly', label: 'Read-only' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'loading',
      type: 'boolean',
      description: 'Shows placeholders.',
    },
    {
      kind: 'Property',
      name: 'errorText',
      type: 'string',
      description: 'Shows the message with a Retry button.',
    },
    {
      kind: 'Property',
      name: 'emptyText',
      type: 'string',
      description: 'Text of a board with no columns.',
    },
    {
      kind: 'Property',
      name: 'readOnly',
      type: 'boolean',
      description: 'No moves or edits.',
    },
    {
      kind: 'Event',
      name: 'war-retry',
      type: 'CustomEvent',
      description: 'Retry was pressed.',
    },
  ],
  sources: workSources(
    'board.loading = true;\n// later: board.loading = false; or board.errorText = "Could not load";',
  ),
  render(target, values) {
    const state = String(values.state);
    const board = createWorkBoard(target, {
      editable: true,
      loading: state === 'loading',
      errorText:
        state === 'error' ? 'The board could not be loaded.' : undefined,
      readOnly: state === 'readonly',
      emptyText: 'Nothing here yet',
    });
    if (state === 'empty') Object.assign(board, { columns: [], cards: [] });
    board.addEventListener('war-retry', () => (board.errorText = undefined));
  },
} satisfies Example;
