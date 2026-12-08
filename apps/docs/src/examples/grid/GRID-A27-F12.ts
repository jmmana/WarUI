import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `const kit = createCommandKit(grid, { ai: { enabled: true, provider: { translate: (payload, signal) => callMyModel(payload, signal) } } });`;

export default {
  featureId: 'GRID-A27-F12',
  title: 'Provider-agnostic adapter interface',
  description:
    'Core has no network code: an adapter turns a bounded context into commands that are validated like any other.',
  expectedBehavior:
    'A valid command is accepted, an unknown one is rejected, and a newer request supersedes an older response.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'ai.translate',
      description:
        'Calls the adapter and validates its output through the command schemas.',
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
        dataBoundary: { columns: ['name', 'age'] },
        provider: {
          translate: (_p, signal) =>
            new Promise((resolve, reject) => {
              signal.addEventListener('abort', () =>
                reject(new Error('aborted')),
              );
              setTimeout(
                () =>
                  resolve({
                    commands: [
                      {
                        op: 'sort',
                        columns: [{ columnId: 'age', direction: 'asc' }],
                      },
                      { op: 'dropEverything' },
                    ],
                  }),
                delay,
              );
            }),
        },
      },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const out = demo.code('Translated commands');
    const status = demo.output('Translation status', '', 'Adapter');
    demo.select(
      'Provider latency',
      [
        ['0', 'instant'],
        ['200', '200 ms'],
      ],
      (v) => {
        delay = Number(v);
      },
    );
    demo.button('Translate prompt', async () => {
      const r = await kit.ai.translate('sort by age');
      status.value = r.ok
        ? `${r.commands.length} accepted, ${r.rejected.length} rejected`
        : String(r.code);
      out.textContent = pretty(r.commands);
    });
    demo.button('Translate twice quickly', async () => {
      const first = kit.ai.translate('a');
      const second = kit.ai.translate('b');
      const [a, b] = await Promise.all([first, second]);
      status.value = `first ${a.code ?? 'ok'}, second ${b.code ?? 'ok'}`;
    });
  },
} satisfies Example;
