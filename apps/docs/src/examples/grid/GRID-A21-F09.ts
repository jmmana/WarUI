import { stateSchemaVersion } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const report = kit.setState(input); // newer schemaVersion: applied false`;

export default {
  featureId: 'GRID-A21-F09',
  title: 'Versioned state envelope',
  description:
    'State carries meta.schemaVersion and a column fingerprint; newer versions are rejected atomically.',
  expectedBehavior:
    'Applying a newer schema is rejected and the grid stays unchanged; a state without an envelope is treated as legacy v0.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description: 'Rejects newer schema versions without changing the grid.',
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
    let grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    let kit = createDemoKit(grid, holder);
    const remount = () => {
      kit.dispose();
      grid = createStateGrid();
      demo.setGrid(grid);
      holder.model = {};
      holder.quick = '';
      kit = createDemoKit(grid, holder);
    };
    void remount;
    const meta = demo.output(
      'State meta',
      JSON.stringify(kit.getState().meta),
      'Envelope',
    );
    const result = demo.output('Envelope result', '', 'Envelope');
    demo.button('Apply newer schema', () => {
      const r = kit.setState({
        meta: { schemaVersion: stateSchemaVersion + 1, columnFingerprint: 'x' },
        columns: [{ id: 'name', order: 0, width: 90 }],
      });
      result.value = r.applied ? 'Applied' : (r.issues[0]?.code ?? 'Rejected');
    });
    demo.button('Apply legacy state without envelope', () => {
      const r = kit.setState({
        columns: [{ id: 'name', order: 0, width: 150 }],
      });
      result.value = r.applied ? 'Applied as legacy v0' : 'Rejected';
      meta.value = JSON.stringify(kit.getState().meta);
    });
  },
} satisfies Example;
