import type { Example } from '../../lib/examples.js';
import { saveEditChange } from '@warlockcode/warui-core';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let fail = false;\nconst states = new Map<string, string>();\nconst e = mountEditDemo(target, {\n  cellClass: (row) => (states.get(row.id) === 'pending' ? 'is-readonly' : states.get(row.id) === 'error' ? 'is-negative' : ''),\n  commit: (id, field, value) => {\n    const result = e.store.update(id, { [field]: value });\n    const change = result.changes[0];\n    if (!change) return result.error;\n    void saveEditChange(\n      change,\n      async () => {\n        await new Promise((resolve) => setTimeout(resolve, 600));\n        if (fail) throw new Error('Server refused');\n      },\n      {\n        rollback: (c) => e.store.update(c.id, { [c.field]: c.oldValue }),\n        onState: (state, detail) => {\n          states.set(id, state);\n          e.log.add(`row ${id} ${state} ${String(detail ?? '')}`);\n          e.redraw();\n        },\n      },\n    );\n    return undefined;\n  },\n});\ne.demo.toggle('Server fails', false, (on) => (fail = on));\ne.demo.button('Edit first name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F28',
  title: 'Async Save and Server Reconciliation',
  description:
    'Handles saves that go to a server for any edit mode. It covers optimistic updates, per-row pending states, rollback when the save fails, conflict detection and swapping temporary IDs for server IDs. This links client-side editing to a backend reliably.',
  expectedBehavior:
    "Pending rows show a spinner and cannot be edited, or can be edited with queued changes, depending on the configuration. Failed rows roll back or keep the user's values with an error message. Conflicts offer 'Keep mine' or 'Reload'. Temporary IDs are swapped for server IDs without losing focus.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'saveHandler(changes, signal)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'optimisticUpdates',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "rowSaveState: 'pending'|'saved'|'error'|'conflict'",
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
    let fail = false;
    const states = new Map<string, string>();
    const e = mountEditDemo(target, {
      cellClass: (row) =>
        states.get(row.id) === 'pending'
          ? 'is-readonly'
          : states.get(row.id) === 'error'
            ? 'is-negative'
            : '',
      commit: (id, field, value) => {
        const result = e.store.update(id, { [field]: value });
        const change = result.changes[0];
        if (!change) return result.error;
        void saveEditChange(
          change,
          async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            if (fail) throw new Error('Server refused');
          },
          {
            rollback: (c) => e.store.update(c.id, { [c.field]: c.oldValue }),
            onState: (state, detail) => {
              states.set(id, state);
              e.log.add(`row ${id} ${state} ${String(detail ?? '')}`);
              e.redraw();
            },
          },
        );
        return undefined;
      },
    });
    e.demo.toggle('Server fails', false, (on) => (fail = on));
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
