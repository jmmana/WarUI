import type { Example } from '../../lib/examples.js';
import { parseDurationEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "let working = false;\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, effort: 12 })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'effort', header: 'Effort (hours)', editor: inputEditor({ placeholder: '1d 4h' }, (t) => parseDurationEdit(t, { storeUnit: 'h', mode: working ? 'working' : 'calendar' }), (v) => `${String(v)}h`), format: (v) => `${String(v)} h` },\n  ],\n});\ne.demo.toggle('Working days (8 h)', false, (on) => (working = on));\ne.demo.button('Edit first effort', () => e.start('1', 'effort'));";

export default {
  featureId: 'GRID-A14-F50',
  title: 'Duration editor with units',
  description:
    'An editor for durations accepts typed text such as "1h 30m" or "2.5 d", or a slider, with unit selection (minutes, hours, days, weeks) and a mode for working time versus calendar time. Optional Apply and Cancel buttons confirm the edit, and an invalid draft can\'t be committed.',
  expectedBehavior:
    'Typing "1d 4h" stores the right value in the store unit; invalid text shows an error and blocks Apply.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'duration'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'units',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'storeUnit',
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
    let working = false;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, effort: 12 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'effort',
          header: 'Effort (hours)',
          editor: inputEditor(
            { placeholder: '1d 4h' },
            (t) =>
              parseDurationEdit(t, {
                storeUnit: 'h',
                mode: working ? 'working' : 'calendar',
              }),
            (v) => `${String(v)}h`,
          ),
          format: (v) => `${String(v)} h`,
        },
      ],
    });
    e.demo.toggle('Working days (8 h)', false, (on) => (working = on));
    e.demo.button('Edit first effort', () => e.start('1', 'effort'));
  },
} satisfies Example;
