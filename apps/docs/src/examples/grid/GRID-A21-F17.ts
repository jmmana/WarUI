import { createServerAdapter, serializeState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const adapter = createServerAdapter({ endpoint: "/api/grid-state", conflictStrategy: "prompt", onStateConflict, offlineQueue: true });
await adapter.save(serializeState(kit.getState()));`;

export default {
  featureId: 'GRID-A21-F17',
  title: 'Server persistence adapter with conflict handling',
  description:
    'Saves carry the last revision; a conflict follows the chosen strategy; offline saves collapse into one.',
  expectedBehavior:
    'A stale revision triggers the configured strategy. Offline saves queue one pending save that is sent on reconnect.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createServerAdapter',
      description:
        'Revision-aware adapter with conflict strategies, offline queue and abort.',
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
    const grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    const kitBridges = createDemoBridges();
    void kitBridges;
    const kit = createDemoKit(grid, holder, { bridges: kitBridges.bridges });
    void kit;
    let serverRevision = 1;
    let strategy: 'server-wins' | 'client-wins' | 'prompt' = 'server-wins';
    let online = true;
    const log = demo.log('Server log');
    const result = demo.output('Adapter result', '', 'Server');
    const fetcher = ((_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        revision: string | null;
      };
      if (
        init?.method === 'PUT' &&
        Number(body.revision ?? 0) !== serverRevision &&
        body.revision !== null
      )
        return Promise.resolve(
          new Response(
            JSON.stringify({ state: 'server-state', revision: serverRevision }),
            { status: 409 },
          ),
        );
      serverRevision += 1;
      log.add(`server accepted revision ${serverRevision}`);
      return Promise.resolve(
        new Response(JSON.stringify({ revision: serverRevision }), {
          status: 200,
        }),
      );
    }) as unknown as typeof fetch;
    const make = () =>
      createServerAdapter({
        endpoint: 'https://api.test/state',
        fetcher,
        conflictStrategy: strategy,
        offlineQueue: true,
        isOnline: () => online,
        onStateConflict: () => 'local',
      });
    let adapter = make();
    demo.select(
      'Conflict strategy',
      [
        ['server-wins', 'Server wins'],
        ['client-wins', 'Client wins'],
        ['prompt', 'Prompt (keeps mine)'],
      ],
      (v) => {
        strategy = v as typeof strategy;
        adapter = make();
      },
    );
    demo.toggle('Offline', false, (on) => {
      online = !on;
    });
    demo.button('Save state', async () => {
      result.value = await adapter.save(serializeState(kit.getState()));
    });
    demo.button('Another client saves', () => {
      serverRevision += 1;
      log.add(`other client moved the server to revision ${serverRevision}`);
    });
    demo.button('Reconnect and flush', async () => {
      online = true;
      await adapter.flush();
      result.value = adapter.hasPending() ? 'pending' : 'flushed';
    });
  },
} satisfies Example;
