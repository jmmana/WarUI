import { diagramExportBpmn, diagramImportBpmn } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F22',
  title: 'BPMN import',
  description: 'diagramImportBpmn() reads tasks, events, flows and diagram bounds.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = diagramImportBpmn(diagramExportBpmn([{ id: 's', type: 'startEvent', text: 'Go', x: 10, y: 20, width: 36, height: 36 }, { id: 't', type: 'task', text: 'Do', x: 100, y: 10, width: 100, height: 80 }], [{ id: 'f', from: 's', to: 't' }])); return { nodes: r.nodes.map((n) => n.id), edges: r.edges.length, ok: r.report.ok }; })());
  },
});
