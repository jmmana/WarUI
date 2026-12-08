import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst column = c.picker('Column');\nconst title = c.demo.input('New title', {}, () => {});\nc.demo.button('Rename header', () => c.layout.rename(column.value, title.value));\nc.gridEl.addEventListener('contextmenu', (event) => {\n  const id = c.header(event);\n  if (!id) return;\n  event.preventDefault();\n  column.value = id;\n  title.value = c.layout.get(id).header;\n  title.focus();\n});";

export default {
  featureId: 'GRID-A08-F28',
  title: 'User-editable header labels',
  description:
    'One rename workflow covers individual and group headers, including inline and menu entry points. Display labels persist with column state while stable IDs remain intact.',
  expectedBehavior:
    'A valid rename changes only the displayed title and emits one keyed event.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'editableHeader',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'renameHeader()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onHeaderTitleChange',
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
    const column = c.picker('Column');
    const title = c.demo.input('New title', {}, () => {});
    c.demo.button('Rename header', () =>
      c.layout.rename(column.value, title.value),
    );
    c.gridEl.addEventListener('contextmenu', (event) => {
      const id = c.header(event);
      if (!id) return;
      event.preventDefault();
      column.value = id;
      title.value = c.layout.get(id).header;
      title.focus();
    });
  },
} satisfies Example;
