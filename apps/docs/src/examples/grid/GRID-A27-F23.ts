import { mountGridDemo } from './_demo/index.js';
import { createAiVoice } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAiVoice } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const v = createAiVoice();\n    const noGesture = v.start(false);\n    v.start(true);\n    v.stop('sort by pryce');\n    v.edit('sort by price');\n    const pairs: [string, string][] = [\n      ['Start without gesture', String(noGesture)],\n      ['Edited transcript', v.state.transcript],\n      ['Sent', v.send()],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Voice input and spoken replies for AI\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F23',
  title: 'Voice input and spoken replies for AI',
  description:
    'A voice state machine records only on a user action, keeps the transcript editable and can stop read-aloud.',
  expectedBehavior:
    'Recording is refused without a gesture and the edited transcript is what gets sent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAiVoice',
      description:
        'Voice state machine: recording needs a user action unless hands-free; transcript stays editable before send.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const v = createAiVoice();
    const noGesture = v.start(false);
    v.start(true);
    v.stop('sort by pryce');
    v.edit('sort by price');
    const pairs: [string, string][] = [
      ['Start without gesture', String(noGesture)],
      ['Edited transcript', v.state.transcript],
      ['Sent', v.send()],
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
      label: 'Voice input and spoken replies for AI',
    });
    void demo;
  },
} satisfies Example;
