import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'pdf', output: 'blob', pdf: { /* tagged-accessible-pdf */ } });`;

export default {
  featureId: 'GRID-A20-F55',
  title: 'Tagged accessible PDF export',
  description:
    'Tagged PDF with table structure, title, language and a table summary; page furniture is marked as artifacts.',
  expectedBehavior:
    'The PDF is tagged with a document title, language and table summary; headers, footers and watermarks are artifacts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdf.tagged',
      description: 'Tagged PDF (default true).',
    },
    {
      kind: 'Field',
      name: 'pdf.tableSummary',
      description: 'Summary read by assistive technology.',
    },
    { kind: 'Field', name: 'pdf.lang', description: 'Document language.' },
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
      tagged: true,
      summary: 'People with company and balance',
      lang: 'en',
    };
    demo.toggle('Tagged PDF', true, (on) => {
      state.tagged = on;
    });
    demo.input('Table summary', { type: 'text' }, (v) => {
      state.summary = v;
    });
    demo.select(
      'Language',
      [
        ['en', 'English'],
        ['es', 'Spanish'],
      ],
      (v) => {
        state.lang = v;
      },
      'en',
    );
    const pdf = () => ({
      pageSize: 'A4',
      title: 'People report',
      footer: 'Confidential',
      watermark: { text: 'DRAFT' },
      tagged: state.tagged,
      tableSummary: state.summary,
      lang: state.lang,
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
        result.value = `Pages: ${pages}; tagged: ${text.includes('/S /Table') ? 'yes' : 'no'}; summary: ${text.includes('/Summary (') ? 'yes' : 'no'}; artifacts: ${text.includes('/Artifact BMC') ? 'yes' : 'no'}`;
      } catch (error) {
        result.value = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    });
  },
} satisfies Example;
