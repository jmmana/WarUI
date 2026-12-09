import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'html', output: 'tab' }); // server-export`;

export default {
  featureId: 'GRID-A20-F52',
  title: 'Server-side export with document merging',
  description:
    'Sends the visible view to a server endpoint that builds the file, optionally merging it into an existing document.',
  expectedBehavior:
    'The state describes the visible view, merge options are passed unchanged, the returned file is delivered and errors leave the grid usable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'exportOnServer',
      description: 'Posts the view state and delivers the server file.',
    },
    {
      kind: 'Method',
      name: 'getExportState',
      description: 'The JSON-safe view description.',
    },
    {
      kind: 'Event',
      name: 'serverExportStart',
      description: 'Before the request.',
    },
    {
      kind: 'Event',
      name: 'serverExportEnd',
      description: 'After success or failure.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const state = { fail: false, merge: true };
    const result = demo.output(
      'Server result',
      'Not exported yet',
      'Server export',
    );
    const request = demo.code('Request body');
    const log = demo.log('Server events');
    grid.on('serverExportStart', (e) => log.add(`start ${e.format}`));
    grid.on('serverExportEnd', (e) =>
      log.add(e.ok ? `ok ${e.bytes} bytes` : `failed: ${e.error.message}`),
    );
    demo.toggle('Merge into contract', true, (on) => {
      state.merge = on;
    });
    demo.toggle('Server fails', false, (on) => {
      state.fail = on;
    });
    demo.button('Export on server', async () => {
      const fake = ((_url: string, init: RequestInit) => {
        const body = JSON.parse(String(init.body)) as {
          merge?: unknown;
          state: { columns: unknown[]; rowCount: number };
        };
        request.textContent = JSON.stringify(
          {
            format: 'pdf',
            merge: body.merge,
            columns: body.state.columns.length,
            rowCount: body.state.rowCount,
          },
          null,
          2,
        );
        return Promise.resolve(
          state.fail
            ? new Response('boom', { status: 503, statusText: 'Unavailable' })
            : new Response('%PDF-fake', {
                status: 200,
                headers: {
                  'content-disposition':
                    'attachment; filename="contract-with-grid.pdf"',
                },
              }),
        );
      }) as typeof fetch;
      try {
        const out = await grid.exportOnServer({
          url: '/api/export',
          format: 'pdf',
          fetch: fake,
          mode: 'query',
          ...(state.merge && {
            merge: { appendTo: 'contract-123', position: 'end' },
          }),
          deliver: () => undefined,
        });
        result.value = `Delivered ${out.fileName}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
