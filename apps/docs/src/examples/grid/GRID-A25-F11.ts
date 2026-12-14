import { mountGridDemo } from './_demo/index.js';
import {
  gridIconNames,
  gridDefaultIcons,
  gridSanitizeSvg,
  gridRegisterIconSet,
  gridResolveIcon,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridIconNames, gridDefaultIcons, gridSanitizeSvg, gridRegisterIconSet, gridResolveIcon } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ngridRegisterIconSet({ name: 'outline', icons: { filter: '<path onclick=\"steal()\" d=\"M1 1\"/><script>alert(1)</script>' } });\nconst custom = gridResolveIcon('filter', 'outline');\nconst unknown = gridResolveIcon('sparkle');\n    const pairs: [string, string][] = [\n      ['Named icons', gridIconNames.join(', ')],\n      ['Custom filter (sanitized)', custom.markup],\n      ['Unknown icon', unknown.warning ?? ''],\n      ['Render attributes', Object.entries(custom.attrs).map(([k, v]) => k + '=' + v).join(' ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Icon set replacement\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F11',
  title: 'Icon set replacement',
  description:
    'Icon sets replace icons by name, unknown names fall back with a warning and untrusted SVG is sanitized.',
  expectedBehavior: 'A custom set is sanitized and unknown names fall back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridIconNames',
      description: 'gridIconNames',
    },
    {
      kind: 'Function',
      name: 'gridDefaultIcons',
      description: 'gridDefaultIcons',
    },
    {
      kind: 'Function',
      name: 'gridSanitizeSvg',
      description:
        'Sanitizes untrusted SVG strings by dropping scripts, event handlers and external references.',
    },
    {
      kind: 'Function',
      name: 'gridRegisterIconSet',
      description: 'gridRegisterIconSet',
    },
    {
      kind: 'Function',
      name: 'gridResolveIcon',
      description:
        'Resolves an icon; unknown names fall back to the default and report a dev warning.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    gridRegisterIconSet({
      name: 'outline',
      icons: {
        filter: '<path onclick="steal()" d="M1 1"/><script>alert(1)</script>',
      },
    });
    const custom = gridResolveIcon('filter', 'outline');
    const unknown = gridResolveIcon('sparkle');
    const pairs: [string, string][] = [
      ['Named icons', gridIconNames.join(', ')],
      ['Custom filter (sanitized)', custom.markup],
      ['Unknown icon', unknown.warning ?? ''],
      [
        'Render attributes',
        Object.entries(custom.attrs)
          .map(([k, v]) => k + '=' + v)
          .join(' '),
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
      label: 'Icon set replacement',
    });
    void demo;
  },
} satisfies Example;
