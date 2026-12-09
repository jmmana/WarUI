import { mountAiLauncher } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const kit = createCommandKit(grid);
kit.ai.enable(); // opt in
mountAiLauncher(container, kit);`;

export default {
  featureId: 'GRID-A27-F01',
  title: 'AI off by default and explicit opt-in',
  description:
    'AI is disabled by default: no AI UI, no provider call. Enabling is an explicit runtime choice.',
  expectedBehavior:
    'With AI off there is no Ask AI button and the provider call count stays zero; enabling shows the button, disabling removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCommandKit',
      description: 'The command kit; kit.ai is off until enable() is called.',
    },
    {
      kind: 'Function',
      name: 'mountAiLauncher',
      description: 'The only AI UI; rendered only while AI is enabled.',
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
        provider: {
          translate: () => {
            calls += 1;
            return Promise.resolve({ commands: [] });
          },
        },
      },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const state = demo.output('AI state', 'disabled', 'AI');
    const callsOut = demo.output('Provider calls', '0', 'AI');
    const host = demo.box('AI user interface');
    mountAiLauncher(host, kit);
    kit.on('aiStateChange', () => {
      state.value = kit.ai.isEnabled() ? 'enabled' : 'disabled';
    });
    demo.toggle('Enable AI', false, (on) => {
      if (on) kit.ai.enable();
      else kit.ai.disable();
    });
    demo.button('Ask the provider', async () => {
      await kit.ai.translate('sort by age');
      callsOut.value = String(calls);
    });
  },
} satisfies Example;
