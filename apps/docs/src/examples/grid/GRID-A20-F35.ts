import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx } from './_xlsx/index.js';

const source = `grid.exportData({ format: 'xlsx', xlsx: { /* master-detail-export */ } });`;

export default {
  featureId: 'GRID-A20-F35',
  title: 'Master-detail export',
  description:
    'Exports master rows with their detail tables inline under each master or on separate linked sheets.',
  expectedBehavior:
    'Inline details sit under their master with an outline level; sheet mode links each master to its detail sheet; expanded-only is respected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'xlsx.details',
      description: '{ mode, detailExporter, expandedOnly, isExpanded }.',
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
    const state = { mode: 'inline', expandedOnly: false };
    const result = demo.output('Details result', 'Not exported yet', 'Details');
    const code = demo.code('Workbook sheets');
    demo.select(
      'Mode',
      [
        ['inline', 'Inline under masters'],
        ['sheets', 'Separate sheets'],
      ],
      (v) => {
        state.mode = v;
      },
      'inline',
    );
    demo.toggle('Expanded only', false, (on) => {
      state.expandedOnly = on;
    });
    demo.button('Export with details', () => {
      const file = exportXlsx(grid, {
        xlsx: {
          details: {
            mode: state.mode,
            expandedOnly: state.expandedOnly,
            isExpanded: (row: { id: number }) => row.id % 2 === 0,
            sheetPrefix: 'Orders of',
            detailExporter: (row: { id: number; name: string }) =>
              row.id > 6
                ? undefined
                : {
                    title: row.name,
                    headers: ['Order', 'Total'],
                    rows: [
                      [`${row.id}-A`, 10 * row.id],
                      [`${row.id}-B`, 5 * row.id],
                    ],
                  },
          },
        },
      });
      const sheet = file.text('xl/worksheets/sheet1.xml');
      const outlined = (sheet.match(/outlineLevel="1"/gu) ?? []).length;
      const names = [
        ...file.text('xl/workbook.xml').matchAll(/<sheet name="([^"]+)"/gu),
      ].map((m) => m[1]);
      result.value = `${state.mode}: ${outlined} outlined detail rows; sheets: ${names.length}`;
      code.textContent = names.join('\n');
    });
  },
} satisfies Example;
