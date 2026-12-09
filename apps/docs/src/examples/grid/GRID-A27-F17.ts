import { createNetworkGuard } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const net = createNetworkGuard({ allowedOrigins: ["https://llm.example.test"] });\nawait net.fetch(url, init);\nnet.getNetworkLog();`;

export default {
  featureId: 'GRID-A27-F17',
  title: 'Verifiable no-telemetry guarantee',
  description:
    'Outbound requests exist only through an explicit allow-listed guard; WarGrid-owned domains are always refused; the log stays local.',
  expectedBehavior:
    'A request to the allowed origin goes through the fake fetcher; telemetry and unlisted hosts are refused and logged locally.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createNetworkGuard',
      description: 'Allow-list fetch with a local URL, size and time log.',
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
    const sent = demo.output('Requests actually sent', '0', 'Network policy');
    const log = demo.log('Network log');
    let count = 0;
    const net = createNetworkGuard({
      allowedOrigins: ['https://llm.example.test'],
      fetcher: (() => {
        count += 1;
        return Promise.resolve(new Response('{}'));
      }) as unknown as typeof fetch,
      onOutboundRequest: (e) =>
        log.add(`${e.allowed ? 'sent' : 'blocked'} ${e.url} ${e.bytes}B`),
    });
    const go = async (url: string) => {
      try {
        await net.fetch(url, { method: 'POST', body: '{"prompt":"x"}' });
      } catch {
        /* refused, already logged */
      }
      sent.value = String(count);
    };
    demo.button('Call the allowed endpoint', () =>
      go('https://llm.example.test/v1'),
    );
    demo.button('Call a WarGrid domain', () =>
      go('https://telemetry.warlockcode.com/collect'),
    );
    demo.button('Call an unlisted host', () =>
      go('https://other.example.test/x'),
    );
  },
} satisfies Example;
