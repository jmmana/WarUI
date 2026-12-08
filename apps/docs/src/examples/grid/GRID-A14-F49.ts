import type { Example } from '../../lib/examples.js';
import { stepEditValue } from '@warlockcode/warui-core';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const range = { min: 20, max: 60, step: 1 };\nconst e = mountEditDemo(target, {\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'age',\n      header: 'Age (20 to 60)',\n      editor: ({ doc, value, label }) => {\n        let current = Number(value);\n        const wrap = doc.createElement('div');\n        const out = doc.createElement('output');\n        out.setAttribute('aria-label', label);\n        const buttons = ([[-1, 'Decrease'], [1, 'Increase']] as const).map(([delta, name]) => {\n          const button = doc.createElement('button');\n          button.type = 'button';\n          button.className = 'wgd-btn';\n          button.textContent = delta < 0 ? '−' : '+';\n          button.setAttribute('aria-label', name);\n          let timer: ReturnType<typeof setInterval> | undefined;\n          const step = () => {\n            current = stepEditValue(current, delta, range);\n            paint();\n          };\n          button.addEventListener('click', step);\n          button.addEventListener('pointerdown', () => (timer = setInterval(step, 150)));\n          for (const type of ['pointerup', 'pointerleave']) button.addEventListener(type, () => clearInterval(timer));\n          return button;\n        });\n        const paint = () => {\n          out.value = String(current);\n          buttons[0]!.disabled = current <= range.min;\n          buttons[1]!.disabled = current >= range.max;\n        };\n        wrap.append(buttons[0]!, out, buttons[1]!);\n        paint();\n        return { element: wrap, read: () => ({ ok: true, value: current }), focus: () => buttons[1]!.focus() };\n      },\n    },\n  ],\n});\ne.demo.button('Edit first age', () => e.start('1', 'age'));";

export default {
  featureId: 'GRID-A14-F49',
  title: 'Stepper counter editor',
  description:
    'Plus and minus buttons inside the cell increase or decrease a numeric value within a range and step, without opening a text editor. Holding a button repeats the step, and the value can still be typed.',
  expectedBehavior:
    'Clicking plus increments; holding repeats; at max the plus button disables.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'stepper'",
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
    const range = { min: 20, max: 60, step: 1 };
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'age',
          header: 'Age (20 to 60)',
          editor: ({ doc, value, label }) => {
            let current = Number(value);
            const wrap = doc.createElement('div');
            const out = doc.createElement('output');
            out.setAttribute('aria-label', label);
            const buttons = (
              [
                [-1, 'Decrease'],
                [1, 'Increase'],
              ] as const
            ).map(([delta, name]) => {
              const button = doc.createElement('button');
              button.type = 'button';
              button.className = 'wgd-btn';
              button.textContent = delta < 0 ? '−' : '+';
              button.setAttribute('aria-label', name);
              let timer: ReturnType<typeof setInterval> | undefined;
              const step = () => {
                current = stepEditValue(current, delta, range);
                paint();
              };
              button.addEventListener('click', step);
              button.addEventListener(
                'pointerdown',
                () => (timer = setInterval(step, 150)),
              );
              for (const type of ['pointerup', 'pointerleave'])
                button.addEventListener(type, () => clearInterval(timer));
              return button;
            });
            const paint = () => {
              out.value = String(current);
              buttons[0]!.disabled = current <= range.min;
              buttons[1]!.disabled = current >= range.max;
            };
            wrap.append(buttons[0]!, out, buttons[1]!);
            paint();
            return {
              element: wrap,
              read: () => ({ ok: true, value: current }),
              focus: () => buttons[1]!.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first age', () => e.start('1', 'age'));
  },
} satisfies Example;
