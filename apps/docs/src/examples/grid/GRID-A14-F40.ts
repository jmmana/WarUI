import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let select = true;\nconst e = mountEditDemo(target);\ne.on((event) => {\n  const input = e.editing()?.box.querySelector('input');\n  if (event !== 'open' || !input || input.type !== 'text') return;\n  if (select) input.select();\n  else input.setSelectionRange(input.value.length, input.value.length);\n});\ne.demo.toggle('Select text on edit start', true, (on) => (select = on));\ne.demo.button('Edit first name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F40',
  title: 'Select cell text when editing starts',
  description:
    'When editing starts by Enter, F2 or double-click, the editor can select its whole value so typing replaces it at once. Starting by typing a character still replaces the value with that character. The behaviour can be set per column.',
  expectedBehavior:
    'Pressing F2 selects the whole value when on, places the caret at the end when off.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'selectTextOnEditStart',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].selectTextOnEditStart',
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
    let select = true;
    const e = mountEditDemo(target);
    e.on((event) => {
      const input = e.editing()?.box.querySelector('input');
      if (event !== 'open' || !input || input.type !== 'text') return;
      if (select) input.select();
      else input.setSelectionRange(input.value.length, input.value.length);
    });
    e.demo.toggle('Select text on edit start', true, (on) => (select = on));
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
