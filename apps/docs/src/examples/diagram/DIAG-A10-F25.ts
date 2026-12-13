import { DiagramSnapIndex } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F25',
  title: 'Spatial index',
  description: 'DiagramSnapIndex limits the candidates to the viewport.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramSnapIndex(Array.from({ length: 2000 }, (_, i) => ({ id: `n${i}`, x: (i % 50) * 120, y: Math.floor(i / 50) * 120, width: 100, height: 100 })), 200).near({ x: 10, y: 10, width: 50, height: 50 }).map((n) => n.id));
  },
});
