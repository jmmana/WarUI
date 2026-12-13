import { diagramExportRegion } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F11',
  title: 'Export regions',
  description: 'diagramExportRegion() picks the whole diagram, viewport, selection or a rectangle.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['all', 'viewport', 'selection', 'rect'] as const).map((k) => diagramExportRegion(k, { all: { x: 0, y: 0, width: 2000, height: 1000 }, viewport: { x: 100, y: 100, width: 800, height: 600 }, selection: { x: 300, y: 200, width: 100, height: 100 }, rect: { x: 5, y: 5, width: 50, height: 50 } })));
  },
});
