import { redactState, serializeState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const safe = redactState(kit.getState(), { sensitiveColumns: ["balance"], redactFilterValues: "remove" }, "server");`;

export default {
  featureId: 'GRID-A21-F21',
  title: 'Privacy controls and sensitive value redaction',
  description:
    'Sensitive filter operands are removed or replaced by a marker before any destination receives the state.',
  expectedBehavior:
    'The payload for server and export never contains the secret test string; local keeps it. Placeholder mode keeps the operator.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'redactState',
      description:
        'Applies the destination policy; the sanitizer can only remove data.',
    },
    {
      kind: 'Function',
      name: 'withPrivacy',
      description: 'Wraps an adapter so every save is redacted first.',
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
    let destination: 'local' | 'server' | 'url' | 'export' = 'server';
    let mode: 'remove' | 'placeholder' = 'remove';
    const scan = demo.output('Payload scan', '', 'Privacy');
    const json = demo.code('Payload');
    holder.model = {
      balance: { op: 'gt', value: 'TOPSECRET-4242' },
      age: { op: 'gt', value: 30 },
    };
    holder.quick = 'TOPSECRET-4242';
    const run = () => {
      const policy = {
        sensitiveColumns: ['balance'],
        redactFilterValues: mode,
        excludeQuickFilter: true,
        perDestination: { local: false as const },
      };
      const text = serializeState(
        redactState(kit.getState(), policy, destination),
      );
      json.textContent = text;
      scan.value = text.includes('TOPSECRET-4242')
        ? 'Contains secret'
        : 'Secret absent';
    };
    demo.select(
      'Destination',
      [
        ['server', 'Server'],
        ['local', 'Local (no redaction)'],
        ['export', 'Export'],
        ['url', 'URL'],
      ],
      (v) => {
        destination = v as typeof destination;
        run();
      },
    );
    demo.select(
      'Redaction',
      [
        ['remove', 'Remove filter'],
        ['placeholder', 'Placeholder marker'],
      ],
      (v) => {
        mode = v as typeof mode;
        run();
      },
    );
    run();
  },
} satisfies Example;
