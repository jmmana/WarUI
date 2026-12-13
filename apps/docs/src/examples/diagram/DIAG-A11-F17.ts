import { diagramRegionCheckMove } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A11-F17',
  title: 'Region constraint flags',
  description: 'noDrop, keepInside and keepOut are checked by diagramRegionCheckMove().',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramRegionCheckMove([{ id: 'bay', rect: { x: 0, y: 0, width: 100, height: 100 }, flags: { keepInside: true }, assigned: ['m1'] }], 'm1', { x: 95, y: 0, width: 10, height: 10 }), diagramRegionCheckMove([{ id: 'walk', rect: { x: 0, y: 0, width: 50, height: 50 }, flags: { keepOut: true } }], 'x', { x: 10, y: 10, width: 10, height: 10 })]);
  },
});
