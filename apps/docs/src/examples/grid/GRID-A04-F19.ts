import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  remoteSource,
  blockSize: 10,
  errorRowRenderer: ({ startIndex, endIndex, message }) =>
    \`Rows \${startIndex + 1}-\${endIndex} failed: \${message}\`,
});
for (const band of api.getErrorBands()) show(band.text, band.retryLabel);
api.retryBlock(2);
api.retryFailedBlocks();`;

interface Row {
  id: number;
}
interface Display {
  id: string;
  name: string;
  state: string;
}

const BLOCK = 10;
const BLOCKS = 10;

export default {
  featureId: 'GRID-A04-F19',
  title: 'Block error state and manual retry',
  description:
    'A failed block renders as an error band with a message and a Retry action while the rest of the grid keeps working.',
  expectedBehavior:
    'Block 3 shows a single error band with the server message and a Retry button. Other blocks work normally. After healing the server, Retry loads the rows in place.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'errorRowRenderer',
      description: 'Returns the text of the error band of a failed block.',
    },
    {
      kind: 'Method',
      name: 'retryFailedBlocks',
      description: 'Re-requests every block in the error state.',
    },
    {
      kind: 'Method',
      name: 'retryBlock',
      description: 'Re-requests one failed block.',
    },
    {
      kind: 'Method',
      name: 'getErrorBands',
      description: 'Describes each failed block as a band.',
    },
    {
      kind: 'Option',
      name: 'onBlockFailed',
      description: 'Called once when a block fails for good.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const demo = mountGridDemo<Display>(target, {
      label: 'Orders',
      data: [],
      columns: [
        { id: 'id', header: 'Id', field: 'id' },
        { id: 'name', header: 'Order', field: 'name', width: 420 },
        { id: 'state', header: 'State', field: 'state' },
      ],
      gridOptions: { getRowId: (row: Display) => row.id },
      selection: 'none',
      editable: [],
    });
    let broken = true;
    let custom = false;
    let remote = createGrid<Row>({ rows: [], columns: [] });
    const status = demo.output('Block status', 'No failed blocks', 'Server');
    const bandBox = demo.box('Error bands');
    const bandEls = new Map<number, HTMLElement>();

    const render = () => {
      if (remote.isDisposed()) return;
      const bands = remote.getErrorBands();
      const byIndex = new Map(bands.map((b) => [b.index, b]));
      const rows: Display[] = [];
      for (let b = 0; b < BLOCKS; b++) {
        const band = byIndex.get(b);
        if (band) {
          rows.push({ id: `error-${b}`, name: band.text, state: 'Error' });
          continue;
        }
        for (let i = b * BLOCK; i < (b + 1) * BLOCK; i++) {
          const data = remote.getRemoteRow(i);
          rows.push(
            data
              ? {
                  id: String(i),
                  name: `Customer ${data.id + 1}`,
                  state: 'Loaded',
                }
              : { id: String(i), name: 'Loading…', state: 'Loading' },
          );
        }
      }
      demo.grid.setRows(rows);
      for (const [index, el] of [...bandEls]) {
        if (!byIndex.has(index)) {
          el.remove();
          bandEls.delete(index);
        }
      }
      for (const band of bands) {
        let el = bandEls.get(band.index);
        if (!el) {
          el = doc.createElement('div');
          el.setAttribute('role', 'alert');
          const text = doc.createElement('span');
          text.dataset.text = '';
          const retry = doc.createElement('button');
          retry.type = 'button';
          retry.className = 'wgd-btn';
          retry.textContent = 'Retry';
          retry.setAttribute('aria-label', band.retryLabel);
          retry.addEventListener('click', () => remote.retryBlock(band.index));
          el.append(text, ' ', retry);
          bandBox.append(el);
          bandEls.set(band.index, el);
        }
        const text = el.querySelector('[data-text]');
        if (text) text.textContent = band.text;
      }
      const n = bands.length;
      status.value =
        n === 0 ? 'No failed blocks' : `${n} failed block${n === 1 ? '' : 's'}`;
    };

    const mount = () => {
      if (!remote.isDisposed()) remote.dispose();
      for (const el of bandEls.values()) el.remove();
      bandEls.clear();
      remote = createGrid<Row>({
        rows: [],
        columns: [{ id: 'id', field: 'id' }],
        batching: 'sync',
        rowModel: 'remote',
        blockSize: BLOCK,
        remoteSource: {
          fetchWindow: async (request) => {
            await new Promise((resolve) => setTimeout(resolve, 20));
            if (broken && request.startIndex === 3 * BLOCK)
              throw new Error('Timeout: <b>block 3</b>');
            return {
              rows: Array.from(
                { length: request.endIndex - request.startIndex },
                (_, i) => ({ id: request.startIndex + i }),
              ),
              totalCount: BLOCK * BLOCKS,
            };
          },
        },
        ...(custom && {
          errorRowRenderer: ({
            startIndex,
            endIndex,
            message,
          }: {
            startIndex: number;
            endIndex: number;
            message: string;
          }) =>
            `Custom: rows ${startIndex + 1}-${endIndex} failed (${message})`,
        }),
      });
      remote.on('remoteWindowLoaded', render);
      remote.on('remoteWindowFailed', render);
      remote.requestWindow(0, BLOCK * BLOCKS);
      render();
    };

    demo.button('Heal server', () => {
      broken = false;
    });
    demo.toggle('Custom error renderer', false, (on) => {
      custom = on;
      mount();
    });
    demo.button('Retry all failed', () => {
      remote.retryFailedBlocks();
      render();
    });
    mount();
  },
} satisfies Example;
