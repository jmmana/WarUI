import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nlet scope = 'focused';\ne.demo.select('Scope', [['focused', 'Focused row'], ['all', 'All rows'], ['female', 'Female rows']], (v) => (scope = v));\nconst company = e.demo.input('New company', { value: 'Acme' }, () => {});\ne.demo.button('Apply mass update', () => {\n  const ids = scope === 'focused' ? [e.active().id] : e.store.rows().filter((r) => scope === 'all' || r.gender === 'female').map((r) => r.id);\n  const result = e.store.massUpdate(ids, { company: company.value }, (r) => !r.active);\n  e.log.add(`massUpdateApplied ${result.applied.length}, skipped ${result.skipped.join() || 'none'}`);\n});\ne.demo.button('Undo mass update', () => e.store.undo());";

export default {
  featureId: 'GRID-A14-F53',
  title: 'Mass update from a form',
  description:
    'A form editor applies the entered field values to every row, to the filtered rows, or only to the selected rows in one action. Only fields the user changes are applied; a per-row skip condition can protect rows, and the result is one undoable transaction with a summary. This merges the mass update form and the multi-row edit panel ideas from the comparison.',
  expectedBehavior:
    'Changing a field in the form and applying updates the chosen rows; skipped rows are listed; undo reverts all of them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "openMassUpdate({ scope: 'all' | 'filtered' | 'selected', fields })",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'massUpdateSkip(row, changes)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'massUpdateApplied',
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
    let scope = 'focused';
    e.demo.select(
      'Scope',
      [
        ['focused', 'Focused row'],
        ['all', 'All rows'],
        ['female', 'Female rows'],
      ],
      (v) => (scope = v),
    );
    const company = e.demo.input('New company', { value: 'Acme' }, () => {});
    e.demo.button('Apply mass update', () => {
      const ids =
        scope === 'focused'
          ? [e.active().id]
          : e.store
              .rows()
              .filter((r) => scope === 'all' || r.gender === 'female')
              .map((r) => r.id);
      const result = e.store.massUpdate(
        ids,
        { company: company.value },
        (r) => !r.active,
      );
      e.log.add(
        `massUpdateApplied ${result.applied.length}, skipped ${result.skipped.join() || 'none'}`,
      );
    });
    e.demo.button('Undo mass update', () => e.store.undo());
  },
} satisfies Example;
