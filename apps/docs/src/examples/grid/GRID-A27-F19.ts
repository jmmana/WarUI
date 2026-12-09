import { createMcpAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const mcp = createMcpAdapter(kit, { transport, exposeResources: true });\nmcp.listTools();\nawait mcp.callTool("sort", args);`;

export default {
  featureId: 'GRID-A27-F19',
  title: 'Optional MCP adapter',
  description:
    'Tools are generated from the command catalogue and every call passes schema, permission and confirmation checks; no listener exists unless you pass a transport.',
  expectedBehavior:
    'Granting a scope adds tools; a call outside the scopes is refused; resources respect the data boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMcpAdapter',
      description:
        'Catalogue-driven MCP tools and boundary-aware resources over an explicit transport.',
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
    const tools = demo.output('MCP tools', '', 'MCP');
    const call = demo.output('MCP call result', '', 'MCP');
    const res = demo.output('MCP resource', '', 'MCP');
    const mcp = createMcpAdapter(kit, {
      exposeResources: true,
      requireClientConsent: false,
    });
    const show = () => {
      tools.value = mcp
        .listTools()
        .map((t) => t.name)
        .join(',');
    };
    kit.on('catalogChange', show);
    demo.toggle('Grant data:write', false, (on) => {
      if (on) kit.ai.grant('data:write');
      else kit.ai.revoke('data:write');
    });
    demo.button('Call sort tool', async () => {
      const r = await mcp.callTool('sort', {
        columns: [{ columnId: 'age', direction: 'desc' }],
      });
      call.value = r.ok ? 'ran' : r.code;
    });
    demo.button('Call updateCells tool', async () => {
      const r = await mcp.callTool('updateCells', {
        edits: [{ rowId: '1', columnId: 'name', value: 'x' }],
      });
      call.value = r.ok ? 'ran' : r.code;
    });
    demo.button('Read columns resource', () => {
      res.value = JSON.stringify(mcp.readResource('grid://columns'));
    });
    show();
  },
} satisfies Example;
