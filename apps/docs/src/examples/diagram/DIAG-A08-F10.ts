import { diagramConnectorDraft } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F10',
  title: 'Connector tool draft',
  description: 'diagramConnectorDraft() builds the preview line and highlights the target node.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramConnectorDraft([{ id: 'b', x: 100, y: 0, width: 50, height: 50 }], { x: 0, y: 0 }, { x: 120, y: 20 }, 'orthogonal'));
  },
});
