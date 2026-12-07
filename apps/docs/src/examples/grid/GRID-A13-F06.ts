import {
  createCycleEngine,
  createGrid,
  formatCyclePath,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const engine = createCycleEngine();
engine.setCells({ A1: 5, B1: '=A1*2', C1: '=B1+1' });
engine.on('cycleDetected', ({ path }) => console.log(path));
engine.setCell('A1', '=C1');`;

export default {
  featureId: 'GRID-A13-F06',
  title: 'Cycle detection with error display',
  description: 'Create and break a circular reference between formulas.',
  expectedBehavior:
    'Creating the cycle shows #CYCLE! in A1, B1 and C1 and the path. Breaking it restores the numbers.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'findCycles',
      description: 'Lists the cycle paths.',
    },
    {
      kind: 'Event',
      name: 'cycleDetected',
      description: 'Fires with the ordered path.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host) {
    const engine = createCycleEngine();
    engine.setCells({ A1: 5, B1: '=A1*2', C1: '=B1+1' });
    const addresses: Record<string, string> = { a: 'A1', b: 'B1', c: 'C1' };
    let showPath = true;
    const grid = createGrid<Record<string, string>>({
      batching: 'sync',
      getRowId: (row) => row.id ?? '1',
      rows: [{ id: '1', a: '', b: '', c: '' }],
      columns: ['a', 'b', 'c'].map((id) => ({
        id,
        field: id,
        header: id.toUpperCase(),
        width: 140,
      })),
    });
    const demo = mountGridDemo<Record<string, string>>(host, {
      grid,
      label: 'Formula cells',
      height: 120,
      selection: 'none',
      editable: [],
      hideStatus: true,
      cellClass: (_row, columnId) =>
        engine.getCellClass(addresses[columnId] ?? ''),
      renderCell(cell, _row, columnId) {
        const address = addresses[columnId] ?? '';
        const aria = engine.getCellAria(address);
        cell.textContent = engine.getDisplay(address);
        const owner = cell.parentElement;
        if (aria.invalid) {
          owner?.setAttribute('aria-invalid', 'true');
          owner?.setAttribute('title', aria.description);
          owner?.setAttribute('aria-description', aria.description);
        } else {
          owner?.removeAttribute('title');
          owner?.removeAttribute('aria-description');
        }
        return true;
      },
    });
    const panel = demo.output('Cycle path', 'No cycles', 'Cycles');
    const paint = () => {
      const paths = engine.findCycles();
      panel.style.display = showPath ? '' : 'none';
      panel.value = paths.length
        ? paths.map(formatCyclePath).join('; ')
        : 'No cycles';
      demo.refresh();
    };
    demo.toggle('Show cycle path', true, (on) => {
      showPath = on;
      paint();
    });
    demo.button('Create cycle', () => {
      engine.setCell('A1', '=C1');
      paint();
    });
    demo.button('Break cycle', () => {
      engine.setCell('A1', 5);
      paint();
    });
    paint();
  },
} satisfies Example;
