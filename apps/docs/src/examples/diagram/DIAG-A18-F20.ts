import { DiagramValidator } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F20',
  title: 'Validation timing',
  description: 'shouldRun() decides by the configured timing.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['change', 'debounced', 'manual', 'save'] as const).map((timing) => { const v = new DiagramValidator(); v.timing = timing; return [timing, v.shouldRun('change'), v.shouldRun('save')]; }));
  },
});
