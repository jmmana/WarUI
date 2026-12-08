import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { excerpt, inspectXlsx } from './_xlsx/index.js';

const source = `await grid.runExport({ format: 'pdf', output: 'blob', pdf: { /* page-setup */ } });`;

export default {
  featureId: 'GRID-A20-F29',
  title: 'Export page setup with headers and footers',
  description:
    'Page size, margins, repeating headers, header and footer fields and a cover page for PDF, plus native print settings for Excel.',
  expectedBehavior:
    'The PDF carries the header, footer, date and page fields on every page and a cover page; the XLSX carries native print settings.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdf.header',
      description: 'Page header text with {page}, {pages}, {date}.',
    },
    {
      kind: 'Field',
      name: 'pdf.coverPage',
      description: 'A first page with title and subtitle.',
    },
    {
      kind: 'Field',
      name: 'xlsx.pageSetup',
      description: 'Native Excel print settings.',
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
      header: 'Register {date}',
      footer: 'Page {page} of {pages}',
      cover: true,
      landscape: false,
    };
    const code = demo.code('XLSX print settings');
    demo.input('Header text', { type: 'text' }, (v) => {
      state.header = v;
    });
    demo.input('Footer text', { type: 'text' }, (v) => {
      state.footer = v;
    });
    demo.toggle('Cover page', true, (on) => {
      state.cover = on;
    });
    demo.toggle('Landscape', false, (on) => {
      state.landscape = on;
    });
    const pdf = () => ({
      pageSize: 'A4',
      orientation: state.landscape ? 'landscape' : 'portrait',
      header: state.header,
      footer: state.footer,
      date: '2026-12-07',
      pageNumbers: false,
      ...(state.cover && {
        coverPage: { title: 'Annual register', subtitle: 'Compliance report' },
      }),
    });
    demo.button('Export XLSX print settings', () => {
      const file = grid.exportData({
        format: 'xlsx',
        download: false,
        xlsx: {
          pageSetup: {
            size: 'A4',
            orientation: state.landscape ? 'landscape' : 'portrait',
            repeatHeaderRows: true,
            header: state.header,
            footer: state.footer,
          },
        },
      } as never) as unknown as { bytes: Uint8Array };
      const sheet = inspectXlsx(file.bytes).text('xl/worksheets/sheet1.xml');
      code.textContent = excerpt(sheet, 'pageMargins', 500);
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
        result.value = `Pages: ${pages}; header: ${text.includes('(Register 2026-12-07)') ? 'filled' : 'missing'}; cover: ${text.includes('(Annual register)') ? 'yes' : 'no'}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
