import { mountGridDemo } from './_demo/index.js';
import {
  gridGroupA11yMessages,
  gridGroupRowAria,
  gridGroupAnnouncement,
  gridGroupKeyboardMap,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGroupA11yMessages, gridGroupRowAria, gridGroupAnnouncement, gridGroupKeyboardMap } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst aria = gridGroupRowAria({ key: 'Ana', level: 1, expanded: true, setSize: 3, posInSet: 2 });\n    const pairs: [string, string][] = [\n      ['aria-level', aria['aria-level'] ?? ''],\n      ['aria-expanded', aria['aria-expanded'] ?? ''],\n      ['aria-setsize / posinset', (aria['aria-setsize'] ?? '') + ' / ' + (aria['aria-posinset'] ?? '')],\n      ['Announcement', gridGroupAnnouncement('Ana', false)],\n      ['Keyboard: toggle', gridGroupKeyboardMap['click-toggle'] ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Accessible grouped grid (treegrid semantics)\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F28',
  title: 'Accessible grouped grid (treegrid semantics)',
  description:
    'Group rows expose treegrid ARIA attributes and localizable announcements with keyboard equivalents.',
  expectedBehavior: 'Attributes and announcements are listed for a group row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGroupA11yMessages',
      description: 'gridGroupA11yMessages',
    },
    {
      kind: 'Function',
      name: 'gridGroupRowAria',
      description: 'ARIA attributes for a group row in a treegrid.',
    },
    {
      kind: 'Function',
      name: 'gridGroupAnnouncement',
      description: 'Localizable announcement text built from resource keys.',
    },
    {
      kind: 'Function',
      name: 'gridGroupKeyboardMap',
      description: 'Documented keyboard equivalents for pointer actions.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const aria = gridGroupRowAria({
      key: 'Ana',
      level: 1,
      expanded: true,
      setSize: 3,
      posInSet: 2,
    });
    const pairs: [string, string][] = [
      ['aria-level', aria['aria-level'] ?? ''],
      ['aria-expanded', aria['aria-expanded'] ?? ''],
      [
        'aria-setsize / posinset',
        (aria['aria-setsize'] ?? '') + ' / ' + (aria['aria-posinset'] ?? ''),
      ],
      ['Announcement', gridGroupAnnouncement('Ana', false)],
      ['Keyboard: toggle', gridGroupKeyboardMap['click-toggle'] ?? ''],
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
      label: 'Accessible grouped grid (treegrid semantics)',
    });
    void demo;
  },
} satisfies Example;
