import { diagramEdgeLabels, diagramUpdateLabel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F04',
  title: 'Multiple edge labels',
  description: 'Source, middle and target labels for cardinality.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramEdgeLabels([{ x: 0, y: 0 }, { x: 200, y: 0 }], diagramUpdateLabel([{ id: 's', text: '1', position: 'source' }, { id: 'm', text: 'places', position: 'middle' }, { id: 't', text: '0..*', position: 'target' }], 'm', { text: 'orders' })));
  },
});
