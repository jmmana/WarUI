import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const kit = createCommandKit(grid, { ai: { confirmationRenderer: (preview) => showDialog(preview) } });`;

export default {
  featureId: 'GRID-A27-F09',
  title: 'User confirmation for mutations',
  description:
    'AI-originated changes show every affected cell and need approval; rejecting changes nothing.',
  expectedBehavior:
    'The preview lists before and after values; Reject leaves the grid unchanged and Approve applies the edit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'ai.confirm',
      description: 'Previews a mutation and resolves the user decision.',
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
        permissions: { scopes: ['data:write'] },
        dataBoundary: { columns: ['name'] },
        confirmationRenderer: (p) =>
          new Promise<boolean>((resolve) => {
            pending = {
              resolve,
              text: p.cells
                .map(
                  (c) =>
                    `${c.rowId}.${c.columnId}: ${String(c.before)} -> ${String(c.after)}`,
                )
                .join('; '),
            };
          }),
      },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    let pending: { resolve: (v: boolean) => void; text: string } | undefined;
    const preview = demo.output('Mutation preview', 'none', 'Confirmation');
    const result = demo.output('Mutation result', '', 'Confirmation');
    const decide = (ok: boolean) => {
      pending?.resolve(ok);
      pending = undefined;
      preview.value = 'none';
    };
    demo.button('AI renames person 1', () => {
      void kit.commands
        .execute(
          {
            op: 'updateCells',
            edits: [{ rowId: '1', columnId: 'name', value: 'Renamed by AI' }],
          },
          { origin: 'ai' },
        )
        .then((r) => {
          result.value = r.ok ? 'applied' : r.code;
        });
      setTimeout(() => {
        preview.value = pending?.text ?? 'none';
      }, 0);
    });
    demo.button('Approve change', () => decide(true));
    demo.button('Reject change', () => decide(false));
  },
} satisfies Example;
