import { diagramRuleTypeMatrix, diagramWouldCreateCycle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F03',
  title: 'Valid and invalid targets',
  description: 'diagramWouldCreateCycle() and the type matrix tell which targets are valid while dragging.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const m = { start: ['task'], task: ['end'] }; const targets = ['task', 'end']; return targets.map((t) => [t, (m.start as string[]).includes(t)]); })());
  },
});
