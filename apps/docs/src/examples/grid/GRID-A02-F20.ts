import { mountGridDemo } from './_demo/index.js';
import {
  gridEventCatalogue,
  gridAdapterEventName,
  gridAdapterPayloadField,
  gridEventMappingTable,
  gridCancelable,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridEventCatalogue, gridAdapterEventName, gridAdapterPayloadField, gridEventMappingTable, gridCancelable } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst table = gridEventMappingTable(['react', 'vue', 'angular', 'blazor', 'svelte']);\n    const pairs: [string, string][] = Object.entries(table).map(([event, m]) => [event + (gridCancelable(event) ? ' (cancelable)' : ''), Object.entries(m).map(([a, n]) => a + ': ' + n).join(' | ')]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Idiomatic Event and Naming Mapping\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F20',
  title: 'Idiomatic Event and Naming Mapping',
  description:
    'One event catalogue generates the idiomatic event name in every adapter and keeps payload fields consistent.',
  expectedBehavior:
    'The same core event gets a React, Vue, Angular, Blazor and Svelte name.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridEventCatalogue',
      description:
        'Single source of the event catalogue; adapter mappings are generated from it.',
    },
    {
      kind: 'Function',
      name: 'gridAdapterEventName',
      description: 'Idiomatic event name per adapter.',
    },
    {
      kind: 'Function',
      name: 'gridAdapterPayloadField',
      description:
        'Payload field names are the same everywhere; only C# casing differs.',
    },
    {
      kind: 'Function',
      name: 'gridEventMappingTable',
      description: 'gridEventMappingTable',
    },
    {
      kind: 'Function',
      name: 'gridCancelable',
      description:
        'Cancelable events: every adapter honours preventDefault via a shared helper.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const table = gridEventMappingTable([
      'react',
      'vue',
      'angular',
      'blazor',
      'svelte',
    ]);
    const pairs: [string, string][] = Object.entries(table).map(
      ([event, m]) => [
        event + (gridCancelable(event) ? ' (cancelable)' : ''),
        Object.entries(m)
          .map(([a, n]) => a + ': ' + n)
          .join(' | '),
      ],
    );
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
      label: 'Idiomatic Event and Naming Mapping',
    });
    void demo;
  },
} satisfies Example;
