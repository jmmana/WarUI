import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'pdf', output: 'blob', pdf: { /* pdf-horizontal-overflow */ } });`;

export default {
  featureId: 'GRID-A20-F50',
  title: 'PDF horizontal overflow for wide grids',
  description:
    'Splits wide grids across pages instead of shrinking them, repeating key columns.',
  expectedBehavior:
    'No column is cut; key columns repeat at the start of every horizontal page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdf.horizontalOverflow',
      description: 'shrink or paginate.',
    },
    {
      kind: 'Field',
      name: 'pdf.repeatColumns',
      description: 'Column ids repeated on each horizontal page.',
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
    const result = demo.output('PDF result', 'Not exported yet', 'PDF');
    const state = {
      overflow: 'paginate' as 'shrink' | 'paginate',
      repeat: ['id', 'name'],
    };
    demo.select(
      'Overflow',
      [
        ['paginate', 'Paginate columns'],
        ['shrink', 'Shrink to fit'],
      ],
      (v) => {
        state.overflow = v as 'shrink' | 'paginate';
      },
      'paginate',
    );
    demo.select(
      'Repeat columns',
      [
        ['id,name', 'Id and Name'],
        ['id', 'Id only'],
      ],
      (v) => {
        state.repeat = v.split(',');
      },
      'id,name',
    );
    const pdf = () => ({
      pageSize: 'A4',
      orientation: 'portrait',
      horizontalOverflow: state.overflow,
      repeatColumns: state.repeat,
    });
    demo.button('Export PDF', async () => {
      try {
        const out = await grid.runExport({
          format: 'pdf',
          output: 'blob',
          pdf: pdf(),
        } as never);
        const text = new TextDecoder('latin1').decode(
          await out.blob!.arrayBuffer(),
        );
        const pages = (text.match(/\/Type \/Page /gu) ?? []).length;
        const marks = (text.match(/\) Tj ET\nQ EMC/gu) ?? []).length;
        const warned = out.warnings.map((w) => w.code).join(', ');
        void marks;
        void warned;
        result.value = `Pages: ${pages}; overflow: ${state.overflow}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
