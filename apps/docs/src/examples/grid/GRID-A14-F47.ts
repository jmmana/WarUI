import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let policy = 'close';\nconst e = mountEditDemo(target);\ne.demo.select('When the row changes', [['close', 'Close'], ['warn', 'Warn'], ['ignore', 'Ignore']], (v) => (policy = v));\ne.demo.button('Edit first name', () => e.start('1', 'name'));\ne.demo.button('Change row externally', () => {\n  const open = e.editing();\n  if (open && policy === 'close') e.close(false);\n  e.store.update('1', { name: `Server value ${e.log.size + 1}` });\n  if (open && policy === 'warn') open.box.querySelector('[role=\"alert\"]')!.textContent = 'This row changed (stale)';\n  e.log.add(`editorStale ${policy}`);\n});";

export default {
  featureId: 'GRID-A14-F47',
  title: 'Close editor when the row changes externally',
  description:
    'When a cell is being edited and the same row is updated from outside (live feed, another user, server push), the grid can close the editor, keep it open but warn, or keep it open and ignore the update until commit. This avoids saving changes based on stale data.',
  expectedBehavior:
    'With close the editor closes and the new value shows; with warn a stale badge appears in the editor; with ignore the editor stays and commit overwrites.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'onExternalRowChangeWhileEditing',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorStale',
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
    let policy = 'close';
    const e = mountEditDemo(target);
    e.demo.select(
      'When the row changes',
      [
        ['close', 'Close'],
        ['warn', 'Warn'],
        ['ignore', 'Ignore'],
      ],
      (v) => (policy = v),
    );
    e.demo.button('Edit first name', () => e.start('1', 'name'));
    e.demo.button('Change row externally', () => {
      const open = e.editing();
      if (open && policy === 'close') e.close(false);
      e.store.update('1', { name: `Server value ${e.log.size + 1}` });
      if (open && policy === 'warn')
        open.box.querySelector('[role="alert"]')!.textContent =
          'This row changed (stale)';
      e.log.add(`editorStale ${policy}`);
    });
  },
} satisfies Example;
