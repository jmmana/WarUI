import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `kit.commands.list({ origin: "ai" });
kit.commands.exportToolDefinitions("openai");`;

export default {
  featureId: 'GRID-A27-F04',
  title: 'Command catalogue and schema introspection',
  description:
    'List the commands, get a schema, and export deterministic tool definitions for other tools.',
  expectedBehavior:
    'The catalogue follows the granted scopes and the exported text is identical for identical state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'commands.list',
      description: 'Lists the commands allowed for an origin.',
    },
    {
      kind: 'Function',
      name: 'commands.exportToolDefinitions',
      description: 'openai, mcp or json-schema, deterministic.',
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
      ai: { enabled: true, dataBoundary: { columns: ['name', 'age'] } },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const size = demo.output('Catalogue size', '', 'Catalogue');
    const json = demo.code('Tool definitions');
    let format: 'openai' | 'mcp' | 'json-schema' = 'openai';
    const show = () => {
      size.value = String(kit.commands.list({ origin: 'ai' }).length);
      json.textContent = pretty(
        kit.commands.exportToolDefinitions(format, { origin: 'ai' }),
      ).slice(0, 1500);
    };
    demo.select(
      'Format',
      [
        ['openai', 'OpenAI'],
        ['mcp', 'MCP'],
        ['json-schema', 'JSON Schema'],
      ],
      (v) => {
        format = v as typeof format;
        show();
      },
    );
    demo.toggle('Grant data:write', false, (on) => {
      if (on) kit.ai.grant('data:write');
      else kit.ai.revoke('data:write');
      show();
    });
    demo.toggle('Grant view:write', false, (on) => {
      if (on) kit.ai.grant('view:write');
      else kit.ai.revoke('view:write');
      show();
    });
    show();
  },
} satisfies Example;
