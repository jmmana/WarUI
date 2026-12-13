import { DiagramModuleRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F13',
  title: 'Opt-in modules',
  description: 'DiagramModuleRegistry reports the size each module costs.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const m = new DiagramModuleRegistry(); m.register('core', 40); m.register('minimap', 6); m.register('export', 30, () => Promise.resolve()); return m.budget(); })());
  },
});
