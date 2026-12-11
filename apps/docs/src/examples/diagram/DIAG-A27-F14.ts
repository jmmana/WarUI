import { DiagramModuleRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F14',
  title: 'Lazy modules',
  description: 'ensure() loads a module on demand; status reports pending.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const m = new DiagramModuleRegistry(); m.register('export', 30, () => Promise.resolve()); const before = m.status('export'); await m.ensure('export'); return { before, after: m.status('export') }; })());
    })();
  },
});
