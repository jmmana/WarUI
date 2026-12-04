import { createCycleEngine, formatCyclePath } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'showPath',
      label: 'Show cycle path',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(host, values) {
    const doc = host.ownerDocument;
    const engine = createCycleEngine();
    engine.setCells({ A1: 5, B1: '=A1*2', C1: '=B1+1' });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Formula cells';
    const head = table.createTHead().insertRow();
    const body = table.createTBody().insertRow();
    const cells = ['A1', 'B1', 'C1'].map((address) => {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = address.slice(0, 1);
      head.append(th);
      const td = body.insertCell();
      td.tabIndex = 0;
      return { address, td };
    });
    const panel = doc.createElement('p');
    panel.setAttribute('role', 'status');
    panel.setAttribute('aria-label', 'Cycle path');
    const paint = () => {
      for (const { address, td } of cells) {
        const aria = engine.getCellAria(address);
        td.textContent = engine.getDisplay(address);
        td.className = engine.getCellClass(address);
        if (aria.invalid) {
          td.setAttribute('aria-invalid', 'true');
          td.title = aria.description;
          td.setAttribute('aria-description', aria.description);
        } else {
          td.removeAttribute('aria-invalid');
          td.removeAttribute('title');
          td.removeAttribute('aria-description');
        }
      }
      const paths = engine.findCycles();
      panel.hidden = values.showPath === false;
      panel.textContent = paths.length
        ? paths.map(formatCyclePath).join('; ')
        : 'No cycles';
    };
    const create = action(doc, 'Create cycle', () => {
      engine.setCell('A1', '=C1');
      paint();
    });
    const fix = action(doc, 'Break cycle', () => {
      engine.setCell('A1', 5);
      paint();
    });
    paint();
    host.append(create, fix, table, panel);
  },
} satisfies Example;
