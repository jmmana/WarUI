import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  commit: (id, field, value) => {\n    const status = e.demo.output('Server', '', 'Confirmation');\n    if (String(value).length < 2) return 'Server: the value is too short';\n    status.textContent = 'waiting for confirmation';\n    setTimeout(() => {\n      e.store.update(id, { [field]: value });\n      status.textContent = 'confirmed';\n    }, 500);\n    return undefined;\n  },\n});\ne.demo.button('Edit first name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F29',
  title: 'Cell-Level Pessimistic Commit with Server Confirmation',
  description:
    'Lets the application decide, for each cell edit, whether the value is accepted, holding the edit in a pending state until a server or business rule confirms it. The editor stays visible but locked, the post-commit navigation waits, and the application then confirms, rejects silently, or fails with a message attached to the cell. It complements the row-level saveHandler in F28 for data-entry screens that save each cell individually. This capability exists in vue-editable-grid (https://github.com/eledwinn/vue-editable-grid) through its cell-updated callbacks (markAsPending, confirm, markAsFailed).',
  expectedBehavior:
    "In pessimistic mode, Enter shows a spinner in the cell, disables the editor and keeps focus there. An accepted commit writes the value and then moves to the next row. A rejection with a message shows an error marker and tooltip and reopens the editor with the user's value. A silent rejection restores the original value. Escape during a pending commit aborts the request through the AbortSignal.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'onCellCommit(ctx) → void | Promise<void>',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ctx.preventDefault()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'ctx.markPending()',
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
    const e = mountEditDemo(target, {
      commit: (id, field, value) => {
        const status = e.demo.output('Server', '', 'Confirmation');
        if (String(value).length < 2) return 'Server: the value is too short';
        status.textContent = 'waiting for confirmation';
        setTimeout(() => {
          e.store.update(id, { [field]: value });
          status.textContent = 'confirmed';
        }, 500);
        return undefined;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
