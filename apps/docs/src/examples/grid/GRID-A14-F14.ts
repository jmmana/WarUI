import type { Example } from '../../lib/examples.js';
import { parseDateRangeEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "type Range = { start: string; end: string };\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, leave: { start: '2025-01-06', end: '2025-01-10' } })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'leave',\n      header: 'Leave (max 30 days)',\n      width: 260,\n      editor: inputEditor({}, (t) => parseDateRangeEdit(t, { maxDays: 30 }), (v) => `${(v as Range).start} – ${(v as Range).end}`),\n      format: (v) => `${(v as Range).start} – ${(v as Range).end}`,\n    },\n  ],\n});\ne.demo.button('Edit first range', () => e.start('1', 'leave'));";

export default {
  featureId: 'GRID-A14-F14',
  title: 'Date Range Editor',
  description:
    'Edits a start date and an end date in a single cell using a two-month range picker. It can store one object or write to two separate fields. Bookings, campaigns and contracts usually use date ranges.',
  expectedBehavior:
    "The first click sets the start date, hovering previews the range, and the second click sets the end date and commits. Typed input such as '2025-01-01 – 2025-01-31' is parsed. Ranges that are too short or too long are rejected.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'dateRange'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.startField',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.endField',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    type Range = { start: string; end: string };
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({
        ...r,
        leave: { start: '2025-01-06', end: '2025-01-10' },
      })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'leave',
          header: 'Leave (max 30 days)',
          width: 260,
          editor: inputEditor(
            {},
            (t) => parseDateRangeEdit(t, { maxDays: 30 }),
            (v) => `${(v as Range).start} – ${(v as Range).end}`,
          ),
          format: (v) => `${(v as Range).start} – ${(v as Range).end}`,
        },
      ],
    });
    e.demo.button('Edit first range', () => e.start('1', 'leave'));
  },
} satisfies Example;
