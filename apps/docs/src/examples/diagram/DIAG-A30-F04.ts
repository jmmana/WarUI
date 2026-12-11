import { diagramReferenceFor } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F04',
  title: 'Reference panel',
  description: 'diagramReferenceFor() lists the options, events and methods a demo uses.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramReferenceFor('options.zoom = 2; on("nodeSelect", f)', [{ name: 'zoom', kind: 'option', type: 'number', default: '1', since: '1.0', description: 'Zoom factor' }, { name: 'nodeSelect', kind: 'event', type: '(e) => void', since: '1.0', description: 'A node was selected' }, { name: 'export', kind: 'method', type: '() => string', since: '1.1', description: 'Export' }]));
  },
});
