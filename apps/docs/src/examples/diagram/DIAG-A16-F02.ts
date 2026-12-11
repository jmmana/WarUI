import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F02',
  title: 'Palette per type',
  description: 'palette() groups the shapes of the active type by category.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramTypeRegistry().palette('bpmn').map((c) => [c.category, c.shapes.map((s) => s.id)]));
  },
});
