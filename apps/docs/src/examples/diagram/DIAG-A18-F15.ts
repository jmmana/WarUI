import { DiagramValidator, diagramRuleGraph } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F15',
  title: 'Severity levels',
  description: 'Each rule has error, warning or info severity.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const r = await new DiagramValidator([diagramRuleGraph({ noOrphans: true })]).validate({ nodes: [{ id: 'o', type: 't' }], edges: [] }); return { valid: r.valid, counts: r.counts }; })());
    })();
  },
});
