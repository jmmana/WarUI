import { diagramConvertType } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F19',
  title: 'Type conversion',
  description: 'diagramConvertType() maps flowchart shapes to BPMN.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramConvertType({ type: 'flowchart', nodes: [{ id: 's', shape: 'terminator' }, { id: 'p', shape: 'process' }, { id: 'e', shape: 'terminator' }], edges: [{ id: '1', from: 's', to: 'p' }, { id: '2', from: 'p', to: 'e' }] }, 'bpmn'));
  },
});
