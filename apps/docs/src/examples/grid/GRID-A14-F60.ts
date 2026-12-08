import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let mode = 'both';\nconst approved = new Set<string>();\nconst e = mountEditDemo(target, {\n  store: { isEditable: (row, field) => field !== 'email' && !approved.has(row.id) },\n  cellClass: (row, field, store) => {\n    const on = store.editable(row.id, field);\n    if (on && (mode === 'editable' || mode === 'both')) return 'is-editable';\n    return !on && (mode === 'readonly' || mode === 'both') ? 'is-readonly' : '';\n  },\n});\ne.demo.select('Highlight', [['both', 'Both'], ['editable', 'Editable'], ['readonly', 'Read only'], ['none', 'None']], (v) => {\n  mode = v;\n  e.redraw();\n});\ne.demo.button('Approve focused row', () => {\n  approved.add(e.active().id);\n  e.redraw();\n});";

export default {
  featureId: 'GRID-A14-F60',
  title: 'Highlight editable versus read-only cells',
  description:
    "Style variants tint editable cells, read-only cells, or both, so users can see where they can type before entering edit mode. The tint follows the per-cell read-only rules and updates when a row's state changes.",
  expectedBehavior:
    'Editable cells get a soft background and read-only cells another; approving a row switches its cells to read-only tint.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'editableHighlight',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: '--war-cell-editable-bg',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: '--war-cell-readonly-bg',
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
    let mode = 'both';
    const approved = new Set<string>();
    const e = mountEditDemo(target, {
      store: {
        isEditable: (row, field) => field !== 'email' && !approved.has(row.id),
      },
      cellClass: (row, field, store) => {
        const on = store.editable(row.id, field);
        if (on && (mode === 'editable' || mode === 'both'))
          return 'is-editable';
        return !on && (mode === 'readonly' || mode === 'both')
          ? 'is-readonly'
          : '';
      },
    });
    e.demo.select(
      'Highlight',
      [
        ['both', 'Both'],
        ['editable', 'Editable'],
        ['readonly', 'Read only'],
        ['none', 'None'],
      ],
      (v) => {
        mode = v;
        e.redraw();
      },
    );
    e.demo.button('Approve focused row', () => {
      approved.add(e.active().id);
      e.redraw();
    });
  },
} satisfies Example;
