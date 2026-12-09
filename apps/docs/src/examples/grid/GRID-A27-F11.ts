import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const result = await kit.commands.executeBatch(commands, { atomic: true });`;

export default {
  featureId: 'GRID-A27-F11',
  title: 'Atomic command batches',
  description:
    'A batch applies all steps or none, reports each step, asks one confirmation and undoes as one.',
  expectedBehavior:
    'A failing atomic batch leaves the grid unchanged; a good batch is one journal entry undone together.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'commands.executeBatch',
      description: 'Atomic or best-effort batches with a per-step BatchResult.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    let calls = 0;
    let delay = 0;
    let confirmations = 0;
    void calls;
    void delay;
    void confirmations;
    const { grid, kit } = createCommandDemo({
      ai: {
        enabled: true,
        permissions: { scopes: ['view:write', 'data:write'] },
        dataBoundary: { columns: ['name', 'age'] },
        confirmationRenderer: () => {
          confirmations += 1;
          return true;
        },
      },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const steps = demo.output('Batch steps', '', 'Batch');
    const confirms = demo.output('Confirmations', '0', 'Batch');
    const run = async (commands: unknown[], atomic = true) => {
      const r = await kit.commands.executeBatch(commands, {
        origin: 'ai',
        atomic,
      });
      steps.value = r.steps.map((s) => s.status).join(',');
      confirms.value = String(confirmations);
    };
    const sort = {
      op: 'sort',
      columns: [{ columnId: 'age', direction: 'desc' }],
    };
    const edit = {
      op: 'updateCells',
      edits: [{ rowId: '1', columnId: 'name', value: 'Batch edit' }],
    };
    demo.button('Run good batch', () => run([sort, edit]));
    demo.button('Run failing atomic batch', () =>
      run([sort, { op: 'setColumnWidth', columnId: 'nope', width: 100 }]),
    );
    demo.button('Undo batch', () => {
      kit.commands.undo();
    });
  },
} satisfies Example;
