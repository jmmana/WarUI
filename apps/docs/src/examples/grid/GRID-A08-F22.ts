import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nlet saved = JSON.stringify(c.layout.getState());\nc.demo.button('Save layout', () => (saved = JSON.stringify(c.layout.getState())));\nc.demo.button('Scramble layout', () => {\n  c.layout.pin('email', 'left');\n  c.layout.setVisible(['age', 'gender'], false);\n  c.layout.resize('name', 300);\n});\nc.demo.button('Restore layout', () => c.layout.applyState(JSON.parse(saved), { applyOrder: true }));";

export default {
  featureId: 'GRID-A08-F22',
  title: 'Save and Restore Column State',
  description:
    'Methods export and import a serializable column state covering order, width, flex, pinning, visibility and group open state. Users get their layout back across sessions, without telemetry or a server requirement.',
  expectedBehavior:
    'Save writes the JSON state, and Restore reproduces the identical layout. Partial state objects update only the properties they specify. Unknown column ids are ignored, and new columns not in the state fall back to their definitions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.getColumnState()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.applyColumnState(state, options)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.applyOrder',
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
    const c = mountColumnDemo(target);
    let saved = JSON.stringify(c.layout.getState());
    c.demo.button(
      'Save layout',
      () => (saved = JSON.stringify(c.layout.getState())),
    );
    c.demo.button('Scramble layout', () => {
      c.layout.pin('email', 'left');
      c.layout.setVisible(['age', 'gender'], false);
      c.layout.resize('name', 300);
    });
    c.demo.button('Restore layout', () =>
      c.layout.applyState(JSON.parse(saved), { applyOrder: true }),
    );
  },
} satisfies Example;
