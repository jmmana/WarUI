import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const provider = createLocalRuleProvider({ locale: "en" });\nprovider.addSynonym("age", "years");`;

export default {
  featureId: 'GRID-A27-F13',
  title: 'Local rule-based provider (no network)',
  description:
    'A deterministic rule engine turns phrases into commands inside the page: no model, no request.',
  expectedBehavior:
    'Phrases become commands, the same prompt always gives the same output, new synonyms work at once, and no resource request is made.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLocalRuleProvider',
      description: 'Rule provider with synonyms, locale and custom grammar.',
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
    const out = demo.code('Commands');
    const requests = demo.output(
      'Resource requests during translation',
      '',
      'Local provider',
    );
    let prompt = 'sort by age descending';
    demo.input('Prompt', { type: 'text' }, (t) => {
      prompt = t;
    });
    const run = async () => {
      const before = performance.getEntriesByType('resource').length;
      const r = await kit.ai.translate(prompt);
      out.textContent = r.ok ? pretty(r.commands) : String(r.code);
      requests.value = String(
        performance.getEntriesByType('resource').length - before,
      );
    };
    demo.button('Translate with local rules', run);
    demo.button('Add synonym "years" for age', () => {
      provider.addSynonym('age', 'years');
    });
    demo.button('Run it on the grid', async () => {
      const r = await kit.ai.translate(prompt);
      for (const c of r.commands)
        await kit.commands.execute(c, { origin: 'ai' });
    });
  },
} satisfies Example;
