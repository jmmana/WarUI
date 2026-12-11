import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F20',
  title: 'Custom diagram type',
  description: 'register() adds an application-defined type.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramTypeRegistry(); r.register({ id: 'rack', label: 'Rack', layout: 'grid', version: 1, shapes: [{ id: 'unit', label: 'Rack unit', category: 'Hardware' }] }); return r.palette('rack'); })());
  },
});
