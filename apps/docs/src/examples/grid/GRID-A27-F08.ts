import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `kit.ai.onBeforeContextSend((payload) => confirmWithUser(payload.json, payload.bytes));`;

export default {
  featureId: 'GRID-A27-F08',
  title: 'Context inspector',
  description:
    'See exactly what would be shared, with its size, and cancel before anything is sent.',
  expectedBehavior:
    'The inspector shows the exact payload and byte size; cancelling means the provider is never called.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'ai.buildContext',
      description: 'Builds the exact payload and byte size.',
    },
    {
      kind: 'Function',
      name: 'ai.onBeforeContextSend',
      description: 'Approve or cancel before the provider is called.',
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
        requireContextApproval: true,
        dataBoundary: { columns: ['name'], maxRows: 2 },
        provider: {
          translate: (p) => {
            calls += 1;
            seen = p.json;
            return Promise.resolve({ commands: [] });
          },
        },
      },
    });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    let seen = '';
    const json = demo.code('Inspector payload');
    const size = demo.output('Payload size', '', 'Context');
    const sent = demo.output('Provider calls', '0', 'Context');
    const match = demo.output('Inspector matches provider', '', 'Context');
    let approve = false;
    let shown = '';
    kit.ai.onBeforeContextSend((p) => {
      shown = p.json;
      json.textContent = p.json;
      size.value = `${p.bytes} bytes`;
      return approve;
    });
    demo.toggle('Approve sending', false, (on) => {
      approve = on;
    });
    demo.button('Send prompt', async () => {
      await kit.ai.translate('describe the data');
      sent.value = String(calls);
      match.value =
        seen && seen === shown ? 'identical' : seen ? 'different' : '';
    });
  },
} satisfies Example;
