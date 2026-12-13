import { diagramQuickAdd } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F17',
  title: 'Quick-add placement strategies',
  description: 'Fixed gap, aligned to siblings, or push downstream nodes aside.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['fixed', 'aligned', 'push'].map((strategy) => diagramQuickAdd({ x: 0, y: 0, width: 100, height: 50 }, 'right', { width: 100, height: 50 }, { strategy: strategy as 'fixed', siblings: [{ x: 160, y: 0, width: 100, height: 50 }] })));
  },
});
