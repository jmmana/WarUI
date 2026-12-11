import { diagramTemplateGallery } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F16',
  title: 'Template gallery',
  description: 'diagramTemplateGallery() lists and filters templates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramTemplateGallery([{ id: 'approval', type: 'flowchart', title: 'Approval flow', description: 'Request, review, decide', starter: { nodes: [{ id: 'a', shape: 'process' }], edges: [] } }, { id: 'team', type: 'orgchart', title: 'Team', description: 'Reporting lines', starter: { nodes: [], edges: [] } }], 'flow'));
  },
});
