import { mountStateInspector } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  createDemoBridges,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `mountStateInspector(container, kit, { redact: policy });`;

export default {
  featureId: 'GRID-A21-F23',
  title: 'State inspector and import/export',
  description:
    'Export the enveloped state with a checksum and preview an import before applying it.',
  expectedBehavior:
    'A tampered checksum warns without blocking, and preview changes nothing until Apply import.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountStateInspector',
      description: 'Inspector with export, preview and apply controls.',
    },
    {
      kind: 'Function',
      name: 'exportStateFile',
      description: 'Exports envelope plus checksum.',
    },
    {
      kind: 'Function',
      name: 'importStateFile',
      description: 'Preview mode changes nothing until confirmed.',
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
    const host = demo.box('State inspector');
    mountStateInspector(host, kit, {
      redact: { sensitiveColumns: ['balance'], redactFilterValues: 'remove' },
    });
  },
} satisfies Example;
