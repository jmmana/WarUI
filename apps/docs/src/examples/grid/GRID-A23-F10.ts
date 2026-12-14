import { mountGridDemo } from './_demo/index.js';
import {
  describeSelectionChange,
  ariaSelectedValue,
  applySelectionAria,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['select', 'deselect', 'select-all', 'clear', 'range'];

const snippet =
  "import { defineWarGrid, describeSelectionChange, ariaSelectedValue, applySelectionAria } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['select','deselect','select-all','clear','range'];\nconst compute = (v: string): string => describeSelectionChange({ action: v as 'select', selected: v === 'clear' ? 0 : 3, total: 500, label: v === 'range' ? 'A1 to C3' : 'Ada Lovelace' });\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Selection state and selection announcements\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Action\", width: 260 },\n  { id: 'result', field: 'result', header: \"Announcement\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F10',
  title: 'Selection state and selection announcements',
  description:
    'Selecting rows updates aria-selected and speaks the change with the new count, not the whole selection.',
  expectedBehavior:
    'Each action gives a short message; select-all and clear have their own wording.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'describeSelectionChange',
      description: 'Message for a selection change.',
    },
    {
      kind: 'Function',
      name: 'applySelectionAria',
      description: 'aria-multiselectable and aria-selected.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const compute = (v: string): string =>
      describeSelectionChange({
        action: v as 'select',
        selected: v === 'clear' ? 0 : 3,
        total: 500,
        label: v === 'range' ? 'A1 to C3' : 'Ada Lovelace',
      });
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Action', width: 260 },
        { id: 'result', field: 'result', header: 'Announcement', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Selection state and selection announcements',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
