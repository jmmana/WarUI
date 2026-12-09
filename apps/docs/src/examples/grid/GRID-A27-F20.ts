import { createMcpAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const mcp = createMcpAdapter(kit, { onMcpConsentRequested, consentTtl: 60_000 });\nawait mcp.requestConsent("client-1", ["view:write"]);`;

export default {
  featureId: 'GRID-A27-F20',
  title: 'MCP per-client consent and scope negotiation',
  description:
    'A client sees no tools until it is granted scopes; client scopes never exceed the grid scopes; revocation applies to the next call.',
  expectedBehavior:
    'Before consent there are no tools; consent unlocks them; narrowing or revoking removes them on the next call.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMcpAdapter',
      description:
        'Per-client consent, scopes, TTL and revoke, held in memory.',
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
    const { grid, kit, provider, assistant, getFilters } = createAiDemo({});
    const demo = mountGridDemo(target, { grid });
    void [pretty, provider, assistant, getFilters, kit];
    const visible = demo.output('Tools visible to client', '0', 'Consent');
    const call = demo.output('Client call result', '', 'Consent');
    let now = 0;
    const mcp = createMcpAdapter(kit, {
      consentTtl: 1000,
      now: () => now,
      onMcpConsentRequested: (r) =>
        r.requestedScopes.filter((s) => s === 'view:write'),
    });
    const show = () => {
      visible.value = String(mcp.listTools('client-1').length);
    };
    demo.button('Client calls before consent', async () => {
      const r = await mcp.callTool('clearSort', {}, 'client-1');
      call.value = r.ok ? 'ran' : r.code;
      show();
    });
    demo.button('Client requests view:write and data:write', async () => {
      await mcp.requestConsent('client-1', ['view:write', 'data:write']);
      show();
    });
    demo.button('Client calls clearSort', async () => {
      const r = await mcp.callTool('clearSort', {}, 'client-1');
      call.value = r.ok ? 'ran' : r.code;
    });
    demo.button('Revoke client', () => {
      mcp.revokeClient('client-1');
      show();
    });
    demo.button('Let consent expire', () => {
      now += 5000;
      show();
    });
  },
} satisfies Example;
