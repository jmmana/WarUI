import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* report-banner-rows */ } })`;

export default {
  featureId: 'GRID-A20-F39',
  title: 'Report title and note rows in exports',
  description:
    'Adds title, date, filter text and remark rows above and below the data of an Excel export.',
  expectedBehavior:
    'Top rows appear once before the headers, bottom rows once after the data; applied filters are inserted as text; formulas still point at the data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'exportBanner',
      description:
        '{ top, bottom, includeFilters, describeFilters, mergeAcross }.',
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
    const state = {
      title: 'Sales report',
      note: 'Figures are provisional.',
      filters: true,
      merge: true,
    };
    const result = demo.output('Banner result', 'Not exported yet', 'Banner');
    const code = demo.code('First rows');
    demo.input('Title', { type: 'text' }, (v) => {
      state.title = v;
    });
    demo.input('Note', { type: 'text' }, (v) => {
      state.note = v;
    });
    demo.toggle('Include filters', true, (on) => {
      state.filters = on;
    });
    demo.toggle('Merge across', true, (on) => {
      state.merge = on;
    });
    demo.button('Export with banner', () => {
      const file = exportXlsx(grid, {
        exportBanner: {
          top: [state.title],
          bottom: [state.note],
          includeFilters: state.filters,
          describeFilters: () => ['Active = true'],
          mergeAcross: state.merge,
        },
        xlsx: { freezeHeader: true },
      });
      const xml = file.text('xl/worksheets/sheet1.xml');
      const rows = [...xml.matchAll(/<row r="(\d+)"[^>]*>(.*?)<\/row>/gu)]
        .slice(0, 4)
        .map(
          (m) =>
            `${m[1]}: ${/<t[^>]*>([^<]*)<\/t>/u.exec(m[2] ?? '')?.[1] ?? ''}`,
        );
      result.value = `Merged banner rows: ${(xml.match(/<mergeCell /gu) ?? []).length}`;
      code.textContent = rows.join('\n');
    });
  },
} satisfies Example;
