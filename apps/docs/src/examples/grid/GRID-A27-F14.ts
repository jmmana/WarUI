import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const result = assistant.translate("age over 30 and sort by name");\n// result.ast conforms to queryAstSchema`;

export default {
  featureId: 'GRID-A27-F14',
  title: 'Natural language to query AST',
  description:
    'A phrase becomes a schema-valid QueryAst, with relative dates resolved against a clock and excluded columns rejected.',
  expectedBehavior:
    'The AST shows sort, group and filters; "last 7 days" follows the reference date; naming an excluded column is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'assistant.translate',
      description: 'Prompt to QueryAst, or a clarification request.',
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
    const ast = demo.code('QueryAst');
    const status = demo.output('Translation status', '', 'Natural language');
    let prompt = 'age over 30 and sort by name';
    demo.input('Prompt', { type: 'text' }, (t) => {
      prompt = t;
    });
    demo.button('Translate', () => {
      const r = assistant.translate(prompt);
      status.value = r.ok ? 'ok' : r.code;
      ast.textContent = r.ok ? pretty(r.ast) : r.message;
    });
    demo.button('Try an excluded column', () => {
      const r = assistant.translate('sort by balance');
      status.value = r.ok ? 'ok' : r.code;
      ast.textContent = r.ok ? pretty(r.ast) : r.message;
    });
    demo.button('Registered in the last 7 days', () => {
      const r = assistant.translate('registered in the last 7 days');
      status.value = r.ok ? 'ok' : r.code;
      ast.textContent = r.ok ? pretty(r.ast) : r.message;
    });
  },
} satisfies Example;
