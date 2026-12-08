import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst name = e.demo.input('Name for the copy', {}, () => {});\nlet draft: ReturnType<typeof e.store.clone> | undefined;\ne.demo.button('Clone focused row', () => {\n  draft = e.store.clone(e.active().id, ['email']);\n  name.value = String(draft.name);\n});\ne.demo.button('Save clone', () => {\n  if (!draft) return;\n  e.log.add(`rowCloned ${e.store.add({ ...draft, name: name.value, email: '' }, 0).id}`);\n  draft = undefined;\n});";

export default {
  featureId: 'GRID-A14-F54',
  title: 'Clone a row into a prefilled form',
  description:
    "A clone command opens the form editor prefilled with an existing row's values; the user adjusts them and saves the result as a new row. Fields that must not be copied (ids, timestamps) are cleared by configuration.",
  expectedBehavior:
    'The form opens with copied values; saving adds a new row; the original stays unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'cloneRow(id, { exclude })',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'cloneExcludeFields',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'rowCloned',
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
    const e = mountEditDemo(target);
    const name = e.demo.input('Name for the copy', {}, () => {});
    let draft: ReturnType<typeof e.store.clone> | undefined;
    e.demo.button('Clone focused row', () => {
      draft = e.store.clone(e.active().id, ['email']);
      name.value = String(draft.name);
    });
    e.demo.button('Save clone', () => {
      if (!draft) return;
      e.log.add(
        `rowCloned ${e.store.add({ ...draft, name: name.value, email: '' }, 0).id}`,
      );
      draft = undefined;
    });
  },
} satisfies Example;
