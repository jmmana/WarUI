import { mountGridDemo } from './_demo/index.js';
import { createPdf } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPdf } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst table = (text: string) => ({\n  columns: [{ id: 'name', label: 'Name', align: 'start' as const }],\n  header: { rows: [['Name']], merges: [], mode: 'merge' as const },\n  rows: [{ kind: 'leaf' as const, level: 0, text: [text] }],\n  locale: 'en-US',\n  title: 'Fonts',\n});\nconst warnings: string[] = [];\nconst latin = createPdf(table('Ada Lovelace'));\nconst cjk = createPdf(table('山田 太郎'), {}, { warn: (code) => warnings.push(code) });\nlet subset = 'accepted';\ntry {\n  createPdf(table('Ada'), { subsetFonts: false });\n} catch (error) {\n  subset = error instanceof RangeError ? 'rejected' : 'failed';\n}\nconst pairs: [string, string][] = [\n  ['Latin text, built-in font', latin.pageCount + ' page, ' + latin.bytes.length + ' bytes'],\n  ['CJK text without a font', warnings.join(', ') || 'no warning'],\n  ['subsetFonts: false', subset],\n  ['With fonts: [{ family, src }]', 'embedded as a subset, fallbacks per character'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom and non-Latin fonts in PDF export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F27',
  title: 'Custom and non-Latin fonts in PDF export',
  description:
    'PDF export registers TrueType fonts per family, embeds subsets, tries fallbacks per character and shapes right-to-left text.',
  expectedBehavior:
    'Without a font that covers a script the export warns about missing glyphs; with a registered font the glyphs are embedded as a subset.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'pdfExport.fonts',
      description: 'Registered faces with family, src, style and weight.',
    },
    {
      kind: 'Field',
      name: 'pdfExport.fontFallbacks',
      description: 'Family order tried per character.',
    },
    {
      kind: 'Field',
      name: 'pdfExport.subsetFonts',
      description: 'Fonts are always subset; false is rejected.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const table = (text: string) => ({
      columns: [{ id: 'name', label: 'Name', align: 'start' as const }],
      header: { rows: [['Name']], merges: [], mode: 'merge' as const },
      rows: [{ kind: 'leaf' as const, level: 0, text: [text] }],
      locale: 'en-US',
      title: 'Fonts',
    });
    const warnings: string[] = [];
    const latin = createPdf(table('Ada Lovelace'));
    const cjk = createPdf(
      table('山田 太郎'),
      {},
      { warn: (code) => warnings.push(code) },
    );
    let subset = 'accepted';
    try {
      createPdf(table('Ada'), { subsetFonts: false });
    } catch (error) {
      subset = error instanceof RangeError ? 'rejected' : 'failed';
    }
    const pairs: [string, string][] = [
      [
        'Latin text, built-in font',
        latin.pageCount + ' page, ' + latin.bytes.length + ' bytes',
      ],
      ['CJK text without a font', warnings.join(', ') || 'no warning'],
      ['subsetFonts: false', subset],
      [
        'With fonts: [{ family, src }]',
        'embedded as a subset, fallbacks per character',
      ],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Custom and non-Latin fonts in PDF export',
    });
    void demo;
  },
} satisfies Example;
