import { mountGridDemo } from './_demo/index.js';
import { GridBlazorCulture, gridCultureToBcp47 } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridBlazorCulture, gridCultureToBcp47 } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const seen: string[] = [];\n    const culture = new GridBlazorCulture({\n      culture: 'de-DE',\n      uiCulture: 'en-US',\n      packStrings: { ok: 'OK' },\n      localizer: (k) => (k === 'ok' ? 'Okay' : undefined),\n      onCultureChanged: (c) => seen.push(c),\n    });\n    const before = culture.formatNumber(1234.5);\n    culture.setCulture('es_MX');\n    const pairs: [string, string][] = [\n      ['Formatted 1234.5 (de-DE)', before],\n      ['Mapped tag', gridCultureToBcp47('es_MX')],\n      ['Localizer string', culture.text('ok')],\n      ['Mounts after switch', String(culture.mounts)],\n      ['Change events', seen.join(', ')],\n    ];\nconst grid = document.createElement('war-grid');\ngrid.label = \"Blazor culture support\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F23',
  title: 'Blazor culture support',
  description: 'Culture drives formatting and UICulture drives strings.',
  expectedBehavior:
    'German formatting with English strings; the switch does not remount.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Class',
      name: 'GridBlazorCulture',
      description: 'Culture and UICulture model with runtime switching.',
    },
    {
      kind: 'Function',
      name: 'gridCultureToBcp47',
      description: 'Maps a .NET culture name to a BCP 47 tag.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const seen: string[] = [];
    const culture = new GridBlazorCulture({
      culture: 'de-DE',
      uiCulture: 'en-US',
      packStrings: { ok: 'OK' },
      localizer: (k) => (k === 'ok' ? 'Okay' : undefined),
      onCultureChanged: (c) => seen.push(c),
    });
    const before = culture.formatNumber(1234.5);
    culture.setCulture('es_MX');
    const pairs: [string, string][] = [
      ['Formatted 1234.5 (de-DE)', before],
      ['Mapped tag', gridCultureToBcp47('es_MX')],
      ['Localizer string', culture.text('ok')],
      ['Mounts after switch', String(culture.mounts)],
      ['Change events', seen.join(', ')],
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
      label: 'Blazor culture support',
    });
    void demo;
  },
} satisfies Example;
