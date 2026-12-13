import { diagramSnapResolve } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F24',
  title: 'Custom snap providers',
  description: 'Applications supply their own snap candidates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSnapResolve({ x: 195, y: 0, width: 10, height: 10 }, { enabled: true, sources: { custom: true }, threshold: 8, unit: 'screen' as const, priority: ['custom'] }, { custom: () => [{ axis: 'x' as const, at: 300, source: 'swimlane' }, { axis: 'x' as const, at: 200, source: 'radial' }] }, 1).hits);
  },
});
