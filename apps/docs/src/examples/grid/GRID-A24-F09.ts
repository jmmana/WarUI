import { mountGridDemo } from './_demo/index.js';
import {
  formatInZone,
  isValidTimeZone,
  toStorageValue,
  zoneOffsetMinutes,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '2026-12-09T15:30:00Z',
  '2026-07-01T12:00:00Z',
  '2026-03-29T00:30:00Z',
  '2026-11-01T06:30:00Z',
];

const snippet =
  "import { defineWarGrid, formatInZone, isValidTimeZone, toStorageValue, zoneOffsetMinutes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { zone: \"UTC\" };\nconst inputs: string[] = ['2026-12-09T15:30:00Z','2026-07-01T12:00:00Z','2026-03-29T00:30:00Z','2026-11-01T06:30:00Z'];\nconst compute = (v: string): string => formatInZone(v, s.zone as string);\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Timezone-aware display and storage\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Stored (UTC)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Displayed\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F09',
  title: 'Timezone-aware display and storage',
  description:
    'Values are stored as UTC and shown in a chosen IANA time zone, daylight saving included.',
  expectedBehavior:
    'Changing the zone moves every displayed time while the stored UTC value stays the same.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatInZone',
      description: 'Display a stored UTC value in an IANA zone.',
    },
    {
      kind: 'Function',
      name: 'toStorageValue',
      description: 'Normalize to UTC ISO 8601.',
    },
    {
      kind: 'Function',
      name: 'zoneOffsetMinutes',
      description: 'Offset of a zone at an instant.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { zone: 'UTC' };
    const compute = (v: string): string => formatInZone(v, s.zone as string);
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
        { id: 'input', field: 'input', header: 'Stored (UTC)', width: 260 },
        { id: 'result', field: 'result', header: 'Displayed', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Timezone-aware display and storage',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Time zone',
      [
        ['UTC', 'UTC'],
        ['America/Bogota', 'America/Bogota'],
        ['America/New_York', 'America/New_York'],
        ['Europe/Madrid', 'Europe/Madrid'],
        ['Asia/Kolkata', 'Asia/Kolkata'],
        ['Australia/Sydney', 'Australia/Sydney'],
      ],
      (value) => {
        s.zone = value;
        update();
      },
      'UTC',
    );
  },
} satisfies Example;
