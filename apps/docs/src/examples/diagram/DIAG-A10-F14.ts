import { diagramSnapToGuides } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F14',
  title: 'Guide snapping',
  description: 'diagramSnapToGuides() snaps edges and centres to guides.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSnapToGuides({ x: 97, y: 0, width: 50, height: 50 }, [{ id: 'g1', axis: 'x', at: 100 }]));
  },
});
