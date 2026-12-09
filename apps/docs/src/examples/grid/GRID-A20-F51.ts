import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx, excerpt } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* autofilter */ } })`;

export default {
  featureId: 'GRID-A20-F51',
  title: 'Autofilter in exported Excel sheets',
  description:
    'Adds Excel filter buttons on the last header row and can carry grid filters over.',
  expectedBehavior:
    'The autofilter covers exactly the header and data range, sits on the bottom header row, and skipped grid filters are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'xlsx.autoFilter',
      description: 'true or { applyGridFilters, filters }.',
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
    const state = { on: true, apply: false, groups: false, table: false };
    const result = demo.output(
      'Autofilter result',
      'Not exported yet',
      'Autofilter',
    );
    const code = demo.code('Autofilter XML');
    demo.toggle('Autofilter', true, (on) => {
      state.on = on;
    });
    demo.toggle('Apply grid filters', false, (on) => {
      state.apply = on;
    });
    demo.toggle('Multi-level header', false, (on) => {
      state.groups = on;
    });
    demo.toggle('Native table too', false, (on) => {
      state.table = on;
    });
    demo.button('Export with filters', () => {
      const skipped: string[] = [];
      const off = grid.on('export:xlsx-warning', (e) => {
        if (e.code === 'filter-skipped') skipped.push(e.columnId ?? '?');
      });
      const file = exportXlsx(grid, {
        ...(state.groups && {
          headerGroups: [
            {
              id: 'person',
              header: 'Person',
              children: ['name', 'age', 'gender'],
            },
          ],
        }),
        xlsx: {
          ...(state.on && {
            autoFilter: {
              applyGridFilters: state.apply,
              filters: [
                { columnId: 'gender', equals: ['female'] },
                { columnId: 'age', kind: 'custom' },
              ],
            },
          }),
          ...(state.table && { asTable: true }),
        },
      });
      off();
      const xml = file.text('xl/worksheets/sheet1.xml');
      const ref = /<autoFilter ref="([^"]+)"/u.exec(xml)?.[1];
      result.value = `${ref ? `Autofilter ${ref}` : state.table ? 'Table filters only' : 'No autofilter'}; skipped filters: ${skipped.join(', ') || 'none'}`;
      code.textContent = excerpt(xml, 'autoFilter', 400);
    });
  },
} satisfies Example;
