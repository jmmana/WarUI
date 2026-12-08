import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `kit.ai.grant("view:write");
await kit.commands.execute(command, { origin: "ai" });`;

export default {
  featureId: 'GRID-A27-F06',
  title: 'Least-privilege permission scopes',
  description:
    'AI scopes are empty by default; a command outside the granted scopes is refused before it runs.',
  expectedBehavior:
    'Granting view:write lets the AI clear the sort; revoking it refuses the next attempt with PERMISSION.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'ai.grant',
      description: 'Adds a scope; the catalogue updates.',
    },
    { kind: 'Function', name: 'ai.revoke', description: 'Removes a scope.' },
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
      ai: { enabled: true, dataBoundary: { columns: ['name', 'age'] } },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const result = demo.output('AI command result', '', 'Permissions');
    const denied = demo.log('Permission denied log');
    kit.on('permissionDenied', (e) =>
      denied.add(String((e as { op: string }).op)),
    );
    demo.toggle('Grant view:write', false, (on) => {
      if (on) kit.ai.grant('view:write');
      else kit.ai.revoke('view:write');
    });
    demo.button('AI sorts by age', async () => {
      const r = await kit.commands.execute(
        { op: 'sort', columns: [{ columnId: 'age', direction: 'asc' }] },
        { origin: 'ai' },
      );
      result.value = r.ok ? 'ran' : r.code;
    });
  },
} satisfies Example;
