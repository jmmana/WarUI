import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const result = await kit.commands.execute({ op: "selectRows", rowIds: ["1", "2"] });
await kit.commands.execute(command, { dryRun: true });`;

export default {
  featureId: 'GRID-A27-F02',
  title: 'Structured command API',
  description:
    'Every grid action is a plain JSON command executed through one API, with a dry run and no AI required.',
  expectedBehavior:
    'A dry run predicts the counts a real run then reports; commands work with AI disabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'commands.execute',
      description: 'Runs one validated command, optionally as a dry run.',
    },
    {
      kind: 'Function',
      name: 'commands.canExecute',
      description: 'True when a command is valid and permitted.',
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
    const { grid, kit } = createCommandDemo({});
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const dry = demo.output('Dry run result', '', 'Commands');
    const real = demo.output('Run result', '', 'Commands');
    const cmd = { op: 'selectRows', rowIds: ['1', '2', 'missing'] };
    demo.button('Dry run selectRows', async () => {
      const r = await kit.commands.execute(cmd, { dryRun: true });
      dry.value = r.ok ? `rows ${r.predicted.affectedRows}` : r.code;
    });
    demo.button('Run selectRows', async () => {
      const r = await kit.commands.execute(cmd);
      real.value = r.ok ? `rows ${r.predicted.affectedRows}` : r.code;
    });
    demo.button('Sort by age', () => {
      void kit.commands.execute({
        op: 'sort',
        columns: [{ columnId: 'age', direction: 'desc' }],
      });
    });
  },
} satisfies Example;
