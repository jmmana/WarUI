import type { Example } from '../../lib/examples.js';
import { formatColorEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';

const source =
  "const palette = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];\nlet custom = true;\nconst e = mountEditDemo(target, {\n  rows: editRows().map((r, i) => ({ ...r, tone: palette[i % 4]! })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'tone',\n      header: 'Colour',\n      editor: (context) => {\n        const handle = inputEditor({}, (t) => formatColorEdit(t, 'hex', custom ? undefined : palette))(context);\n        const wrap = context.doc.createElement('div');\n        for (const colour of palette) {\n          const swatch = context.doc.createElement('button');\n          swatch.type = 'button';\n          swatch.setAttribute('aria-label', colour);\n          swatch.style.cssText = `inline-size:28px;block-size:28px;background:${colour}`;\n          swatch.addEventListener('click', () => {\n            (handle.element as HTMLInputElement).value = colour;\n            context.commit();\n          });\n          wrap.append(swatch);\n        }\n        wrap.prepend(handle.element);\n        return { ...handle, element: wrap };\n      },\n    },\n  ],\n});\ne.demo.toggle('Allow custom colours', true, (on) => (custom = on));\ne.demo.button('Edit first colour', () => e.start('1', 'tone'));";

export default {
  featureId: 'GRID-A14-F44',
  title: 'Colour picker cell editor',
  description:
    'A cell editor opens a colour picker popup with a swatch palette, a spectrum, hex or RGB input and an optional alpha channel. The cell renders a swatch with the value, and the stored format (hex, rgb, hsl) is configurable.',
  expectedBehavior:
    'The editor opens a picker; choosing a swatch updates the cell; typing a hex code works; disabling custom colours limits users to the palette.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'color'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'colorFormat',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'palette',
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
    const palette = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];
    let custom = true;
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({ ...r, tone: palette[i % 4]! })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'tone',
          header: 'Colour',
          editor: (context) => {
            const handle = inputEditor({}, (t) =>
              formatColorEdit(t, 'hex', custom ? undefined : palette),
            )(context);
            const wrap = context.doc.createElement('div');
            for (const colour of palette) {
              const swatch = context.doc.createElement('button');
              swatch.type = 'button';
              swatch.setAttribute('aria-label', colour);
              swatch.style.cssText = `inline-size:28px;block-size:28px;background:${colour}`;
              swatch.addEventListener('click', () => {
                (handle.element as HTMLInputElement).value = colour;
                context.commit();
              });
              wrap.append(swatch);
            }
            wrap.prepend(handle.element);
            return { ...handle, element: wrap };
          },
        },
      ],
    });
    e.demo.toggle('Allow custom colours', true, (on) => (custom = on));
    e.demo.button('Edit first colour', () => e.start('1', 'tone'));
  },
} satisfies Example;
