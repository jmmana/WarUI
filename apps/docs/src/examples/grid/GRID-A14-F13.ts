import type { Example } from '../../lib/examples.js';
import { parseTimeEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "let step = 1;\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, start: '09:00' })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'start', header: 'Start time', editor: inputEditor({ placeholder: 'e.g. 930p' }, (t) => parseTimeEdit(t, step)) },\n  ],\n});\ne.demo.select('Minute step', [['1', '1'], ['15', '15']], (v) => (step = Number(v)));\ne.demo.button('Edit first time', () => e.start('1', 'start'));";

export default {
  featureId: 'GRID-A14-F13',
  title: 'Time Editor',
  description:
    'Edits a time of day in 12-hour or 24-hour format, with minute steps and an optional seconds field. Scheduling and shift data need time values without a date.',
  expectedBehavior:
    "The editor has hour, minute and optional seconds segments. Arrow keys change the focused segment by its step. Inputs such as '930p' are parsed to 21:30. The value is stored as 'HH:mm(:ss)'.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'time'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "editorParams.hourCycle: 'h12'|'h23'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorParams.minuteStep',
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
    let step = 1;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, start: '09:00' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'start',
          header: 'Start time',
          editor: inputEditor({ placeholder: 'e.g. 930p' }, (t) =>
            parseTimeEdit(t, step),
          ),
        },
      ],
    });
    e.demo.select(
      'Minute step',
      [
        ['1', '1'],
        ['15', '15'],
      ],
      (v) => (step = Number(v)),
    );
    e.demo.button('Edit first time', () => e.start('1', 'start'));
  },
} satisfies Example;
