import { diagramExportBpmn } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F23',
  title: 'BPMN export',
  description: 'diagramExportBpmn() writes process and diagram interchange XML.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramExportBpmn([{ id: 's', type: 'startEvent', text: 'Go', x: 10, y: 20, width: 36, height: 36 }, { id: 't', type: 'task', text: 'Do', x: 100, y: 10, width: 100, height: 80 }], [{ id: 'f', from: 's', to: 't' }]).slice(0, 300));
  },
});
