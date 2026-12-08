import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let mode = 'repaint';\nconst e = mountEditDemo(target, {\n  commit: (id, field, value) => {\n    e.store.update(id, { [field]: value });\n    if (mode === 'full') e.store.reload(e.store.rows().map((r) => ({ ...r, email: r.email.toLowerCase() })));\n    if (mode === 'reshape') e.store.reload([...e.store.rows()].sort((a, b) => a.name.localeCompare(b.name)));\n    e.log.add(`afterSaveRefresh ${mode}`);\n    return undefined;\n  },\n});\ne.demo.select('Refresh mode', [['repaint', 'Repaint'], ['reshape', 'Reshape'], ['full', 'Full']], (v) => (mode = v));\ne.demo.button('Edit first name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F41',
  title: 'Post-save refresh strategy',
  description:
    'After a save, the grid can reload all data, reapply sort, filter and grouping locally, or only repaint the changed rows. The choice trades accuracy with server-side changes against speed and scroll stability.',
  expectedBehavior:
    'Full reloads and shows server values; reshape re-sorts the edited row locally; repaint keeps the row in place.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'refreshMode',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'afterSaveRefresh',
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
    let mode = 'repaint';
    const e = mountEditDemo(target, {
      commit: (id, field, value) => {
        e.store.update(id, { [field]: value });
        if (mode === 'full')
          e.store.reload(
            e.store.rows().map((r) => ({ ...r, email: r.email.toLowerCase() })),
          );
        if (mode === 'reshape')
          e.store.reload(
            [...e.store.rows()].sort((a, b) => a.name.localeCompare(b.name)),
          );
        e.log.add(`afterSaveRefresh ${mode}`);
        return undefined;
      },
    });
    e.demo.select(
      'Refresh mode',
      [
        ['repaint', 'Repaint'],
        ['reshape', 'Reshape'],
        ['full', 'Full'],
      ],
      (v) => (mode = v),
    );
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
