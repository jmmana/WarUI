import { createSetFilterModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { demo } = mountFilterDemo(target);\nconst values = createSetFilterModel();\nconst status = demo.output('Value list', 'Not loaded');\nconst window = demo.code('Visible window');\nlet start = 0;\nconst draw = () => {\n  window.textContent = values.getWindow(start, 50).join('\\n');\n  status.textContent = `${values.getVisible().length} values, showing from ${start + 1}`;\n};\ndemo.button('Load values', () => {\n  status.textContent = 'Loading';\n  void values.load(() => Promise.resolve(Array.from({ length: 20000 }, (_, i) => `SKU-${String(i).padStart(5, '0')}`))).then(draw);\n});\ndemo.button('Next 50', () => {\n  start += 50;\n  draw();\n});";

export default {
  featureId: 'GRID-A10-F11',
  title: 'High-cardinality and async set filter values',
  description:
    'Set filters can virtualize long value lists and load distinct values asynchronously, for example from a server, with loading and error states. This keeps the menu fast with 100k distinct values or with remote data.',
  expectedBehavior:
    '20,000 values load asynchronously and only 50 are in the DOM at a time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'load',
      description: 'Fetches distinct values asynchronously.',
    },
    {
      kind: 'Method',
      name: 'getWindow',
      description: 'Renders only part of a long list.',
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
    const { demo } = mountFilterDemo(target);
    const values = createSetFilterModel();
    const status = demo.output('Value list', 'Not loaded');
    const window = demo.code('Visible window');
    let start = 0;
    const draw = () => {
      window.textContent = values.getWindow(start, 50).join('\n');
      status.textContent = `${values.getVisible().length} values, showing from ${start + 1}`;
    };
    demo.button('Load values', () => {
      status.textContent = 'Loading';
      void values
        .load(() =>
          Promise.resolve(
            Array.from(
              { length: 20000 },
              (_, i) => `SKU-${String(i).padStart(5, '0')}`,
            ),
          ),
        )
        .then(draw);
    });
    demo.button('Next 50', () => {
      start += 50;
      draw();
    });
  },
} satisfies Example;
