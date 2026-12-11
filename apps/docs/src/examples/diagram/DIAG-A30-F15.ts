import { diagramRunRegisteredLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F15',
  title: 'Registered layouts',
  description: 'diagramRunRegisteredLayout() runs sync or async layouts and keeps pinned nodes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await diagramRunRegisteredLayout({ run: (nodes) => Promise.resolve(Object.fromEntries(nodes.map((n, i) => [n.id, { x: i * 80, y: 0 }]))) }, [{ id: 'a', pinned: true, x: 500, y: 40 }, { id: 'b' }, { id: 'c' }]));
    })();
  },
});
