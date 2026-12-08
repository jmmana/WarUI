import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* hyperlinks */ } })`;

export default {
  featureId: 'GRID-A20-F33',
  title: 'Clickable hyperlinks in exports',
  description:
    'Link cells become real Excel hyperlinks with separate display text; unsafe protocols are removed.',
  expectedBehavior:
    'Exported cells show the display text and link to the right URL; javascript: links are dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'columns[].exportLink',
      description: '{ href(row), text(row) } for exported cells.',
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
    let on = true;
    const result = demo.output('Link result', 'Not exported yet', 'Hyperlinks');
    const warnings = demo.log('Link warnings');
    grid.on('export:xlsx-warning', (event) => {
      if (event.code === 'link-blocked')
        warnings.add('A link with an unsafe protocol was removed');
    });
    demo.toggle('Export Id as link', true, (value) => {
      on = value;
    });
    demo.button('Export links', () => {
      const columns = grid
        .getColumns()
        .map((c) =>
          c.id === 'id'
            ? {
                ...c,
                ...(on && {
                  exportLink: {
                    href: (row: { id: number }) =>
                      row.id % 50 === 0
                        ? 'javascript:alert(1)'
                        : `https://tickets.example/t/${row.id}`,
                    text: (row: { id: number }) => `Ticket ${row.id}`,
                  },
                }),
              }
            : c,
        );
      const linked = createGrid({
        rows: grid.getVisibleRows(),
        columns: columns as never,
      });
      linked.on('export:xlsx-warning', (e) => {
        if (e.code === 'link-blocked')
          warnings.add('A link with an unsafe protocol was removed');
      });
      const file = exportXlsx(linked as never, {});
      const rels = file.text('xl/worksheets/_rels/sheet1.xml.rels');
      const count = (rels.match(/TargetMode="External"/gu) ?? []).length;
      result.value = `${count} hyperlinks written; javascript: present: ${rels.includes('javascript') ? 'yes' : 'no'}`;
    });
  },
} satisfies Example;
