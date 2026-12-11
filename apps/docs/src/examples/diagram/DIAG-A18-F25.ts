import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F25',
  title: 'Message templates',
  description: 'Templates override messages and support translations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const v = new DiagramValidator([diagramRulePredicate('x', () => 'raw')]); v.templates.x = 'Regla fallida: {message}'; return (await v.validate({ nodes: [], edges: [{ id: '1', from: 'a', to: 'b' }] })).issues; })());
    })();
  },
});
