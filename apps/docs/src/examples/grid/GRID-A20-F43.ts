import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'pdf', output: 'blob', pdf: { /* pdf-fit-to-paper */ } });`;

export default {
  featureId: 'GRID-A20-F43',
  title: 'Fit-to-paper scaling in PDF export',
  description:
    'Scales the PDF to the page width or by a fixed factor, with a minimum font size.',
  expectedBehavior:
    'Fit width puts every column on the page; a fixed scale applies when fit is none; below the minimum font size the export warns.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Field', name: 'pdf.fit', description: 'none, width or page.' },
    { kind: 'Field', name: 'pdf.scale', description: 'Fixed scale factor.' },
    {
      kind: 'Field',
      name: 'pdf.minFontSize',
      description: 'Smallest font size.',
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
      fit: 'width' as 'none' | 'width',
      scale: 1,
      minFontSize: 0,
      paginate: false,
    };
    demo.select(
      'Fit',
      [
        ['width', 'Fit width'],
        ['none', 'Fixed scale'],
      ],
      (v) => {
        state.fit = v as 'none' | 'width';
      },
      'width',
    );
    demo.select(
      'Scale',
      [
        ['1', '100%'],
        ['0.75', '75%'],
        ['0.5', '50%'],
      ],
      (v) => {
        state.scale = Number(v);
      },
      '1',
    );
    demo.select(
      'Minimum font size',
      [
        ['0', 'None'],
        ['12', '12 pt'],
      ],
      (v) => {
        state.minFontSize = Number(v);
      },
      '0',
    );
    demo.toggle('Paginate when too small', false, (on) => {
      state.paginate = on;
    });
    const pdf = () => ({
      pageSize: 'A4',
      orientation: 'portrait',
      fontSize: 14,
      fit: state.fit,
      scale: state.scale,
      ...(state.minFontSize && { minFontSize: state.minFontSize }),
      ...(state.paginate && { horizontalOverflow: 'paginate' }),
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
        result.value = `Pages: ${pages}; warnings: ${warned || 'none'}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
