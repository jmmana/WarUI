import { DiagramFormatRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F21',
  title: 'Format adapters',
  description: 'DiagramFormatRegistry registers adapters and detects formats.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramFormatRegistry(); r.register({ id: 'bpmn', mimes: ['application/xml'], extensions: ['bpmn'] }); r.register({ id: 'json', mimes: ['application/json'], extensions: ['json'] }); return { ids: r.ids, byName: r.detect({ name: 'flow.bpmn' }) }; })());
  },
});
