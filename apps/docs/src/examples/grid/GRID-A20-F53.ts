import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'html', output: 'tab' }); // export-preview-tab`;

export default {
  featureId: 'GRID-A20-F53',
  title: 'Export preview in a new browser tab',
  description:
    'Opens an export in a new tab instead of saving it, falling back to a download when it cannot be shown.',
  expectedBehavior:
    'Previewable formats open in a new tab; a blocked pop-up or an unpreviewable format downloads instead; the blob is released after load.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'output',
      description: 'Export output target that opens a preview tab.',
    },
    {
      kind: 'Field',
      name: 'warnings',
      description: 'popup-blocked and preview-unsupported.',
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
    const state = { format: 'html' };
    const result = demo.output('Preview result', 'Not exported yet', 'Preview');
    demo.select(
      'Format',
      [
        ['html', 'HTML'],
        ['pdf', 'PDF'],
        ['csv', 'CSV (downloads)'],
      ],
      (v) => {
        state.format = v;
      },
      'html',
    );
    demo.button('Open preview', async () => {
      const out = await grid.runExport({
        format: state.format,
        output: 'tab',
      } as never);
      const codes = out.warnings.map((w) => w.code);
      result.value = `${state.format}: ${codes.length ? codes.join(', ') : 'opened in a new tab'}`;
    });
  },
} satisfies Example;
