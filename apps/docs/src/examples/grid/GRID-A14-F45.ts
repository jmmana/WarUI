import type { Example } from '../../lib/examples.js';
import { mountEditDemo, inputEditor } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    { field: 'age', header: 'Age (slider 20 to 60)', editor: inputEditor({ type: 'range', min: '20', max: '60', step: '1' }, (t) => ({ ok: true, value: Number(t) })) },\n  ],\n});\ne.demo.button('Edit first age', () => e.start('1', 'age'));";

export default {
  featureId: 'GRID-A14-F45',
  title: 'Slider cell editor',
  description:
    'Numeric cells can be edited with a slider bounded by min, max and step, either inline in the cell or in a small popup with an optional numeric input. The display can show a bar plus the value. This merges the range slider and slider editor ideas from the comparison and also covers the slider idea in a later part.',
  expectedBehavior:
    'Dragging the slider changes the value in steps; arrow keys move one step; values outside the range cannot be set.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'slider'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'min',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'max',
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
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'age',
          header: 'Age (slider 20 to 60)',
          editor: inputEditor(
            { type: 'range', min: '20', max: '60', step: '1' },
            (t) => ({ ok: true, value: Number(t) }),
          ),
        },
      ],
    });
    e.demo.button('Edit first age', () => e.start('1', 'age'));
  },
} satisfies Example;
