import { mountGridDemo } from './_demo/index.js';
import { searchAiNotes, danglingAiNotes } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, searchAiNotes, danglingAiNotes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const notes = [\n      { target: 'amt', text: 'Amounts are in cents' },\n      { target: 'legacy', text: 'Old field' },\n    ];\n    const pairs: [string, string][] = [\n      ['Relevant to \"amt\"', searchAiNotes(notes, 'amt').map((n) => n.text).join('; ')],\n      ['Dangling', danglingAiNotes(notes, ['amt']).map((n) => n.target).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Developer dataset notes for AI context\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F36',
  title: 'Developer dataset notes for AI context',
  description:
    'Notes explain columns to the assistant; relevant ones join the context and dangling ones are flagged.',
  expectedBehavior:
    'Querying amounts includes the amount note and the missing column note is flagged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'searchAiNotes',
      description: 'Notes relevant to a query by target name or text.',
    },
    {
      kind: 'Function',
      name: 'danglingAiNotes',
      description:
        'Notes relevant to a query by target name or text. / export function searchAiNotes(notes: readonly WarGridAiNote[], query: string): WarGridAiNote[] {   const words = query.toLowerCase().split(/\\W+/).filter(Boolean);   return notes.filter((n) => words.some((w) => n.target.toLowerCase() === w || n.text.toLowerCase().includes(w))); }  / Notes whose target is not a known column.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const notes = [
      { target: 'amt', text: 'Amounts are in cents' },
      { target: 'legacy', text: 'Old field' },
    ];
    const pairs: [string, string][] = [
      [
        'Relevant to "amt"',
        searchAiNotes(notes, 'amt')
          .map((n) => n.text)
          .join('; '),
      ],
      [
        'Dangling',
        danglingAiNotes(notes, ['amt'])
          .map((n) => n.target)
          .join(', '),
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
      label: 'Developer dataset notes for AI context',
    });
    void demo;
  },
} satisfies Example;
