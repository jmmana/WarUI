import { DiagramTypeRegistry, diagramTypeDefaultLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F06',
  title: 'Mind map',
  description: 'The mind map type has a central topic, topics and a radial layout.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([new DiagramTypeRegistry().palette('mindmap'), diagramTypeDefaultLayout(new DiagramTypeRegistry(), 'mindmap')]);
  },
});
