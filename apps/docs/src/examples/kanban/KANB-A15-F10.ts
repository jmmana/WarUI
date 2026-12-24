import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import type { KanbanErrorTemplate } from '@warlockcode/warui';
import { html } from 'lit';

const failure = { status: 503, query: { columnId: 'doing' } };

export default {
  featureId: 'KANB-A15-F10',
  title: 'Column errors with Retry',
  description: 'One failed column keeps its cards and the rest keep working.',
  expectedBehavior:
    'The middle column shows an error at its foot. The first Retry fails again and counts it; the second clears it.',
  status: 'experimental',
  controls: [
    {
      name: 'custom',
      label: 'errorTemplate',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'errorTemplate',
      type: '({ error, columnId, attempts, retry }) => TemplateResult',
      description: 'Draws a board or column error your way.',
    },
    {
      kind: 'Method',
      name: 'retryColumn(id) / retryLoad()',
      type: '(id?: string) => void',
      description: 'Retry from your code.',
    },
    {
      kind: 'Property',
      name: 'columnErrors',
      type: 'Record<string, KanbanColumnError>',
      description: 'Errors by column id; `query` comes back on Retry.',
    },
    {
      kind: 'Property',
      name: 'showErrorDetails',
      type: 'boolean',
      description: 'Adds a closed details section with the cause.',
    },
    {
      kind: 'Event',
      name: 'war-error',
      type: '{ columnId, phase, status, retryable, cause }',
      description: 'Each new column error, once.',
    },
    {
      kind: 'Event',
      name: 'war-retry',
      type: '{ columnId, query, attempt }',
      description: 'Repeat the request with the same query.',
    },
  ],
  sources: workSources(
    "board.columnErrors = { doing: { status: 503, query: { columnId: 'doing' } } };\nboard.addEventListener('war-retry', (event) => load(event.detail.query));",
  ),
  render(target, values) {
    const template: KanbanErrorTemplate = ({ attempts, retry }) =>
      html`<p>Service down (${attempts} retries)</p>
        <button type="button" @click=${retry}>Try again</button>`;
    const board = createWorkBoard(target, {
      columnErrors: { doing: failure },
      errorTemplate: values.custom ? template : undefined,
    });
    const log = createLog(target);
    board.addEventListener('war-retry', (event) => {
      const { attempt } = (event as CustomEvent<{ attempt: number }>).detail;
      log(`Retry ${attempt}`);
      if (attempt > 1) board.columnErrors = {};
    });
  },
} satisfies Example;
