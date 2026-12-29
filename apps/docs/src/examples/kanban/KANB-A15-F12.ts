import {
  createLog,
  createWorkBoard,
  workCards,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import { createRestAdapter } from '@warlockcode/warui/components/kanban/rest-adapter';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

/** A server inside the page: it answers the requests without a network. */
function createMockFetch(
  log: (line: string) => void,
  isEnvelope: boolean,
  status: number,
): typeof fetch {
  return async (input, init) => {
    const url = String(input);
    log(`${init?.method} ${url}`);
    if (status >= 400) return new Response('', { status });
    const id = /columns\/(\w+)\/cards/.exec(url)?.[1];
    const data = id
      ? workCards.filter((card) => card.columnId === id)
      : url.endsWith('/columns')
        ? columns
        : {};
    return new Response(JSON.stringify(isEnvelope ? { data } : data));
  };
}

export default {
  featureId: 'KANB-A15-F12',
  title: 'REST data adapter',
  description:
    'createRestAdapter turns a set of endpoints into a data adapter.',
  expectedBehavior:
    'Each request shows with its method and URL. An envelope without a transform shows a mapping error; with it the board loads.',
  status: 'experimental',
  controls: [
    {
      name: 'envelope',
      label: 'Answer {data}',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'transform',
      label: 'transformResponse',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'status',
      label: 'Status code',
      type: 'number',
      default: 200,
      min: 200,
      max: 599,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createRestAdapter()',
      type: '(options: KanbanRestAdapterOptions) => KanbanDataAdapter',
      description:
        "Import from '@warlockcode/warui/components/kanban/rest-adapter'. Options: endpoints, baseUrl, requestInit, getHeaders, fetchImpl, transformRequest, transformResponse.",
    },
  ],
  sources: workSources(
    "board.dataAdapter = createRestAdapter({\n  endpoints: { columns: '/columns', items: '/columns/:columnId/cards', move: '/cards/:id/move' },\n});",
  ),
  render(target, values) {
    const lines: string[] = [];
    let log: (line: string) => void = () => {};
    const adapter = createRestAdapter({
      endpoints: {
        columns: '/columns',
        items: '/columns/:columnId/cards',
        move: '/cards/:id/move',
      },
      fetchImpl: createMockFetch(
        (line) => log(line),
        Boolean(values.envelope),
        Number(values.status),
      ),
      ...(values.transform && values.envelope
        ? {
            transformResponse: (body: unknown) =>
              (body as { data: unknown }).data,
          }
        : {}),
    });
    createWorkBoard(target, {
      columns: [],
      cards: [],
      reorderable: true,
      dataAdapter: adapter,
    });
    const write = createLog(target);
    log = (line) => {
      lines.push(line);
      write(lines.slice(-6).join(' | '));
    };
  },
} satisfies Example;
