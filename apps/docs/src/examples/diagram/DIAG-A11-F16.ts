import { diagramRegionCanDrop, diagramRegionCanEdit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A11-F16',
  title: 'Read-only regions',
  description: 'diagramRegionCanEdit() and diagramRegionCanDrop() honour read-only regions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ edit: diagramRegionCanEdit([{ id: 'ro', rect: { x: 0, y: 0, width: 100, height: 100 }, flags: { readOnly: true } }], { x: 10, y: 10, width: 10, height: 10 }), drop: diagramRegionCanDrop([{ id: 'ro', rect: { x: 0, y: 0, width: 100, height: 100 }, flags: { readOnly: true } }], { x: 90, y: 90, width: 10, height: 10 }) });
  },
});
