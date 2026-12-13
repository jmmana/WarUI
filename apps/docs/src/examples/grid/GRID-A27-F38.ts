import { mountGridDemo } from './_demo/index.js';
import { buildAiAnswer, evidenceLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildAiAnswer, evidenceLink } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const e = { op: 'filter', args: { region: 'EU' } };\n    const ans = buildAiAnswer('EU revenue is 1.2M', [e]);\n    const amb = buildAiAnswer('', [], ['Revenue 2025', 'Revenue 2026']);\n    const pairs: [string, string][] = [\n      ['Answer', 'answer' in ans ? ans.answer : ''],\n      ['Evidence link', evidenceLink(e)],\n      ['Ambiguous', 'choices' in amb ? amb.choices.join(' / ') : ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI answers with evidence\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F38',
  title: 'AI answers with evidence',
  description:
    'Answers list the read commands used, link back to the data view and ask to choose when ambiguous.',
  expectedBehavior:
    'A clear question lists evidence and an ambiguous one returns at most five choices.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildAiAnswer',
      description:
        'Builds an answer with the read commands used, or at most five choices when ambiguous.',
    },
    {
      kind: 'Function',
      name: 'evidenceLink',
      description:
        'Builds an answer with the read commands used, or at most five choices when ambiguous. / export function buildAiAnswer(answer: string, evidence: readonly WarGridAiEvidence[], ambiguous: readonly string[] = []): WarGridAiAnswer {   if (ambiguous.length > 1) return { choices: ambiguous.slice(0, 5) };   return { answer, evidence }; }  / Turns an evidence command into a query string reproducing the data view.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = { op: 'filter', args: { region: 'EU' } };
    const ans = buildAiAnswer('EU revenue is 1.2M', [e]);
    const amb = buildAiAnswer('', [], ['Revenue 2025', 'Revenue 2026']);
    const pairs: [string, string][] = [
      ['Answer', 'answer' in ans ? ans.answer : ''],
      ['Evidence link', evidenceLink(e)],
      ['Ambiguous', 'choices' in amb ? amb.choices.join(' / ') : ''],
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
      label: 'AI answers with evidence',
    });
    void demo;
  },
} satisfies Example;
